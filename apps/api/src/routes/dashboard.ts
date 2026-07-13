import { Router, Response } from "express";
import { prisma } from "@repo/database";
import { authenticate, requireFactory, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireFactory);

router.get("/metrics", async (req: AuthRequest, res: Response) => {
  const factoryId = req.user!.factoryId as string;

  const [invoices, payments, expenses] = await Promise.all([
    prisma.invoice.findMany({ where: { factoryId } }),
    prisma.payment.findMany({ where: { factoryId } }),
    prisma.expense.findMany({ where: { factoryId } }),
  ]);

  const totalDispatched = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalRecovered = payments.reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = totalDispatched - totalRecovered;
  const recoveryPercentage = totalDispatched > 0 ? (totalRecovered / totalDispatched) * 100 : 0;
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalExpensesPaid = expenses.filter((e) => e.status === "PAID").reduce((sum, e) => sum + e.amount, 0);

  res.json({ totalDispatched, totalRecovered, pendingAmount, recoveryPercentage, totalExpenses, totalExpensesPaid });
});

router.get("/overdue", async (req: AuthRequest, res: Response) => {
  const factoryId = req.user!.factoryId as string;
  const now = new Date();

  const overdueInvoices = await prisma.invoice.findMany({
    where: { factoryId, dueDate: { lt: now }, status: { in: ["PENDING", "PARTIALLY_PAID"] } },
    include: { distributor: true, payments: true },
  });

  const distributorMap = new Map<string, { id: string; name: string; amountOverdue: number; daysOverdue: number }>();

  for (const inv of overdueInvoices) {
    const totalPaid = inv.payments.reduce((s, p) => s + p.amount, 0);
    const due = inv.totalAmount - totalPaid;
    if (due <= 0) continue;

    const existing = distributorMap.get(inv.distributorId);
    const days = Math.floor((now.getTime() - inv.dueDate.getTime()) / (1000 * 60 * 60 * 24));

    if (existing) {
      existing.amountOverdue += due;
      existing.daysOverdue = Math.max(existing.daysOverdue, days);
    } else {
      distributorMap.set(inv.distributorId, { id: inv.distributorId, name: inv.distributor.name, amountOverdue: due, daysOverdue: days });
    }
  }

  res.json(Array.from(distributorMap.values()).sort((a, b) => b.daysOverdue - a.daysOverdue));
});

router.get("/trends", async (req: AuthRequest, res: Response) => {
  const factoryId = req.user!.factoryId as string;
  const months = 6;

  const trends = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0);

    const [monthInvoices, monthPayments] = await Promise.all([
      prisma.invoice.findMany({ where: { factoryId, createdAt: { gte: start, lte: end } } }),
      prisma.payment.findMany({ where: { factoryId, createdAt: { gte: start, lte: end } } }),
    ]);

    trends.push({
      month: `${year}-${String(month).padStart(2, "0")}`,
      dispatched: monthInvoices.reduce((s, inv) => s + inv.totalAmount, 0),
      recovered: monthPayments.reduce((s, p) => s + p.amount, 0),
    });
  }

  res.json(trends);
});

router.get("/recent-activity", async (req: AuthRequest, res: Response) => {
  const factoryId = req.user!.factoryId as string;

  const [recentInvoices, recentPayments] = await Promise.all([
    prisma.invoice.findMany({ where: { factoryId }, include: { distributor: true }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.payment.findMany({ where: { factoryId }, include: { distributor: true }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);

  const activity = [
    ...recentInvoices.map((inv) => ({ type: "invoice" as const, label: `INV-${inv.invoiceNumber}`, amount: inv.totalAmount, distributor: inv.distributor.name, date: inv.createdAt })),
    ...recentPayments.map((p) => ({ type: "payment" as const, label: "Payment", amount: p.amount, distributor: p.distributor.name, date: p.createdAt })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 10);

  res.json(activity);
});

router.get("/credit-utilization", async (req: AuthRequest, res: Response) => {
  const factoryId = req.user!.factoryId as string;

  const distributors = await prisma.distributor.findMany({
    where: { factoryId, creditLimit: { gt: 0 } },
    include: { invoices: { include: { payments: true } } },
  });

  const data = distributors.map((d) => {
    const totalOutstanding = d.invoices.reduce((sum, inv) => {
      const paid = inv.payments.reduce((s, p) => s + p.amount, 0);
      return sum + Math.max(0, inv.totalAmount - paid);
    }, 0);
    const utilization = d.creditLimit > 0 ? (totalOutstanding / d.creditLimit) * 100 : 0;
    return { id: d.id, name: d.name, creditLimit: d.creditLimit, outstanding: totalOutstanding, utilization: Math.round(utilization) };
  });

  res.json(data.sort((a, b) => b.utilization - a.utilization));
});

export { router as dashboardRouter };
