"use client";

import { useEffect, useState, FormEvent } from "react";
import { adminService } from "@/services";
import type { Factory } from "@/services";

export default function FactoriesPage() {
  const [factories, setFactories] = useState<Factory[]>([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [gstin, setGstin] = useState("");

  useEffect(() => {
    adminService.listFactories().then(({ data }) => setFactories(data)).catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const { data } = await adminService.createFactory({ name, address, gstin });
      setFactories((prev) => [{ ...data, _count: { users: 0, distributors: 0, invoices: 0 } }, ...prev]);
      setName(""); setAddress(""); setGstin("");
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to create factory");
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="rounded-md border bg-white p-4 mb-4 space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">Register New Factory</h2>
        <div className="grid grid-cols-3 gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Factory name" required
            className="rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address (optional)"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="GSTIN (optional)"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
        <button type="submit" className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">Add Factory</button>
      </form>

      <div className="space-y-1.5">
        {factories.map((f) => (
          <div key={f.id} className="flex items-center justify-between rounded-md border bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">{f.name}</p>
              <p className="text-xs text-gray-500">{f.address || "—"} · {f.gstin || "No GST"}</p>
              <p className="text-xs text-gray-500">{f._count.users} users · {f._count.distributors} distributors · {f._count.invoices} invoices</p>
            </div>
          </div>
        ))}
        {factories.length === 0 && <p className="text-sm text-gray-500">No factories registered yet.</p>}
      </div>
    </div>
  );
}
