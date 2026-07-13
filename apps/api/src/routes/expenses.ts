import { Router, Response } from "express";
import { prisma } from "@repo/database";
import { authenticate, authorize, requireFactory, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireFactory);

router.get("/", async (req: AuthRequest, res: Response) => {
  const { distributorId } = req.query;
  const where: any = { factoryId: req.user!.factoryId as string };
  if (distributorId) where.distributorId = distributorId;

  const expenses = await prisma.expense.findMany({
    where,
    include: { distributor: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(expenses);
});

router.post("/", authorize("ADMIN"), async (req: AuthRequest, res: Response) => {
  const { description, amount, expenseDate, category, notes, distributorId } = req.body;

  const expense = await prisma.expense.create({
    data: {
      description, amount, expenseDate: new Date(expenseDate),
      category: category || "OTHER", notes,
      distributorId, factoryId: req.user!.factoryId as string,
    },
  });

  res.status(201).json(expense);
});

router.put("/:id/pay", authorize("ADMIN"), async (req: AuthRequest, res: Response) => {
  const { paidDate } = req.body;

  const expense = await prisma.expense.updateMany({
    where: { id: req.params.id, factoryId: req.user!.factoryId as string },
    data: { status: "PAID", paidDate: paidDate ? new Date(paidDate) : new Date() },
  });

  res.json(expense);
});

export { router as expenseRouter };
