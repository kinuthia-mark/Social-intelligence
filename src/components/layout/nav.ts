export const navGroups: { href: string; label: string }[][] = [
  [
    { href: "/dashboard", label: "Overview" },
    { href: "/mentions", label: "Mentions" },
    { href: "/analytics", label: "Analytics" },
    { href: "/engagement", label: "Engagement" },
  ],
  [
    { href: "/assistant", label: "Ask the data" },
    { href: "/post-analysis", label: "Check a post" },
    { href: "/crisis", label: "Crisis" },
  ],
  [
    { href: "/alerts", label: "Alerts" },
    { href: "/reports", label: "Reports" },
    { href: "/admin", label: "Admin" },
  ],
];

export const allNavItems = [...navGroups.flat(), { href: "/profile", label: "Profile" }];
