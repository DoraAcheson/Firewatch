"use client";

export function MapPlaceholder() {
  return (
    <div className="card p-0 overflow-hidden h-[480px] relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-forest/30 via-deepblue/40 to-alert/30 animate-gradient-xy" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDYwIEwgNjAgMCBNIDAgMCBMIDYwIDYwIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMC41IiBvcGFjaXR5PSIwLjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
      
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-white p-8">
        <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
          <span className="text-4xl">🗺️</span>
        </div>
        <h3 className="text-2xl font-bold mb-2">地图可视化即将接入</h3>
        <p className="text-white/80 text-center max-w-md mb-6">
          支持 Mapbox / Leaflet 热力图、报告点位、实时聚合与区域风险展示
        </p>
        <div className="flex gap-3">
          <div className="px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20">
            <span className="text-sm">🔥 热力图</span>
          </div>
          <div className="px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20">
            <span className="text-sm">📍 点位标注</span>
          </div>
          <div className="px-4 py-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20">
            <span className="text-sm">🎯 区域聚合</span>
          </div>
        </div>
      </div>

      {/* Animated pulse effect */}
      <div className="absolute top-1/4 left-1/3 w-4 h-4 rounded-full bg-alert animate-ping opacity-50" />
      <div className="absolute bottom-1/3 right-1/4 w-3 h-3 rounded-full bg-warn animate-ping opacity-40" style={{ animationDelay: "0.5s" }} />
    </div>
  );
}

