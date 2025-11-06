"use client";

import { useState } from "react";

interface ReportFormProps {
  onSubmit: (data: {
    lat: string;
    lon: string;
    rtype: number;
    risk: string;
    cid: string;
  }) => Promise<void>;
  disabled?: boolean;
  onRefresh: () => void;
}

export function ReportForm({ onSubmit, disabled, onRefresh }: ReportFormProps) {
  const [form, setForm] = useState({
    lat: "",
    lon: "",
    rtype: "0",
    risk: "50",
    cid: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) {
      alert("无法提交：请先连接钱包，并确保目标网络已部署合约且 FHEVM 已就绪（可切换到本地 31337）。");
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit({ ...form, rtype: Number(form.rtype) });
      setForm({ ...form, cid: "" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card p-6 bg-white/95 backdrop-blur border-white/40">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">📝</span>
        <h2 className="text-xl font-bold text-deepblue">上报火情</h2>
        <span className="ml-auto px-3 py-1 rounded-full bg-forest/20 text-forest text-xs font-semibold border border-forest/30">
          FHE 加密
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              纬度 <span className="text-alert">*</span>
            </label>
            <input
              type="text"
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
              placeholder="例: 31.2304"
              className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-forest focus:outline-none transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              经度 <span className="text-alert">*</span>
            </label>
            <input
              type="text"
              value={form.lon}
              onChange={(e) => setForm({ ...form, lon: e.target.value })}
              placeholder="例: 121.4737"
              className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-forest focus:outline-none transition-colors"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              类型 <span className="text-alert">*</span>
            </label>
            <select
              value={form.rtype}
              onChange={(e) => setForm({ ...form, rtype: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-forest focus:outline-none transition-colors"
            >
              <option value="0">💨 烟雾</option>
              <option value="1">🔥 火光</option>
              <option value="2">🌡️ 高温</option>
              <option value="3">📡 设备异常</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              风险分 (0-100) <span className="text-alert">*</span>
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={form.risk}
              onChange={(e) => setForm({ ...form, risk: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-forest focus:outline-none transition-colors"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            报告 CID (IPFS)
          </label>
          <input
            type="text"
            value={form.cid}
            onChange={(e) => setForm({ ...form, cid: e.target.value })}
            placeholder="ipfs://... 或留空"
            className="w-full px-4 py-3 rounded-lg border-2 border-slate-200 focus:border-forest focus:outline-none transition-colors"
          />
          <p className="text-xs text-slate-500 mt-1">可选：上传媒体文件到 IPFS 后填入 CID</p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-forest to-emerald-600 hover:from-emerald-700 hover:to-forest text-white font-bold transition-all duration-200 shadow-lg hover:shadow-forest/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "提交中..." : "🚀 提交上链"}
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="px-6 py-3 rounded-lg bg-warn/90 hover:bg-warn text-white font-bold transition-all duration-200"
          >
            🔄
          </button>
        </div>
      </form>
    </div>
  );
}

