"""Dashboard aggregates computed from MentionEvent rows.

Every number on the overview and analytics screens comes from here: KPIs,
volume and engagement series, sentiment and platform splits, hashtags,
trends, weekly sentiment, the live feed and the brand health score.
Periods are rolling windows ending now, so "this week" is the last 7 days
and "last week" the 7 days before that.
"""
from __future__ import annotations

from collections import Counter
from datetime import datetime, timedelta

from django.db.models import Count, Sum
from django.utils import timezone

from .models import MentionEvent

RANGE_DAYS = {"7d": 7, "30d": 30, "90d": 90}

PLATFORM_LABELS = {
    "twitter": "X", "instagram": "Instagram", "tiktok": "TikTok",
    "reddit": "Reddit", "news": "News",
}


# --- formatting helpers ------------------------------------------------------

def compact(n: float) -> str:
    """48210 -> '48.2K', 12400000 -> '12.4M'."""
    for size, suffix in ((1_000_000, "M"), (1_000, "K")):
        if abs(n) >= size:
            return f"{n / size:.1f}".rstrip("0").rstrip(".") + suffix
    return f"{int(n)}"


def pct_change(now: float, before: float) -> str:
    if not before:
        return "new" if now else "0%"
    change = (now - before) / before * 100
    return f"{change:+.1f}%" if abs(change) < 100 else f"{change:+.0f}%"


def pt_change(now: float, before: float) -> str:
    diff = round(now - before, 1)
    sign = "+" if diff >= 0 else "−"
    return f"{sign}{abs(diff):g}pt"


def share(part: float, whole: float) -> float:
    return round(100 * part / whole, 1) if whole else 0.0


# --- windows -----------------------------------------------------------------

def _window(days: int, offset_days: int = 0, now: datetime | None = None):
    now = now or timezone.now()
    end = now - timedelta(days=offset_days)
    return MentionEvent.objects.filter(created_at__gt=end - timedelta(days=days), created_at__lte=end)


def _stats(qs) -> dict:
    agg = qs.aggregate(n=Count("id"), reach=Sum("reach"), engagement=Sum("engagement"))
    n = agg["n"] or 0
    reach = agg["reach"] or 0
    by_sentiment = Counter(qs.values_list("sentiment", flat=True))
    responded = qs.filter(responded=True).count()
    return {
        "mentions": n,
        "reach": reach,
        "engagement_rate": share(agg["engagement"] or 0, reach),
        "positive": share(by_sentiment.get("positive", 0), n),
        "negative": share(by_sentiment.get("negative", 0), n),
        "response": share(responded, n),
    }


