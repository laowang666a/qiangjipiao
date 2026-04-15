import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/shared/Navbar";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { KeyboardShortcuts } from "@/components/shared/KeyboardShortcuts";
import { BackToTop } from "@/components/shared/BackToTop";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SkyCheap — 全网特价机票发现平台",
  description:
    "智能算法实时追踪全网最低价机票，30 秒锁定高性价比航班。Value Score 综合评分系统，让每一次出行都超值。",
  keywords: ["特价机票", "低价机票", "机票比价", "SkyCheap", "航班查询"],
  openGraph: {
    title: "SkyCheap — 全网特价机票",
    description: "智能算法实时追踪全网最低价机票",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0ea5e9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} ${geistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col antialiased bg-background text-foreground">
        <ThemeProvider>
          <KeyboardShortcuts />
          <Navbar />
          <main className="flex-1 pt-16">{children}</main>
          <BackToTop />
        </ThemeProvider>
        <footer className="border-t border-border/60 bg-background">
          {/* Top footer */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-2 sm:col-span-1 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg sky-gradient flex items-center justify-center">
                  <span className="text-white text-xs font-bold">S</span>
                </div>
                <span className="font-bold">Sky<span className="text-sky-500">Cheap</span></span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                AI 驱动的特价机票发现平台，智能 Value Score 系统帮你 30 秒锁定全网最优航班。
              </p>
            </div>
            {/* Links */}
            {[
              {
                title: "功能", links: ["特价看板", "目的地发现", "价格趋势", "降价预警"],
              },
              {
                title: "关于", links: ["产品介绍", "算法说明", "数据来源", "联系我们"],
              },
              {
                title: "支持", links: ["服务条款", "隐私政策", "常见问题", "意见反馈"],
              },
            ].map((col) => (
              <div key={col.title} className="space-y-3">
                <p className="text-xs font-semibold text-foreground">{col.title}</p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-xs text-muted-foreground hover:text-sky-500 transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {/* Bottom bar */}
          <div className="border-t border-border/40 py-4 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>© 2026 SkyCheap · 价格数据仅供参考，最终以航司及 OTA 平台官网显示为准</span>
              <span>Demo MVP · Built with Next.js 14 + Tailwind CSS</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
