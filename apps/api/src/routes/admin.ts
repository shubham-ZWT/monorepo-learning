import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@repo/database";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authenticate, authorize("SUPER_ADMIN"));

router.get("/factories", async (_req: AuthRequest, res: Response) => {
  const factories = await prisma.factory.findMany({
    include: { _count: { select: { users: true, distributors: true, invoices: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(factories);
});

router.post("/factories", async (req: AuthRequest, res: Response) => {
  const { name, address, gstin } = req.body;
  const factory = await prisma.factory.create({ data: { name, address, gstin } });
  res.status(201).json(factory);
});

router.post("/users", async (req: AuthRequest, res: Response) => {
  const { email, password, name, role, factoryId } = req.body;

  if (role !== "SUPER_ADMIN" && !factoryId) {
    res.status(400).json({ error: "factoryId is required for non-super-admin users" });
    return;
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: "Email already in use" });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, password: hashedPassword, name, role, factoryId: factoryId || null },
    select: { id: true, email: true, name: true, role: true, factoryId: true, createdAt: true },
  });

  res.status(201).json(user);
});

router.get("/users", async (req: AuthRequest, res: Response) => {
  const { factoryId } = req.query;
  const where: any = {};
  if (factoryId) where.factoryId = factoryId;

  const users = await prisma.user.findMany({
    where,
    select: { id: true, email: true, name: true, role: true, factoryId: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(users);
});

export { router as adminRouter };
