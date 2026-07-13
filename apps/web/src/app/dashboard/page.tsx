"use client";

import { useEffect, useState } from "react";
import { dashboardService } from "@/services";
import type { Metrics, OverdueItem } from "@/services";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [overdue, setOverdue] = useState<OverdueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [metricsRes, overdueRes] = await Promise.all([
          dashboardService.metrics(),
          dashboardService.overdue(),
        ]);
        setMetrics(metricsRes.data);
        setOverdue(overdueRes.data);
      } catch (err) {
        console.error("Failed to load dashboard", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-base text-gray-500">Loading...</div>;
  }

  const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <h1 className="mb-5 text-lg font-semibold text-gray-900">Dashboard</h1>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="Total Dispatched" value={formatINR(metrics?.totalDispatched || 0)} color="blue" />
        <MetricCard label="Total Recovered" value={formatINR(metrics?.totalRecovered || 0)} color="green" />
        <MetricCard label="Pending Amount" value={formatINR(metrics?.pendingAmount || 0)} color="red" />
        <MetricCard label="Recovery %" value={(metrics?.recoveryPercentage || 0).toFixed(1) + "%"} color="amber" />
      </div>

      <div className="mt-6">
        <h2 className="mb-2 text-sm font-semibold text-gray-700 uppercase tracking-wide">Overdue Distributors</h2>
        {overdue.length === 0 ? (
          <p className="text-sm text-gray-500">No overdue distributors. All caught up!</p>
        ) : (
          <div className="space-y-1.5">
            {overdue.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-md border bg-white px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.daysOverdue} days overdue</p>
                </div>
                <span className="text-sm font-semibold text-red-600">{formatINR(item.amountOverdue)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  const colorMap: Record<string, string> = {
    blue: "border-l-blue-500",
    green: "border-l-green-500",
    red: "border-l-red-500",
    amber: "border-l-amber-500",
  };

  return (
    <div className={`rounded-md border bg-white px-4 py-3 border-l-4 ${colorMap[color] || "border-l-gray-500"}`}>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-0.5 text-base font-semibold text-gray-900">{value}</p>
    </div>
  );
}
