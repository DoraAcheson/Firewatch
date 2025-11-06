"use client";

import { useEffect, useState } from "react";
import { useFhevm } from "../fhevm/useFhevm";
import { useFireWatch } from "../hooks/useFireWatch";
import { ethers } from "ethers";
import { Navbar } from "./Navbar";
import { Dashboard } from "./Dashboard";
import { MapPlaceholder } from "./MapPlaceholder";
import dynamic from "next/dynamic";
// 懒加载地图组件（禁用 SSR），避免每次渲染都重新创建组件类型
const MapViewLazy = dynamic(() => import("./MapView").then((m) => m.MapView), {
  ssr: false,
});
import { ReportForm } from "./ReportForm";
import { ReportCard } from "./ReportCard";

export function FireWatchApp() {
  const [provider, setProvider] = useState<ethers.Eip1193Provider | undefined>(undefined);
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | undefined>(undefined);
  const [account, setAccount] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window === "undefined" || !(window as any).ethereum) return;
    const eth = (window as any).ethereum as ethers.Eip1193Provider;
    setProvider(eth);
    (async () => {
      const web3 = new ethers.BrowserProvider(eth);
      const net = await web3.getNetwork();
      setChainId(Number(net.chainId));
      const s = await web3.getSigner().catch(() => undefined);
      if (s) {
        setSigner(s);
        setAccount(await s.getAddress());
      }
    })();
  }, []);

  const { instance, status, error } = useFhevm({ provider, chainId, enabled: true });
  const fw = useFireWatch({ instance, chainId, signer });

  const connect = async () => {
    if (!(window as any).ethereum) {
      alert("请安装 MetaMask");
      return;
    }
    await (window as any).ethereum.request({ method: "eth_requestAccounts" });
    const web3 = new ethers.BrowserProvider((window as any).ethereum);
    const s = await web3.getSigner();
    setSigner(s);
    setAccount(await s.getAddress());
    const net = await web3.getNetwork();
    setChainId(Number(net.chainId));
  };

  const handleSubmit = async (data: {
    lat: string;
    lon: string;
    rtype: number;
    risk: string;
    cid: string;
  }) => {
    if (!fw.submitFHE) return;
    const ts = Math.floor(Date.now() / 1000);
    await fw.submitFHE({
      reportCID: data.cid,
      lat: BigInt(Math.floor(Number(data.lat) * 1e6)),
      lon: BigInt(Math.floor(Number(data.lon) * 1e6)),
      timestamp: BigInt(ts),
      rtype: data.rtype as any,
      riskScore: Number(data.risk),
      stakeWei: 0n,
    });
    fw.refreshReports();
  };

  const confirmedCount = fw.reports.filter((r) => r.status === "Confirmed").length;
  const pendingCount = fw.reports.filter((r) => r.status === "Pending").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-deepblue via-slate-900 to-deepblue">
      <Navbar
        chainId={chainId}
        account={account}
        onConnect={connect}
        isConnected={Boolean(account)}
      />

      <main className="max-w-[1400px] mx-auto p-6 space-y-6">
        {/* Dashboard Stats */}
        <Dashboard
          totalReports={fw.reports.length}
          confirmedReports={confirmedCount}
          pendingReports={pendingCount}
          alerts={0}
        />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Map + Alerts */}
          <div className="lg:col-span-2 space-y-6">
            {/* 动态加载地图，避免 SSR 问题；使用稳定组件引用，防止重复初始化 */}
            {fw.reports.length === 0 ? (
              <MapPlaceholder />
            ) : (
              <MapViewLazy reports={fw.reports} />
            )}

            <div className="card p-6 bg-white/95 backdrop-blur border-white/40">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🚨</span>
                  <h2 className="text-xl font-bold text-deepblue">实时告警</h2>
                </div>
                <span className="text-sm text-slate-500">最新事件</span>
              </div>
              <div className="text-center py-8 text-slate-400">
                <p className="text-sm">暂无告警</p>
                <p className="text-xs mt-1">系统正在监控中...</p>
              </div>
            </div>
          </div>

          {/* Right: Form + Reports */}
          <div className="space-y-6">
            <ReportForm
              onSubmit={handleSubmit}
              disabled={!fw.canSubmit}
              onRefresh={fw.refreshReports}
            />

            <div className="card p-6 bg-white/95 backdrop-blur border-white/40">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  <h2 className="text-xl font-bold text-deepblue">最新上报</h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-deepblue/10 text-deepblue text-sm font-semibold">
                  {fw.reports.length} 条
                </span>
              </div>

              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {fw.reports.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <span className="text-4xl mb-3 block">📭</span>
                    <p className="text-sm">暂无上报数据</p>
                    <p className="text-xs mt-1">提交第一条火情报告</p>
                  </div>
                ) : (
                  fw.reports.map((r) => (
                    <ReportCard
                      key={r.reportId}
                      report={r}
                      decryptedRisk={fw.decryptedRisk[r.reportId]}
                      onVerify={(id, verdict) => fw.verify(id, verdict, verdict ? "evidence:ok" : "evidence:bad")}
                      onTally={fw.tally}
                      onDecrypt={fw.decryptRisk}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Status Footer */}
        <div className="card p-4 bg-white/95 backdrop-blur border-white/40">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${status === "ready" ? "bg-emerald-500" : "bg-amber-500"} animate-pulse`} />
                <span className="text-slate-600">FHEVM: {status}</span>
              </div>
              {error && <span className="text-alert text-xs">Error: {String(error.message || error)}</span>}
              {fw.message && <span className="text-slate-500">{fw.message}</span>}
            </div>
            <div className="text-slate-400 text-xs">
              Powered by Zama FHEVM · 加密计算 · 隐私保护
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
