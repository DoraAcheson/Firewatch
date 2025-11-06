"use client";

interface Report {
  reportId: number;
  reporter: string;
  reportCID: string;
  lat: bigint;
  lon: bigint;
  timestamp: bigint;
  rtype: number;
  status: string;
  stakeAmount: bigint;
  confirmCount: number;
}

interface ReportCardProps {
  report: Report;
  decryptedRisk?: number;
  onVerify: (id: number, verdict: boolean) => void;
  onTally: (id: number) => void;
  onDecrypt: (id: number) => void;
}

const reportTypes = ["烟雾", "火光", "高温", "设备异常"];
const statusColors = {
  Pending: "bg-warn/20 text-warn border-warn/30",
  Confirmed: "bg-forest/20 text-forest border-forest/30",
  Rejected: "bg-slate-400/20 text-slate-600 border-slate-400/30",
};

export function ReportCard({ report, decryptedRisk, onVerify, onTally, onDecrypt }: ReportCardProps) {
  const statusClass = statusColors[report.status as keyof typeof statusColors] || statusColors.Pending;
  
  return (
    <div className="card p-5 hover:shadow-xl transition-all duration-300 bg-white/95 backdrop-blur border-white/40 group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{report.rtype === 0 ? "💨" : report.rtype === 1 ? "🔥" : report.rtype === 2 ? "🌡️" : "📡"}</span>
          <div>
            <h3 className="font-bold text-lg text-deepblue">报告 #{report.reportId}</h3>
            <p className="text-xs text-slate-500">{reportTypes[report.rtype]}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusClass}`}>
          {report.status}
        </span>
      </div>

      <div className="space-y-2 mb-4 text-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="text-slate-400">📍</span>
          <span>({(Number(report.lat) / 1e6).toFixed(4)}, {(Number(report.lon) / 1e6).toFixed(4)})</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="text-slate-400">🕐</span>
          <span>{new Date(Number(report.timestamp) * 1000).toLocaleString("zh-CN")}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="text-slate-400">✓</span>
          <span>验证数: {report.confirmCount}</span>
        </div>
        {report.reportCID && (
          <div className="text-xs text-slate-400 break-all mt-2 border-t pt-2">
            CID: {report.reportCID.slice(0, 32)}...
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <button
          onClick={() => onVerify(report.reportId, true)}
          disabled={report.status !== "Pending"}
          className={`flex-1 min-w-[100px] px-3 py-2 rounded-lg text-white text-sm font-medium transition-all ${report.status !== "Pending" ? "bg-forest/40 cursor-not-allowed" : "bg-forest/90 hover:bg-forest"}`}
        >
          ✓ 验证为真
        </button>
        <button
          onClick={() => onVerify(report.reportId, false)}
          disabled={report.status !== "Pending"}
          className={`flex-1 min-w-[100px] px-3 py-2 rounded-lg text-white text-sm font-medium transition-all ${report.status !== "Pending" ? "bg-slate-400/40 cursor-not-allowed" : "bg-slate-400/90 hover:bg-slate-500"}`}
        >
          ✗ 验证为假
        </button>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onTally(report.reportId)}
          className="flex-1 px-3 py-2 rounded-lg bg-warn/90 hover:bg-warn text-white text-sm font-medium transition-all"
        >
          📊 汇总状态
        </button>
        <button
          onClick={() => onDecrypt(report.reportId)}
          className="flex-1 px-3 py-2 rounded-lg bg-deepblue/90 hover:bg-deepblue text-white text-sm font-medium transition-all"
        >
          🔓 解密风险分
        </button>
      </div>

      {decryptedRisk !== undefined && (
        <div className="mt-3 p-3 rounded-lg bg-gradient-to-r from-forest/10 to-emerald-500/10 border border-forest/20">
          <p className="text-sm text-slate-600">解密后风险分：</p>
          <p className="text-2xl font-bold text-forest">{decryptedRisk}</p>
        </div>
      )}
    </div>
  );
}

