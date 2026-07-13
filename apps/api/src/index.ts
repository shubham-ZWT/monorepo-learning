import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth";
import { adminRouter } from "./routes/admin";
import { distributorRouter } from "./routes/distributors";
import { invoiceRouter } from "./routes/invoices";
import { paymentRouter } from "./routes/payments";
import { expenseRouter } from "./routes/expenses";
import { dashboardRouter } from "./routes/dashboard";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/distributors", distributorRouter);
app.use("/api/invoices", invoiceRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/expenses", expenseRouter);
app.use("/api/dashboard", dashboardRouter);

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
