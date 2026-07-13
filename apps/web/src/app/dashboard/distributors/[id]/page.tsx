"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams } from "next/navigation";
import { distributorService, invoiceService, paymentService } from "@/services";
import type { DistributorDetail, Invoice, Payment } from "@/services";

export default function DistributorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [distributor, setDistributor] = useState<DistributorDetail | null>(null);

  // Dispatch form
  const [showDispatch, setShowDispatch] = useState(false);
  const [invNumber, setInvNumber] = useState("");
  const [invDate, setInvDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [totalAmount, setTotalAmount] = useState("");

  // Recovery form
  const [showRecovery, setShowRecovery] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState("");
  const [payMode, setPayMode] = useState("CASH");
  const [payRef, setPayRef] = useState("");
  const [payInvoiceId, setPayInvoiceId] = useState("");

  function load() {
    distributorService.get(id).then(({ data }) => setDistributor(data)).catch(() => {});
  }

  useEffect(load, [id]);

  async function handleDispatch(e: FormEvent) {
    e.preventDefault();
    try {
      await invoiceService.create({
        invoiceNumber: invNumber, invoiceDate: invDate, dueDate,
        totalAmount: Number(totalAmount), distributorId: id,
      });
      setInvNumber(""); setInvDate(""); setDueDate(""); setTotalAmount("");
      setShowDispatch(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to add dispatch");
    }
  }

  async function handleRecovery(e: FormEvent) {
    e.preventDefault();
    try {
      await paymentService.create({
        amount: Number(payAmount), paymentDate: payDate, paymentMode: payMode,
        reference: payRef || undefined, distributorId: id,
        invoiceId: payInvoiceId || undefined,
      });
      setPayAmount(""); setPayDate(""); setPayMode("CASH"); setPayRef(""); setPayInvoiceId("");
      setShowRecovery(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to add recovery");
    }
  }

  if (!distributor) return <p className="text-sm text-gray-500">Loading...</p>;

  const totalDispatched = distributor.invoices.reduce((s: number, i: Invoice) => s + i.totalAmount, 0);
  const totalRecovered = distributor.payments.reduce((s: number, p: Payment) => s + p.amount, 0);

  return (
    <div>
      <a href="/dashboard/distributors" className="text-xs text-blue-600 hover:underline">&larr; Back to Distributors</a>

      <div className="mt-3 mb-5">
        <h2 className="text-lg font-semibold text-gray-900">{distributor.name}</h2>
        <p className="text-xs text-gray-500">{distributor.gstin || "—"} · {distributor.phone || "—"} · {distributor.address || "—"}</p>
        {distributor.creditLimit > 0 && <p className="text-xs text-gray-500">Credit limit: ₹{distributor.creditLimit.toLocaleString("en-IN")} · Net {distributor.paymentTerms} days</p>}
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-md border bg-white px-4 py-3 border-l-4 border-l-blue-500">
          <p className="text-xs text-gray-500">Total Dispatched</p>
          <p className="mt-0.5 text-base font-semibold text-gray-900">₹{totalDispatched.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-md border bg-white px-4 py-3 border-l-4 border-l-green-500">
          <p className="text-xs text-gray-500">Recovered</p>
          <p className="mt-0.5 text-base font-semibold text-gray-900">₹{totalRecovered.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-md border bg-white px-4 py-3 border-l-4 border-l-red-500">
          <p className="text-xs text-gray-500">Pending</p>
          <p className="mt-0.5 text-base font-semibold text-gray-900">₹{(totalDispatched - totalRecovered).toLocaleString("en-IN")}</p>
        </div>
      </div>

      {/* Dispatch */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Dispatch (Invoices)</h3>
          <button onClick={() => setShowDispatch(!showDispatch)} className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700">{showDispatch ? "Cancel" : "+ Add Dispatch"}</button>
        </div>

        {showDispatch && (
          <form onSubmit={handleDispatch} className="rounded-md border bg-white p-4 mb-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={invNumber} onChange={(e) => setInvNumber(e.target.value)} placeholder="Invoice number *" required
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <input value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="Amount (₹) *" type="number" required
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <input value={invDate} onChange={(e) => setInvDate(e.target.value)} type="date" required
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <input value={dueDate} onChange={(e) => setDueDate(e.target.value)} type="date" required
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <button type="submit" className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">Add Dispatch</button>
          </form>
        )}

        <div className="space-y-1">
          {distributor.invoices.map((inv: Invoice) => (
            <div key={inv.id} className="flex items-center justify-between rounded-md border bg-white px-4 py-2.5">
              <div>
                <p className="text-sm font-medium text-gray-900">{inv.invoiceNumber}</p>
                <p className="text-xs text-gray-500">{new Date(inv.invoiceDate).toLocaleDateString()} · Due {new Date(inv.dueDate).toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">₹{inv.totalAmount.toLocaleString("en-IN")}</p>
                <span className={`text-xs ${inv.status === "PAID" ? "text-green-600" : inv.status === "OVERDUE" ? "text-red-600" : "text-amber-600"}`}>{inv.status}</span>
              </div>
            </div>
          ))}
          {distributor.invoices.length === 0 && <p className="text-sm text-gray-500">No dispatch entries yet.</p>}
        </div>
      </div>

      {/* Recovery */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Recovery (Payments)</h3>
          <button onClick={() => setShowRecovery(!showRecovery)} className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700">{showRecovery ? "Cancel" : "+ Add Recovery"}</button>
        </div>

        {showRecovery && (
          <form onSubmit={handleRecovery} className="rounded-md border bg-white p-4 mb-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={payAmount} onChange={(e) => setPayAmount(e.target.value)} placeholder="Amount (₹) *" type="number" required
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <input value={payDate} onChange={(e) => setPayDate(e.target.value)} type="date" required
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <select value={payMode} onChange={(e) => setPayMode(e.target.value)}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CHEQUE">Cheque</option>
                <option value="RTGS">RTGS</option>
                <option value="NEFT">NEFT</option>
              </select>
              <input value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Reference / UTR no."
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <select value={payInvoiceId} onChange={(e) => setPayInvoiceId(e.target.value)}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
                <option value="">Against all invoices (general)</option>
                {distributor.invoices.map((inv: Invoice) => (
                  <option key={inv.id} value={inv.id}>{inv.invoiceNumber} — ₹{inv.totalAmount.toLocaleString("en-IN")}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700">Add Recovery</button>
          </form>
        )}

        <div className="space-y-1">
          {distributor.payments.map((p: Payment) => (
            <div key={p.id} className="flex items-center justify-between rounded-md border bg-white px-4 py-2.5">
              <div>
                <p className="text-sm font-medium text-gray-900">₹{p.amount.toLocaleString("en-IN")}</p>
                <p className="text-xs text-gray-500">{new Date(p.paymentDate).toLocaleDateString()} · {p.paymentMode}{p.reference ? ` · ${p.reference}` : ""}</p>
              </div>
            </div>
          ))}
          {distributor.payments.length === 0 && <p className="text-sm text-gray-500">No recovery entries yet.</p>}
        </div>
      </div>
    </div>
  );
}
