export type UserRole = "SUPER_ADMIN" | "ADMIN" | "VIEWER";

export interface AuthPayload {
  userId: string;
  email: string;
  role: UserRole;
  factoryId: string | null;
}

export interface DashboardMetrics {
  totalDispatched: number;
  totalRecovered: number;
  pendingAmount: number;
  recoveryPercentage: number;
}

export interface OverdueDistributor {
  id: string;
  name: string;
  amountOverdue: number;
  daysOverdue: number;
}

export interface MonthlyTrend {
  month: string;
  dispatched: number;
  recovered: number;
}
