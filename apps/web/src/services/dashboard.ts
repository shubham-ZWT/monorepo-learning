import apiClient from "./apiClient";

export interface Metrics {
  totalDispatched: number;
  totalRecovered: number;
  pendingAmount: number;
  recoveryPercentage: number;
}

export interface OverdueItem {
  id: string;
  name: string;
  amountOverdue: number;
  daysOverdue: number;
}

export interface ActivityItem {
  type: "invoice" | "payment";
  label: string;
  amount: number;
  distributor: string;
  date: string;
}

export const dashboardService = {
  metrics() {
    return apiClient.get<Metrics>("/api/dashboard/metrics");
  },

  overdue() {
    return apiClient.get<OverdueItem[]>("/api/dashboard/overdue");
  },

  trends() {
    return apiClient.get<{ month: string; dispatched: number; recovered: number }[]>("/api/dashboard/trends");
  },

  recentActivity() {
    return apiClient.get<ActivityItem[]>("/api/dashboard/recent-activity");
  },
};
