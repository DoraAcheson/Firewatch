export const metadata = {
  title: "FireWatch — 森林火灾风险观察链",
  description: "Decentralized fire risk reporting with FHEVM",
};

import "./globals.css";
import { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen text-slate-900">
        {children}
      </body>
    </html>
  );
}


