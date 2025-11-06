"use client";

import { useState } from "react";

interface NavbarProps {
  chainId?: number;
  account?: string;
  onConnect: () => void;
  isConnected: boolean;
}

export function Navbar({ chainId, account, onConnect, isConnected }: NavbarProps) {
  return (
    <nav className="bg-deepblue/95 backdrop-blur-sm border-b border-white/10 px-6 py-4 sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-forest to-emerald-500 flex items-center justify-center">
              <span className="text-2xl">🔥</span>
            </div>
            <div>
              <h1 className="text-white text-2xl font-bold tracking-tight">FireWatch</h1>
              <p className="text-slate-400 text-xs">森林火灾风险观察链</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 ml-4">
            <span className="px-3 py-1 rounded-full bg-forest/20 text-forest text-xs font-semibold border border-forest/30">
              FHEVM 加密
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-slate-300 text-xs">
              去中心化
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {chainId && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300 text-sm">Chain {chainId}</span>
            </div>
          )}
          
          {isConnected && account ? (
            <div className="px-4 py-2 rounded-lg bg-gradient-to-r from-forest to-emerald-600 text-white font-medium text-sm">
              {account.slice(0, 6)}...{account.slice(-4)}
            </div>
          ) : (
            <button
              onClick={onConnect}
              className="px-6 py-2 rounded-lg bg-gradient-to-r from-forest to-emerald-600 hover:from-emerald-700 hover:to-forest text-white font-semibold transition-all duration-200 shadow-lg hover:shadow-forest/50"
            >
              连接钱包
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

