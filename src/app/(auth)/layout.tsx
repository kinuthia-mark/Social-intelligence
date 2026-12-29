import Image from "next/image";
import Link from "next/link";
import overview from "../../../docs/screenshots/dashboard.png";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <Link href="/" className="w-fit text-[19px] font-bold tracking-[-0.02em]">socialNET</Link>
        <div className="m-auto w-full max-w-[380px] py-10">{children}</div>
      </div>
      <div className="hidden items-center overflow-hidden bg-canvas pl-14 lg:flex">
        <Image src={overview} alt="" priority className="w-[1100px] max-w-none rounded-l-xl border" />
      </div>
    </div>
  );
}
