"use client";

import { useEffect, useState, FormEvent } from "react";
import { distributorService } from "@/services";
import type { Distributor } from "@/services";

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
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Distributors</h2>
        <button onClick={() => setShowForm(!showForm)} className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
          {showForm ? "Cancel" : "+ Add Distributor"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-md border bg-white p-4 mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Distributor name *" required
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="GSTIN"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <input value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} placeholder="Credit limit (₹)" type="number"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
              <option value="15">Net 15 days</option>
              <option value="30">Net 30 days</option>
              <option value="45">Net 45 days</option>
              <option value="60">Net 60 days</option>
              <option value="90">Net 90 days</option>
            </select>
          </div>
          <button type="submit" className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">Save Distributor</button>
        </form>
      )}

      <div className="space-y-1.5">
        {distributors.map((d) => (
          <a key={d.id} href={`/dashboard/distributors/${d.id}`}
            className="flex items-center justify-between rounded-md border bg-white px-4 py-3 hover:border-blue-300 transition-colors">
            <div>
              <p className="text-sm font-medium text-gray-900">{d.name}</p>
              <p className="text-xs text-gray-500">{d.gstin || "—"} · {d.phone || "—"}</p>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p>{d._count.invoices} invoices</p>
              {d.creditLimit > 0 && <p>Limit: ₹{d.creditLimit.toLocaleString("en-IN")}</p>}
            </div>
          </a>
        ))}
        {distributors.length === 0 && <p className="text-sm text-gray-500">No distributors yet. Add one above.</p>}
      </div>
    </div>
  );
}
