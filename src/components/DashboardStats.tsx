import React from "react";
import { DashboardStats as StatsType } from "../types";
import { Users, FileText, CheckCircle, Flame, Clock, RefreshCw, AlertCircle, Trash2, ShieldCheck } from "lucide-react";

interface DashboardStatsProps {
  stats: StatsType;
  onRefresh: () => void;
  isLoading: boolean;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  stats,
  onRefresh,
  isLoading
}) => {
  // Compute percentage ratios
  const approvedPercentage = stats.totalIDs > 0 
    ? Math.round((stats.approved / stats.totalIDs) * 100)
    : 0;
  
  const pendingPercentage = stats.totalIDs > 0 
    ? Math.round((stats.pending / stats.totalIDs) * 100)
    : 0;

  // Format type colors for activity widgets
  const getLogBadgeColor = (type: string) => {
    switch (type) {
      case "success":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "warning":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "danger":
        return "bg-red-100 text-red-800 border-red-200";
      case "info":
      default:
        return "bg-sky-100 text-sky-800 border-sky-200";
    }
  };

  const getLogIcon = (type: string) => {
    switch (type) {
      case "success":
        return <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />;
      case "warning":
        return <AlertCircle className="w-3.5 h-3.5 text-amber-600" />;
      case "danger":
        return <Trash2 className="w-3.5 h-3.5 text-red-600" />;
      case "info":
      default:
        return <Clock className="w-3.5 h-3.5 text-sky-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Upper Widgets Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">System Analytics Overview</h2>
          <p className="text-xs text-slate-500">Real-time indicators across permanent student and faculty credentials</p>
        </div>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 active:bg-slate-50 transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Synchronize Sync</span>
        </button>
      </div>

      {/* Grid count widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total ID cards */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 flex items-center justify-between shadow-sm relative overflow-hidden group hover:border-blue-300 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Records</span>
            <p className="text-3xl font-black text-slate-800 tracking-tight">{stats.totalIDs}</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:scale-110 transition-transform">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Approval */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 flex items-center justify-between shadow-sm relative overflow-hidden group hover:border-amber-300 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Review</span>
            <p className="text-3xl font-black text-slate-800 tracking-tight">{stats.pending}</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* Active Approved */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 flex items-center justify-between shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Approved Cards</span>
            <p className="text-3xl font-black text-slate-800 tracking-tight">{stats.approved}</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg group-hover:scale-110 transition-transform">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Active Prints Today */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 flex items-center justify-between shadow-sm relative overflow-hidden group hover:border-rose-300 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Printed Today</span>
            <p className="text-3xl font-black text-slate-800 tracking-tight">{stats.printedToday}</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg group-hover:scale-110 transition-transform">
            <Flame className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Middle dashboard ratio grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Verification Approval ratio */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm col-span-1 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Credential Integrity</h3>
          
          <div className="space-y-4 pt-1">
            {/* Approved items */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-slate-600">
                <span>Verification Approved Cards</span>
                <span className="font-bold text-emerald-600">{approvedPercentage}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div 
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${approvedPercentage}%` }}
                ></div>
              </div>
            </div>

            {/* Pending items */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-slate-600">
                <span>In Pending Validation Queue</span>
                <span className="font-bold text-amber-600">{pendingPercentage}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div 
                  className="bg-amber-500 h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${pendingPercentage}%` }}
                ></div>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-lg text-xs leading-relaxed text-slate-500 mt-2">
              <strong>Tip:</strong> Only **Approved** credentials automatically compile active, verifiable secure QR targets. Pending profiles remain restricted from general access scanning.
            </div>
          </div>
        </div>

        {/* Audit Log / Recent Activities Activity Stream */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm col-span-1 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">Recent Security Activity Audit Log</h3>
            
            <div className="space-y-2 mt-4 max-h-[160px] overflow-y-auto pr-1">
              {stats.recentActivity.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No active operations logs found in current audit.
                </div>
              ) : (
                stats.recentActivity.map((log) => (
                  <div 
                    key={log.id} 
                    className={`flex items-start justify-between p-2.5 rounded-lg border text-xs ${getLogBadgeColor(log.type)}`}
                  >
                    <div className="flex items-center gap-2">
                      {getLogIcon(log.type)}
                      <span className="font-medium text-slate-800 line-clamp-1">{log.description}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 opacity-80 whitespace-nowrap ml-4">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-semibold uppercase text-center tracking-wider">
            System Status: Connected • Secure Sandboxed File Engine Active
          </div>
        </div>
      </div>
    </div>
  );
};
