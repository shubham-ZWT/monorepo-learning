import { Router, Response } from "express";
import { prisma } from "@repo/database";
import { authenticate, authorize, requireFactory, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireFactory);

router.get("/", async (req: AuthRequest, res: Response) => {
  const { distributorId } = req.query;
  const where: any = { factoryId: req.user!.factoryId as string };
  if (distributorId) where.distributorId = distributorId;

  const payments = await prisma.payment.findMany({
    where,
    include: { distributor: true, invoice: true },
    orderBy: { createdAt: "desc" },
  });

  res.json(payments);
});

router.post("/", authorize("ADMIN"), async (req: AuthRequest, res: Response) => {
  const { amount, paymentDate, paymentMode, reference, distributorId, invoiceId } = req.body;

  const payment = await prisma.payment.create({
    data: {
      amount, paymentDate: new Date(paymentDate), paymentMode, reference,
      distributorId, invoiceId, factoryId: req.user!.factoryId as string,
    },
  });

  if (invoiceId) {
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId }, include: { payments: true } });
    if (invoice) {
      const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0) + amount;
      const status = totalPaid >= invoice.totalAmount ? "PAID" : "PARTIALLY_PAID";
      await prisma.invoice.update({ where: { id: invoiceId }, data: { status } });
    }
  }

  res.status(201).json(payment);
});

export { router as paymentRouter };
