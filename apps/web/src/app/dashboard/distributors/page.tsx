"use client";

import { useEffect, useState, FormEvent } from "react";
import { distributorService } from "@/services";
import type { Distributor } from "@/services";
import { HiOutlineUserGroup, HiOutlinePlus } from "react-icons/hi";
import { TbPhone, TbMapPin } from "react-icons/tb";

export default function DistributorsPage() {
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [gstin, setGstin] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [creditLimit, setCreditLimit] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("30");

  useEffect(() => {
    distributorService.list().then(({ data }) => setDistributors(data)).catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const { data } = await distributorService.create({
        name, gstin, phone, address,
        creditLimit: creditLimit ? Number(creditLimit) : 0,
        paymentTerms: Number(paymentTerms),
      });
      setDistributors((prev) => [{ ...data, _count: { invoices: 0 } }, ...prev]);
      setName(""); setGstin(""); setPhone(""); setAddress(""); setCreditLimit(""); setPaymentTerms("30");
      setShowForm(false);
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to create distributor");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Distributors</h1>
          <p className="mt-0.5 text-sm text-gray-500">{distributors.length} registered</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-xs"
        >
          <HiOutlinePlus className="text-base" />
          {showForm ? "Cancel" : "Add Distributor"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs space-y-4">
          <p className="text-sm font-medium text-gray-900">New Distributor</p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Distributor name *" required
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors" />
            <input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="GSTIN"
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone"
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors" />
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address"
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors" />
            <input value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} placeholder="Credit limit (₹)" type="number"
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors" />
            <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors bg-white">
              <option value="15">Net 15 days</option>
              <option value="30">Net 30 days</option>
              <option value="45">Net 45 days</option>
              <option value="60">Net 60 days</option>
              <option value="90">Net 90 days</option>
            </select>
          </div>
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">Save Distributor</button>
        </form>
      )}

      {distributors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-50">
            <HiOutlineUserGroup className="text-3xl text-gray-300" />
          </div>
          <p className="mt-3 text-sm font-medium text-gray-500">No distributors yet</p>
          <p className="text-xs text-gray-400 mt-0.5">Add your first distributor to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {distributors.map((d) => (
            <a
              key={d.id}
              href={`/dashboard/distributors/${d.id}`}
              className="group rounded-xl border border-gray-100 bg-white p-5 shadow-xs hover:border-gray-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition-colors">
                  <HiOutlineUserGroup className="text-lg" />
                </div>
                {d.creditLimit > 0 && (
                  <span className="rounded-full bg-gray-50 px-2.5 py-0.5 text-[11px] font-medium text-gray-500">₹{d.creditLimit.toLocaleString("en-IN")}</span>
                )}
              </div>
              <p className="mt-3 text-sm font-semibold text-gray-900">{d.name}</p>
              <div className="mt-2 space-y-1">
                {d.phone && (
                  <p className="flex items-center gap-1.5 text-xs text-gray-500">
                    <TbPhone className="text-gray-400" /> {d.phone}
                  </p>
                )}
                {d.address && (
                  <p className="flex items-center gap-1.5 text-xs text-gray-500">
                    <TbMapPin className="text-gray-400" /> {d.address}
                  </p>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-gray-50 pt-3">
                <span className="text-xs text-gray-400">{d._count.invoices} invoices</span>
                {d.gstin && <span className="text-xs text-gray-300">·</span>}
                {d.gstin && <span className="text-xs text-gray-400">{d.gstin}</span>}
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
