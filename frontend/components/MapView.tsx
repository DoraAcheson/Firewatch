"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { LatLngExpression } from "leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";

// 修复默认图标路径（Next 构建后相对路径会丢失）
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// 动态导入，避免 SSR 期间引用 window
const MapContainer = dynamic(
  async () => (await import("react-leaflet")).MapContainer,
  { ssr: false }
);
const TileLayer = dynamic(async () => (await import("react-leaflet")).TileLayer, {
  ssr: false,
});
const Marker = dynamic(async () => (await import("react-leaflet")).Marker, {
  ssr: false,
});
const Popup = dynamic(async () => (await import("react-leaflet")).Popup, {
  ssr: false,
});

// 聚合
const MarkerClusterGroup = dynamic(
  async () => (await import("react-leaflet-cluster")).default,
  { ssr: false }
);

type Report = {
  reportId: number;
  reportCID: string;
  lat: bigint;
  lon: bigint;
  timestamp: bigint;
  rtype: number;
  status: string;
  confirmCount: number;
};

type Mode = "heat" | "markers" | "cluster";

export function MapView({ reports }: { reports: Report[] }) {
  const [mode, setMode] = useState<Mode>("heat");
  const [map, setMap] = useState<L.Map | null>(null);

  const center: LatLngExpression = useMemo(() => {
    if (!reports || reports.length === 0) return [34.5, 108.9];
    const sum = reports.reduce(
      (acc, r) => {
        acc[0] += Number(r.lat) / 1e6;
        acc[1] += Number(r.lon) / 1e6;
        return acc;
      },
      [0, 0] as [number, number]
    );
    return [sum[0] / reports.length, sum[1] / reports.length];
  }, [reports]);

  const points = useMemo(() => {
    return reports.map((r) => [Number(r.lat) / 1e6, Number(r.lon) / 1e6, 0.6]);
  }, [reports]);

  // 管理热力图图层的挂载/卸载
  useEffect(() => {
    if (!map) return;
    let heat: any | undefined;
    if (mode === "heat") {
      heat = (L as any).heatLayer(points, {
        radius: 22,
        blur: 16,
        maxZoom: 17,
        minOpacity: 0.3,
      });
      heat.addTo(map);
    }
    return () => {
      if (heat) heat.remove();
    };
  }, [map, mode, JSON.stringify(points)]);

  return (
    <div className="card p-0 overflow-hidden h-[480px] relative">
      <div className="absolute z-10 left-4 top-4 flex gap-2">
        <button
          onClick={() => setMode("heat")}
          className={`px-3 py-1.5 rounded-md text-sm font-medium ${
            mode === "heat"
              ? "bg-forest text-white"
              : "bg-white/80 text-slate-700 hover:bg-white"
          }`}
        >
          🔥 热力图
        </button>
        <button
          onClick={() => setMode("markers")}
          className={`px-3 py-1.5 rounded-md text-sm font-medium ${
            mode === "markers"
              ? "bg-deepblue text-white"
              : "bg-white/80 text-slate-700 hover:bg-white"
          }`}
        >
          📍 点位标注
        </button>
        <button
          onClick={() => setMode("cluster")}
          className={`px-3 py-1.5 rounded-md text-sm font-medium ${
            mode === "cluster"
              ? "bg-warn text-white"
              : "bg-white/80 text-slate-700 hover:bg-white"
          }`}
        >
          🎯 区域聚合
        </button>
      </div>

      <MapContainer
        key="map-root"
        center={center}
        zoom={5}
        scrollWheelZoom={true}
        className="h-[480px] w-full"
        ref={(m) => setMap(m)}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 热力图由 useEffect 管理，这里无需节点 */}

        {mode === "markers" &&
          reports.map((r) => {
            const lat = Number(r.lat) / 1e6;
            const lon = Number(r.lon) / 1e6;
            return (
              <Marker key={r.reportId} position={[lat, lon] as LatLngExpression}>
                <Popup>
                  <div className="text-sm">
                    <div className="font-semibold">报告 #{r.reportId}</div>
                    <div>类型: {r.rtype}</div>
                    <div>状态: {r.status}</div>
                    <div>验证数: {r.confirmCount}</div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

        {mode === "cluster" && (
          <MarkerClusterGroup chunkedLoading>
            {reports.map((r) => {
              const lat = Number(r.lat) / 1e6;
              const lon = Number(r.lon) / 1e6;
              return (
                <Marker key={r.reportId} position={[lat, lon] as LatLngExpression}>
                  <Popup>
                    <div className="text-sm">
                      <div className="font-semibold">报告 #{r.reportId}</div>
                      <div>类型: {r.rtype}</div>
                      <div>状态: {r.status}</div>
                      <div>验证数: {r.confirmCount}</div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MarkerClusterGroup>
        )}
      </MapContainer>
    </div>
  );
}


