import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 rounded-2xl sky-gradient flex items-center justify-center mb-6 shadow-lg shadow-sky-500/30">
        <span className="text-white text-2xl font-bold">404</span>
      </div>
      <h1 className="text-2xl font-bold mb-2">页面不存在</h1>
      <p className="text-muted-foreground text-sm mb-6">
        该页面已下架或链接有误
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-xl sky-gradient text-white text-sm font-medium shadow hover:opacity-90 transition-opacity"
      >
        回到首页
      </Link>
    </div>
  );
}
