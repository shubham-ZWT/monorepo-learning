import { Router, Response } from "express";
import { prisma } from "@repo/database";
import { authenticate, authorize, requireFactory, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireFactory);

router.get("/", async (req: AuthRequest, res: Response) => {
  const { status, distributorId, page = "1", limit = "20" } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = { factoryId: req.user!.factoryId as string };
  if (status) where.status = status;
  if (distributorId) where.distributorId = distributorId;

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      include: { distributor: true, payments: true },
      orderBy: { createdAt: "desc" },
      skip,
      take: Number(limit),
    }),
    prisma.invoice.count({ where }),
  ]);

  res.json({ invoices, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
});

router.post("/", authorize("ADMIN"), async (req: AuthRequest, res: Response) => {
  const { invoiceNumber, invoiceDate, dueDate, totalAmount, taxAmount, gstAmount, distributorId, imageUrl } = req.body;

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber, invoiceDate: new Date(invoiceDate), dueDate: new Date(dueDate),
      totalAmount, taxAmount, gstAmount, distributorId, imageUrl, factoryId: req.user!.factoryId as string,
    },
  });

  res.status(201).json(invoice);
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  const invoice = await prisma.invoice.findFirst({
    where: { id: req.params.id, factoryId: req.user!.factoryId as string },
    include: { distributor: true, payments: true },
  });
  if (!invoice) { res.status(404).json({ error: "Not found" }); return; }
  res.json(invoice);
});

export { router as invoiceRouter };
