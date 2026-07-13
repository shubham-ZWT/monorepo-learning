"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams } from "next/navigation";
import { distributorService, invoiceService, paymentService, expenseService } from "@/services";
import type { DistributorDetail, Invoice, Payment, Expense } from "@/services";
import { HiOutlineUserGroup, HiOutlineArrowLeft, HiOutlineClipboardList } from "react-icons/hi";
import { TbCoinRupee, TbTruckDelivery, TbAlertTriangle, TbPlus, TbReceipt } from "react-icons/tb";

export default function DistributorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [distributor, setDistributor] = useState<DistributorDetail | null>(null);
  const [showDispatch, setShowDispatch] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const [invNumber, setInvNumber] = useState("");
  const [invDate, setInvDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState("");
  const [payMode, setPayMode] = useState("CASH");
  const [payRef, setPayRef] = useState("");
  const [payInvoiceId, setPayInvoiceId] = useState("");

  const [showExpense, setShowExpense] = useState(false);
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expDate, setExpDate] = useState("");
  const [expCategory, setExpCategory] = useState("OTHER");
  const [expNotes, setExpNotes] = useState("");

  function load() { distributorService.get(id).then(({ data }) => setDistributor(data)).catch(() => {}); }
  useEffect(load, [id]);

  async function handleDispatch(e: FormEvent) {
    e.preventDefault();
    try {
      await invoiceService.create({ invoiceNumber: invNumber, invoiceDate: invDate, dueDate, totalAmount: Number(totalAmount), distributorId: id });
      setInvNumber(""); setInvDate(""); setDueDate(""); setTotalAmount(""); setShowDispatch(false); load();
    } catch (err: any) { alert(err.response?.data?.error || "Failed to add dispatch"); }
  }

  async function handleRecovery(e: FormEvent) {
    e.preventDefault();
    try {
      await paymentService.create({ amount: Number(payAmount), paymentDate: payDate, paymentMode: payMode, reference: payRef || undefined, distributorId: id, invoiceId: payInvoiceId || undefined });
      setPayAmount(""); setPayDate(""); setPayMode("CASH"); setPayRef(""); setPayInvoiceId(""); setShowRecovery(false); load();
    } catch (err: any) { alert(err.response?.data?.error || "Failed to add recovery"); }
  }

  async function handleExpense(e: FormEvent) {
    e.preventDefault();
    try {
      await expenseService.create({ description: expDesc, amount: Number(expAmount), expenseDate: expDate, category: expCategory, notes: expNotes || undefined, distributorId: id });
      setExpDesc(""); setExpAmount(""); setExpDate(""); setExpCategory("OTHER"); setExpNotes(""); setShowExpense(false); load();
    } catch (err: any) { alert(err.response?.data?.error || "Failed to add expense"); }
  }

  async function handlePayExpense(expenseId: string) {
    try {
      await expenseService.markPaid(expenseId);
      load();
    } catch (err: any) { alert(err.response?.data?.error || "Failed to mark as paid"); }
  }

  if (!distributor) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
      </div>
    );
  }

  const totalDispatched = distributor.invoices.reduce((s: number, i: Invoice) => s + i.totalAmount, 0);
  const totalRecovered = distributor.payments.reduce((s: number, p: Payment) => s + p.amount, 0);
  const pending = totalDispatched - totalRecovered;
  const totalExpenses = distributor.expenses.reduce((s: number, e: Expense) => s + e.amount, 0);
  const totalExpensesPaid = distributor.expenses.filter((e: Expense) => e.status === "PAID").reduce((s: number, e: Expense) => s + e.amount, 0);
  const pendingExpenses = totalExpenses - totalExpensesPaid;
  const fmt = (n: number) => "₹" + n.toLocaleString("en-IN");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <a href="/dashboard/distributors" className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors mb-2">
          <HiOutlineArrowLeft /> Back to Distributors
        </a>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <HiOutlineUserGroup className="text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{distributor.name}</h1>
              <p className="text-sm text-gray-500">{distributor.gstin || "No GST"} · {distributor.phone || "No phone"} · {distributor.address || "No address"}</p>
              {distributor.creditLimit > 0 && (
                <p className="text-xs text-gray-400 mt-0.5">Credit limit: {fmt(distributor.creditLimit)} · Net {distributor.paymentTerms} days</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
              <TbTruckDelivery className="text-sm text-blue-600" />
            </div>
            <p className="text-xs font-medium text-gray-500">Dispatched</p>
          </div>
          <p className="mt-3 text-lg font-semibold text-gray-900">{fmt(totalDispatched)}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50">
              <TbCoinRupee className="text-sm text-green-600" />
            </div>
            <p className="text-xs font-medium text-gray-500">Recovered</p>
          </div>
          <p className="mt-3 text-lg font-semibold text-gray-900">{fmt(totalRecovered)}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${pendingExpenses > 0 ? "bg-purple-50" : "bg-green-50"}`}>
              <TbReceipt className={`text-sm ${pendingExpenses > 0 ? "text-purple-600" : "text-green-600"}`} />
            </div>
            <p className="text-xs font-medium text-gray-500">Expenses</p>
          </div>
          <p className="mt-3 text-lg font-semibold text-gray-900">{fmt(totalExpenses)}</p>
          {pendingExpenses > 0 && <p className="text-xs text-purple-600 mt-0.5">{fmt(pendingExpenses)} pending</p>}
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${pending > 0 ? "bg-red-50" : "bg-green-50"}`}>
              <TbAlertTriangle className={`text-sm ${pending > 0 ? "text-red-600" : "text-green-600"}`} />
            </div>
            <p className="text-xs font-medium text-gray-500">Pending Recovery</p>
          </div>
          <p className={`mt-3 text-lg font-semibold ${pending > 0 ? "text-red-600" : "text-green-600"}`}>{fmt(pending)}</p>
        </div>
      </div>

      {/* Dispatch Section */}
      <SectionCard
        title="Dispatch"
        subtitle={distributor.invoices.length + " invoices"}
        icon={TbTruckDelivery}
        action={showDispatch ? "Cancel" : "Add Dispatch"}
        actionIcon={TbPlus}
        onAction={() => setShowDispatch(!showDispatch)}
        color="blue"
      >
        {showDispatch && (
          <form onSubmit={handleDispatch} className="mb-4 rounded-lg border border-gray-100 bg-gray-50 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <input value={invNumber} onChange={(e) => setInvNumber(e.target.value)} placeholder="Invoice no. *" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white" />
              <input value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="Amount (₹) *" type="number" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white" />
              <input value={invDate} onChange={(e) => setInvDate(e.target.value)} type="date" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white" />
              <input value={dueDate} onChange={(e) => setDueDate(e.target.value)} type="date" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white" />
            </div>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">Add Dispatch</button>
          </form>
        )}
        {distributor.invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400">
            <HiOutlineClipboardList className="text-3xl text-gray-300 mb-2" />
            <p className="text-xs text-gray-400">No dispatch entries</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {distributor.invoices.map((inv: Invoice) => {
              const paid = inv.payments.reduce((s: number, p: Payment) => s + p.amount, 0);
              return (
                <div key={inv.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      inv.status === "PAID" ? "bg-green-50" : inv.status === "OVERDUE" ? "bg-red-50" : "bg-amber-50"
                    }`}>
                      <TbTruckDelivery className={`text-xs ${
                        inv.status === "PAID" ? "text-green-600" : inv.status === "OVERDUE" ? "text-red-600" : "text-amber-600"
                      }`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{inv.invoiceNumber}</p>
                      <p className="text-xs text-gray-500">{new Date(inv.invoiceDate).toLocaleDateString()} · Due {new Date(inv.dueDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{fmt(inv.totalAmount)}</p>
                    <span className={`text-xs font-medium ${
                      inv.status === "PAID" ? "text-green-600" : inv.status === "OVERDUE" ? "text-red-600" : "text-amber-600"
                    }`}>{inv.status === "PAID" ? "Paid" : inv.status === "PARTIALLY_PAID" ? `Partial (${fmt(paid)})` : inv.status === "OVERDUE" ? "Overdue" : "Pending"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Recovery Section */}
      <SectionCard
        title="Recovery"
        subtitle={distributor.payments.length + " payments"}
        icon={TbCoinRupee}
        action={showRecovery ? "Cancel" : "Add Recovery"}
        actionIcon={TbPlus}
        onAction={() => setShowRecovery(!showRecovery)}
        color="green"
      >
        {showRecovery && (
          <form onSubmit={handleRecovery} className="mb-4 rounded-lg border border-gray-100 bg-gray-50 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <input value={payAmount} onChange={(e) => setPayAmount(e.target.value)} placeholder="Amount (₹) *" type="number" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm placeholder-gray-400 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 bg-white" />
              <input value={payDate} onChange={(e) => setPayDate(e.target.value)} type="date" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 bg-white" />
              <select value={payMode} onChange={(e) => setPayMode(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 bg-white">
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CHEQUE">Cheque</option>
                <option value="RTGS">RTGS</option>
                <option value="NEFT">NEFT</option>
              </select>
              <input value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Reference / UTR"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm placeholder-gray-400 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 bg-white" />
              <select value={payInvoiceId} onChange={(e) => setPayInvoiceId(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500 bg-white col-span-2">
                <option value="">Against all invoices (general)</option>
                {distributor.invoices.map((inv: Invoice) => (
                  <option key={inv.id} value={inv.id}>{inv.invoiceNumber} — ₹{inv.totalAmount.toLocaleString("en-IN")}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors">Add Recovery</button>
          </form>
        )}
        {distributor.payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400">
            <HiOutlineClipboardList className="text-3xl text-gray-300 mb-2" />
            <p className="text-xs text-gray-400">No recovery entries</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {distributor.payments.map((p: Payment) => (
              <div key={p.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50">
                    <TbCoinRupee className="text-xs text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{fmt(p.amount)}</p>
                    <p className="text-xs text-gray-500">{new Date(p.paymentDate).toLocaleDateString()} · {p.paymentMode}{p.reference ? ` · ${p.reference}` : ""}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Expense Section */}
      <SectionCard
        title="Expenses"
        subtitle={distributor.expenses.length + " entries"}
        icon={TbReceipt}
        action={showExpense ? "Cancel" : "Add Expense"}
        actionIcon={TbPlus}
        onAction={() => setShowExpense(!showExpense)}
        color="amber"
      >
        {showExpense && (
          <form onSubmit={handleExpense} className="mb-4 rounded-lg border border-gray-100 bg-gray-50 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <input value={expDesc} onChange={(e) => setExpDesc(e.target.value)} placeholder="Description *" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm placeholder-gray-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white" />
              <input value={expAmount} onChange={(e) => setExpAmount(e.target.value)} placeholder="Amount (₹) *" type="number" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm placeholder-gray-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white" />
              <input value={expDate} onChange={(e) => setExpDate(e.target.value)} type="date" required
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white" />
              <select value={expCategory} onChange={(e) => setExpCategory(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white">
                <option value="TRANSPORT">Transport</option>
                <option value="LOADING">Loading/Unloading</option>
                <option value="STORAGE">Storage</option>
                <option value="MISC">Miscellaneous</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <input value={expNotes} onChange={(e) => setExpNotes(e.target.value)} placeholder="Notes (optional)"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm placeholder-gray-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white" />
            <button type="submit" className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors">Add Expense</button>
          </form>
        )}
        {distributor.expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400">
            <HiOutlineClipboardList className="text-3xl text-gray-300 mb-2" />
            <p className="text-xs text-gray-400">No expense entries</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {distributor.expenses.map((e: Expense) => (
              <div key={e.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                    e.status === "PAID" ? "bg-green-50" : "bg-purple-50"
                  }`}>
                    <TbReceipt className={`text-xs ${e.status === "PAID" ? "text-green-600" : "text-purple-600"}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{e.description}</p>
                    <p className="text-xs text-gray-500">{new Date(e.expenseDate).toLocaleDateString()} · {e.category}{e.notes ? ` · ${e.notes}` : ""}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{fmt(e.amount)}</p>
                    <span className={`text-xs font-medium ${e.status === "PAID" ? "text-green-600" : "text-amber-600"}`}>
                      {e.status === "PAID" ? "Paid" : "Pending"}
                    </span>
                  </div>
                  {e.status === "PENDING" && (
                    <button onClick={() => handlePayExpense(e.id)}
                      className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-medium text-green-600 hover:bg-green-100 transition-colors whitespace-nowrap">
                      Mark Paid
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function SectionCard({ title, subtitle, icon: Icon, action, actionIcon: ActionIcon, onAction, color, children }: {
  title: string; subtitle: string; icon: React.ComponentType<{ className?: string }>; action: string; actionIcon: React.ComponentType<{ className?: string }>; onAction: () => void; color: string; children: React.ReactNode;
}) {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 hover:bg-blue-100",
    green: "bg-green-50 text-green-600 hover:bg-green-100",
    amber: "bg-amber-50 text-amber-600 hover:bg-amber-100",
  };
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${color === "blue" ? "bg-blue-50" : "bg-green-50"}`}>
            <Icon className={`text-sm ${color === "blue" ? "text-blue-600" : "text-green-600"}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{title}</p>
            <p className="text-xs text-gray-500">{subtitle}</p>
          </div>
        </div>
        <button onClick={onAction} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${colorMap[color] || colorMap.blue}`}>
          <ActionIcon className="text-xs" />
          {action}
        </button>
      </div>
      {children}
    </div>
  );
}