def _daily(days: int, now: datetime | None = None) -> list[dict]:
    """One bucket per rolling 24 hours for the last `days` days, oldest first.

    Rolling windows (rather than calendar days) mean the newest bucket is
    always a full day, so charts never end in a half-empty "today".
    """
    now = now or timezone.now()
    buckets = [{"mentions": 0, "positive": 0, "negative": 0, "reach": 0, "engagement": 0} for _ in range(days)]
    rows = MentionEvent.objects.filter(created_at__gt=now - timedelta(days=days), created_at__lte=now).values_list(
        "created_at", "sentiment", "reach", "engagement")
    for created, sentiment, reach, engagement in rows:
        idx = days - 1 - int((now - created).total_seconds() // 86400)
        b = buckets[idx]
        b["mentions"] += 1
        b["reach"] += reach
        b["engagement"] += engagement
        if sentiment in ("positive", "negative"):
            b[sentiment] += 1
    return [{"day": (now - timedelta(days=days - 1 - i)).date(), **b} for i, b in enumerate(buckets)]


def _label(day) -> str:
    return f"{day:%b} {day.day}"


# --- endpoints -----------------------------------------------------------------

def kpis(now: datetime | None = None, days: int = 7) -> list[dict]:
    this, last = _stats(_window(days, 0, now)), _stats(_window(days, days, now))
    daily = _daily(10, now)

    def spark(key):
        if key == "mentions":
            return [d["mentions"] for d in daily]
        if key == "reach":
            return [round(d["reach"] / 1000, 1) for d in daily]
        if key == "engagement":
            return [share(d["engagement"], d["reach"]) for d in daily]
        if key == "positive":
            return [share(d["positive"], d["mentions"]) for d in daily]
        return []

    def intent(good: bool) -> str:
        return "positive" if good else "warning"

    response_spark = []
    for i in range(9, -1, -1):
        response_spark.append(_stats(_window(1, i, now))["response"])

    return [
        {"id": "mentions", "label": "Mentions", "value": compact(this["mentions"]),
         "delta": pct_change(this["mentions"], last["mentions"]), "intent": intent(this["mentions"] >= last["mentions"]),
         "spark": spark("mentions")},
        {"id": "reach", "label": "Estimated reach", "value": compact(this["reach"]),
         "delta": pct_change(this["reach"], last["reach"]), "intent": intent(this["reach"] >= last["reach"]),
         "spark": spark("reach")},
        {"id": "engagement", "label": "Engagement", "value": f"{this['engagement_rate']:g}%",
         "delta": pt_change(this["engagement_rate"], last["engagement_rate"]),
         "intent": intent(this["engagement_rate"] >= last["engagement_rate"]), "spark": spark("engagement")},
        {"id": "positive", "label": "Positive posts", "value": f"{round(this['positive'])}%",
         "delta": pt_change(this["positive"], last["positive"]), "intent": intent(this["positive"] >= last["positive"]),
         "spark": spark("positive")},
        {"id": "response", "label": "Replied to", "value": f"{round(this['response'])}%",
         "delta": pt_change(this["response"], last["response"]), "intent": intent(this["response"] >= last["response"]),
         "spark": response_spark},
    ]


def health_score(stats: dict) -> int:
    """0-100. Weighted mix of positive share, response rate and absence of negativity."""
    score = 0.55 * stats["positive"] + 0.30 * stats["response"] + 0.15 * (100 - 3 * stats["negative"])
    return max(0, min(100, round(score)))


def brand_health(now: datetime | None = None) -> dict:
    this, last = _stats(_window(7, 0, now)), _stats(_window(7, 7, now))
    score, before = health_score(this), health_score(last)
    if score >= 75:
        status, intent = "HEALTHY", "positive"
    elif score >= 50:
        status, intent = "AT RISK", "warning"
    else:
        status, intent = "CRITICAL", "critical"
    diff = score - before
    arrow = "▲" if diff >= 0 else "▼"

    top = _window(7, 0, now).order_by("-reach").first()
    drivers = [
        {"label": "Negative share this week", "value": pt_change(this["negative"], last["negative"]),
         "intent": "critical" if this["negative"] > last["negative"] else "positive"},
        {"label": f"Top post ({PLATFORM_LABELS.get(top.platform, top.platform)})" if top else "Top post",
         "value": compact(top.reach) if top else "0", "intent": "warning" if top and top.sentiment == "negative" else "positive"},
        {"label": "Mentions vs last week", "value": pct_change(this["mentions"], last["mentions"]),
         "intent": "positive" if this["mentions"] >= last["mentions"] else "warning"},
    ]
    return {"score": score, "status": status, "intent": intent,
            "deltaLabel": f"{arrow} {abs(diff)} pts this week", "drivers": drivers}


def mention_volume(range_key: str, now: datetime | None = None) -> list[dict]:
    days = RANGE_DAYS.get(range_key, 7)
    return [{"date": _label(d["day"]), "mentions": d["mentions"], "positive": d["positive"], "negative": d["negative"]}
            for d in _daily(days, now)]


def engagement_series(range_key: str, now: datetime | None = None) -> list[dict]:
    days = RANGE_DAYS.get(range_key, 7)
    return [{"date": _label(d["day"]), "interactions": d["engagement"]} for d in _daily(days, now)]


def sentiment_distribution(now: datetime | None = None) -> list[dict]:
    counts = Counter(_window(30, 0, now).values_list("sentiment", flat=True))
    total = sum(counts.values())
    pos, neg = round(share(counts["positive"], total)), round(share(counts["negative"], total))
    return [
        {"name": "Positive", "value": pos, "color": "var(--color-positive)"},
        {"name": "Neutral", "value": 100 - pos - neg if total else 0, "color": "var(--color-neutral)"},
        {"name": "Negative", "value": neg, "color": "var(--color-critical)"},
    ]


def platform_breakdown(now: datetime | None = None, days: int = 30) -> list[dict]:
    counts = Counter(_window(days, 0, now).values_list("platform", flat=True))
    total = sum(counts.values())
    return [{"platform": PLATFORM_LABELS.get(p, p), "mentions": round(share(n, total))}
            for p, n in counts.most_common()]


def platform_comparison(now: datetime | None = None) -> list[dict]:
    qs = _window(30, 0, now).values("platform").annotate(n=Count("id"), e=Sum("engagement"))
    total_n = sum(r["n"] for r in qs) or 1
    total_e = sum(r["e"] or 0 for r in qs) or 1
    rows = [{"platform": PLATFORM_LABELS.get(r["platform"], r["platform"]),
             "mentions": round(100 * r["n"] / total_n), "engagement": round(100 * (r["e"] or 0) / total_e)} for r in qs]
    return sorted(rows, key=lambda r: -r["mentions"])


def _hashtag_counts(days: int, offset: int, now) -> Counter:
    c = Counter()
    for tags in _window(days, offset, now).values_list("hashtags", flat=True):
        c.update(tags)
    return c


def hashtags(now: datetime | None = None) -> list[dict]:
    month = _window(30, 0, now)
    volume, reach = Counter(), Counter()
    for tags, r in month.values_list("hashtags", "reach"):
        for t in tags:
            volume[t] += 1
            reach[t] += r
    this, last = _hashtag_counts(7, 0, now), _hashtag_counts(7, 7, now)
    daily = [_hashtag_counts(1, i, now) for i in range(6, -1, -1)]
    out = []
    for tag, n in volume.most_common(5):
        out.append({
            "tag": tag, "vol": f"{n:,}", "reach": compact(reach[tag]),
            "change": pct_change(this[tag], last[tag]),
            "intent": "critical" if "recall" in tag.lower() else ("positive" if this[tag] >= last[tag] else "warning"),
            "spark": [d[tag] for d in daily],
        })
    return out


def trends(now: datetime | None = None, days: int = 7) -> list[dict]:
    """Hashtags ranked by volume, with the change on the period before."""
    this, last = _hashtag_counts(days, 0, now), _hashtag_counts(days, days, now)
    out = []
    for i, (tag, n) in enumerate(this.most_common(4), start=1):
        risky = "recall" in tag.lower()
        out.append({"rank": f"{i:02d}", "term": tag, "vol": compact(n), "change": pct_change(n, last[tag]),
                    "intent": "critical" if risky else ("positive" if n >= last[tag] else "warning")})
    return out


def sentiment_bars(now: datetime | None = None) -> list[dict]:
    """Weekly sentiment split for the last 14 weeks, oldest first."""
    out = []
    for week in range(13, -1, -1):
        counts = Counter(_window(7, week * 7, now).values_list("sentiment", flat=True))
        total = sum(counts.values())
        pos, neg = round(share(counts["positive"], total)), round(share(counts["negative"], total))
        out.append({"week": f"W{14 - week}", "positive": pos, "neutral": max(0, 100 - pos - neg), "negative": neg})
    return out


def _ago(then: datetime, now: datetime) -> str:
    minutes = int((now - then).total_seconds() // 60)
    if minutes < 60:
        n, unit = max(minutes, 1), "minute"
    elif minutes < 1440:
        n, unit = minutes // 60, "hour"
    else:
        n, unit = minutes // 1440, "day"
    return f"{n} {unit}{'' if n == 1 else 's'} ago"


def _post(e: MentionEvent, now: datetime) -> dict:
    return {"platform": PLATFORM_LABELS.get(e.platform, e.platform), "text": e.text, "sentiment": e.sentiment,
            "ago": _ago(e.created_at, now), "reach": compact(e.reach), "engagement": compact(e.engagement),
            "rate": share(e.engagement, e.reach)}


def live_feed(now: datetime | None = None, limit: int = 5) -> list[dict]:
    now = now or timezone.now()
    return [_post(e, now) for e in MentionEvent.objects.filter(created_at__lte=now).order_by("-created_at")[:limit]]


def engagement_summary(now: datetime | None = None, days: int = 7) -> dict:
    """Totals, the split by platform and the best posts for the engagement screen."""
    now = now or timezone.now()
    this, last = _window(days, 0, now), _window(days, days, now)
    total = this.aggregate(e=Sum("engagement"))["e"] or 0
    before = last.aggregate(e=Sum("engagement"))["e"] or 0
    stats, stats_before = _stats(this), _stats(last)
    platforms = [
        {"platform": PLATFORM_LABELS.get(r["platform"], r["platform"]), "total": compact(r["e"]),
         "share": round(share(r["e"], total)), "perPost": compact(r["e"] / r["n"])}
        for r in this.values("platform").annotate(e=Sum("engagement"), n=Count("id")).order_by("-e")
    ]
    return {
        "total": compact(total), "totalDelta": pct_change(total, before),
        "rate": f"{stats['engagement_rate']:g}%", "rateDelta": pt_change(stats["engagement_rate"], stats_before["engagement_rate"]),
        "response": f"{round(stats['response'])}%", "responseDelta": pt_change(stats["response"], stats_before["response"]),
        "platforms": platforms,
        "top": [_post(e, now) for e in this.order_by("-engagement")[:5]],
    }


def _headline_jump(daily: list[dict]) -> tuple[dict, dict] | None:
    """The day negative posts rose most, if they at least doubled and rose by 10 or more."""
    pairs = [(a, b) for a, b in zip(daily, daily[1:])
             if b["negative"] >= 2 * a["negative"] and b["negative"] - a["negative"] >= 10]
    return max(pairs, key=lambda p: p[1]["negative"] - p[0]["negative"], default=None)


def headline(now: datetime | None = None, days: int = 7) -> dict:
    """The one or two sentences that open the overview, most urgent news first."""
    this, last = _stats(_window(days, 0, now)), _stats(_window(days, days, now))
    if not this["mentions"]:
        return {"tone": "neutral", "title": "No posts yet.", "detail": "Posts appear here once a platform is connected."}

    week, week_before = health_score(_stats(_window(7, 0, now))), health_score(_stats(_window(7, 7, now)))
    move = f"{'up' if week > week_before else 'down'} {abs(week - week_before)}" if week != week_before else "the same as last week"
    health = f"Brand health is {week} out of 100, {move}{' this week' if week != week_before else ''}."

    daily = _daily(days, now)
    jump = _headline_jump(daily)
    if jump:
        before, after = jump
        title = f"Negative posts jumped from {before['negative']} to {after['negative']} on {after['day'].day} {after['day']:%B}"
        since = days - daily.index(after)
        tags = Counter(t for row in _window(since, 0, now).filter(sentiment="negative").values_list("hashtags", flat=True) for t in row)
        tag, tagged = tags.most_common(1)[0] if tags else ("", 0)
        # Name a cause only when it covers at least half of the negative posts.
        if tagged * 2 >= sum(d["negative"] for d in daily[-since:]):
            used, used_before = _hashtag_counts(days, 0, now)[tag], _hashtag_counts(days, days, now)[tag]
            was = f"up from {used_before:,}" if used_before else "none"
            return {"tone": "critical", "title": f"{title}, mostly about {tag}.",
                    "detail": f"{used:,} posts used {tag} in the last {days} days, {was} in the {days} days before. {health}"}
        return {"tone": "critical", "title": f"{title}.", "detail": health}

    shift = round(this["positive"] - last["positive"])
    if last["mentions"] and abs(shift) >= 5:
        return {"tone": "positive" if shift > 0 else "critical",
                "title": f"Positive posts are {'up' if shift > 0 else 'down'} {abs(shift)} points on the {days} days before.",
                "detail": f"{round(this['positive'])}% of {this['mentions']:,} posts were positive. {health}"}
    return {"tone": "neutral", "title": f"Nothing unusual in the last {days} days.",
            "detail": f"{round(this['positive'])}% of {this['mentions']:,} posts were positive and {round(this['negative'])}% negative. {health}"}
