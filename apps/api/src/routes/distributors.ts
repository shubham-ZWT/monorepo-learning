import { Router, Response } from "express";
import { prisma } from "@repo/database";
import { authenticate, authorize, requireFactory, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireFactory);

router.get("/", async (req: AuthRequest, res: Response) => {
  const distributors = await prisma.distributor.findMany({
    where: { factoryId: req.user!.factoryId as string },
    include: { _count: { select: { invoices: true } } },
    orderBy: { name: "asc" },
  });
  res.json(distributors);
});

router.post("/", authorize("ADMIN"), async (req: AuthRequest, res: Response) => {
  const { name, gstin, phone, address, creditLimit, paymentTerms } = req.body;
  const distributor = await prisma.distributor.create({
    data: { name, gstin, phone, address, creditLimit, paymentTerms, factoryId: req.user!.factoryId as string },
  });
  res.status(201).json(distributor);
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  const distributor = await prisma.distributor.findFirst({
    where: { id: req.params.id, factoryId: req.user!.factoryId as string },
    include: { invoices: { orderBy: { createdAt: "desc" } }, payments: { orderBy: { createdAt: "desc" } }, expenses: { orderBy: { createdAt: "desc" } } },
  });
  if (!distributor) { res.status(404).json({ error: "Not found" }); return; }
  res.json(distributor);
});

router.put("/:id", authorize("ADMIN"), async (req: AuthRequest, res: Response) => {
  const distributor = await prisma.distributor.updateMany({
    where: { id: req.params.id, factoryId: req.user!.factoryId as string },
    data: req.body,
  });
  res.json(distributor);
});

export { router as distributorRouter };
