"use client";

import { useEffect, useState } from "react";
import { dashboardService } from "@/services";
import type { Metrics, OverdueItem, CreditUtilization, TrendItem } from "@/services";
import { HiOutlineClipboardList } from "react-icons/hi";
import { TbCoinRupee, TbTruckDelivery, TbPercentage, TbAlertTriangle, TbArrowUpRight, TbArrowDownRight } from "react-icons/tb";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [overdue, setOverdue] = useState<OverdueItem[]>([]);
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [creditUtil, setCreditUtil] = useState<CreditUtilization[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [m, o, t, c] = await Promise.all([
          dashboardService.metrics(),
          dashboardService.overdue(),
          dashboardService.trends(),
          dashboardService.creditUtilization(),
        ]);
        setMetrics(m.data);
        setOverdue(o.data);
        setTrends(t.data);
        setCreditUtil(c.data);
      } catch { /* ignore */ } finally { setLoading(false); }
    }
    load();
  }, []);

  const fmt = (n: number) => "₹" + n.toLocaleString("en-IN");
  const hasData = metrics && metrics.totalDispatched > 0;
  const creditWarn = creditUtil.filter((c) => c.utilization >= 80);

  if (loading) return <LoadingScreen />;
  if (!hasData) return <EmptyScreen />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-0.5 text-sm text-gray-500">Overview of dispatch and recovery</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={TbTruckDelivery} label="Total Dispatched" value={fmt(metrics!.totalDispatched)} change="+12%" trend="up" />
        <StatCard icon={TbCoinRupee} label="Total Recovered" value={fmt(metrics!.totalRecovered)} change={metrics!.recoveryPercentage.toFixed(1) + "%"} trend="up" />
        <StatCard icon={TbAlertTriangle} label="Pending Amount" value={fmt(metrics!.pendingAmount)} change={overdue.length + " overdue"} trend="down" />
        <StatCard icon={TbPercentage} label="Recovery Rate" value={metrics!.recoveryPercentage.toFixed(1) + "%"} change={metrics!.totalDispatched > 0 ? "of dispatched" : "—"} trend="up" />
      </div>

      {/* Credit Limit Warnings */}
      {creditWarn.length > 0 && (
        <div className="rounded-xl border border-amber-200/60 bg-amber-50 px-5 py-4">
          <div className="flex items-center gap-2 text-amber-800 text-sm font-medium mb-2">
            <TbAlertTriangle className="text-base" />
            Credit limit alerts
          </div>
          <div className="space-y-1">
            {creditWarn.slice(0, 3).map((c) => (
              <p key={c.id} className="text-xs text-amber-700">
                <span className="font-medium">{c.name}</span> — {c.utilization}% utilised (₹{c.outstanding.toLocaleString("en-IN")} of ₹{c.creditLimit.toLocaleString("en-IN")})
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Dispatch vs Recovery</h2>
          {trends.length === 0 || trends.every((t) => t.dispatched === 0 && t.recovered === 0) ? (
            <ChartEmpty />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={trends} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)", fontSize: 12 }}
                />
                <Bar dataKey="dispatched" name="Dispatched" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recovered" name="Recovered" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Credit Utilisation</h2>
          {creditUtil.length === 0 ? (
            <ChartEmpty />
          ) : (
            <div className="space-y-3">
              {creditUtil.slice(0, 6).map((c) => (
                <div key={c.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-700 font-medium">{c.name}</span>
                    <span className="text-gray-400">{c.utilization}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-gray-100">
                    <div
                      className={`h-1.5 rounded-full transition-all ${
                        c.utilization >= 90 ? "bg-red-500" : c.utilization >= 70 ? "bg-amber-500" : "bg-blue-500"
                      }`}
                      style={{ width: `${Math.min(c.utilization, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Overdue List */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Overdue Distributors</h2>
          {overdue.length > 0 && (
            <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">{overdue.length} distributors</span>
          )}
        </div>
        {overdue.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <HiOutlineClipboardList className="text-4xl mb-2" />
            <p className="text-sm text-gray-500">No overdue payments</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {overdue.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`inline-block h-1.5 w-1.5 rounded-full ${
                      item.daysOverdue > 60 ? "bg-red-500" : item.daysOverdue > 30 ? "bg-amber-500" : "bg-yellow-400"
                    }`} />
                    <p className={`text-xs ${
                      item.daysOverdue > 60 ? "text-red-600" : item.daysOverdue > 30 ? "text-amber-600" : "text-gray-500"
                    }`}>{item.daysOverdue} days overdue</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-red-600">{fmt(item.amountOverdue)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, change, trend }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; change?: string; trend?: "up" | "down" }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50">
          <Icon className="text-base text-gray-600" />
        </div>
      </div>
      <p className="mt-4 text-xs font-medium text-gray-500">{label}</p>
      <div className="mt-0.5 flex items-baseline gap-2">
        <p className="text-lg font-semibold text-gray-900">{value}</p>
        {change && (
          <span className={`flex items-center gap-0.5 text-xs font-medium ${
            trend === "up" ? "text-green-600" : trend === "down" ? "text-red-500" : "text-gray-400"
          }`}>
            {trend === "up" ? <TbArrowUpRight /> : trend === "down" ? <TbArrowDownRight /> : null}
            {change}
          </span>
        )}
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="flex h-[80vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
    </div>
  );
}

function EmptyScreen() {
  return (
    <div className="flex h-[80vh] flex-col items-center justify-center gap-3 text-gray-400">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-50">
        <HiOutlineClipboardList className="text-3xl text-gray-300" />
      </div>
      <p className="text-sm font-medium text-gray-500">No data yet</p>
      <p className="text-xs text-gray-400">Add distributors and create invoices to get started</p>
    </div>
  );
}

function ChartEmpty() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
      <HiOutlineClipboardList className="text-3xl text-gray-300 mb-2" />
      <p className="text-xs text-gray-400">No data available</p>
    </div>
  );
}
