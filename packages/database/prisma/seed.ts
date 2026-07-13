import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "shubhampatel0513@gmail.com";
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    console.log("Super admin already exists — skipping seed");
    return;
  }

  const password = await bcrypt.hash("superadmin123", 12);
  const user = await prisma.user.create({
    data: { email, password, name: "Super Admin", role: "SUPER_ADMIN" },
  });

  console.log(`Super admin created: ${user.email} / admin123`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
