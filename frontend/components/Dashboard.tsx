"use client";

interface DashboardProps {
  totalReports: number;
  confirmedReports: number;
  pendingReports: number;
  alerts: number;
}

function StatCard({ 
  icon, 
  label, 
  value, 
  color, 
  trend 
}: { 
  icon: string; 
  label: string; 
  value: number; 
  color: string; 
  trend?: string;
}) {
  return (
    <div className="card p-6 hover:shadow-2xl transition-all duration-300 group cursor-pointer bg-white/95 backdrop-blur border-white/40">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 mb-1">{label}</p>
          <p className={`text-4xl font-bold ${color} group-hover:scale-110 transition-transform duration-200`}>
            {value}
          </p>
          {trend && <p className="text-xs text-slate-400 mt-2">{trend}</p>}
        </div>
        <div className={`text-4xl opacity-20 group-hover:opacity-40 transition-opacity`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function Dashboard({ totalReports, confirmedReports, pendingReports, alerts }: DashboardProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <StatCard
        icon="📊"
        label="今日上报"
        value={totalReports}
        color="text-deepblue"
        trend="实时更新"
      />
      <StatCard
        icon="✅"
        label="已确认"
        value={confirmedReports}
        color="text-forest"
        trend="验证通过"
      />
      <StatCard
        icon="⏳"
        label="待验证"
        value={pendingReports}
        color="text-warn"
        trend="审核中"
      />
      <StatCard
        icon="🚨"
        label="预警数"
        value={alerts}
        color="text-alert"
        trend="高风险"
      />
    </div>
  );
}

