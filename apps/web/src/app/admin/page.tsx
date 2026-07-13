"use client";

import { useEffect, useState } from "react";
import { adminService } from "@/services";
import type { Factory } from "@/services";

export default function AdminDashboard() {
  const [factories, setFactories] = useState<Factory[]>([]);

  useEffect(() => {
    adminService.listFactories().then(({ data }) => setFactories(data)).catch(() => {});
  }, []);

  const total = factories.reduce((s, f) => s + f._count.invoices, 0);
  const totalDists = factories.reduce((s, f) => s + f._count.distributors, 0);

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="rounded-md border bg-white px-4 py-3 border-l-4 border-l-blue-500">
          <p className="text-xs text-gray-500">Total Factories</p>
          <p className="mt-0.5 text-base font-semibold text-gray-900">{factories.length}</p>
        </div>
        <div className="rounded-md border bg-white px-4 py-3 border-l-4 border-l-green-500">
          <p className="text-xs text-gray-500">Total Distributors</p>
          <p className="mt-0.5 text-base font-semibold text-gray-900">{totalDists}</p>
        </div>
        <div className="rounded-md border bg-white px-4 py-3 border-l-4 border-l-amber-500">
          <p className="text-xs text-gray-500">Total Invoices</p>
          <p className="mt-0.5 text-base font-semibold text-gray-900">{total}</p>
        </div>
      </div>

      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Registered Factories</h2>
      <div className="space-y-1.5">
        {factories.map((f) => (
          <div key={f.id} className="flex items-center justify-between rounded-md border bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">{f.name}</p>
              <p className="text-xs text-gray-500">{f._count.users} users · {f._count.distributors} distributors · {f._count.invoices} invoices</p>
            </div>
          </div>
        ))}
        {factories.length === 0 && <p className="text-sm text-gray-500">No factories registered yet.</p>}
      </div>
    </div>
  );
}
