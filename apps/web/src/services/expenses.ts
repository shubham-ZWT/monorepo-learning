import apiClient from "./apiClient";

export interface Expense {
  id: string;
  description: string;
  amount: number;
  expenseDate: string;
  category: string;
  status: "PENDING" | "PAID";
  paidDate: string | null;
  notes: string | null;
  distributorId: string;
}

export const expenseService = {
  list(distributorId?: string) {
    const params = distributorId ? { distributorId } : undefined;
    return apiClient.get<Expense[]>("/api/expenses", { params });
  },

  create(data: {
    description: string;
    amount: number;
    expenseDate: string;
    category?: string;
    notes?: string;
    distributorId: string;
  }) {
    return apiClient.post<Expense>("/api/expenses", data);
  },

  markPaid(id: string, paidDate?: string) {
    return apiClient.put(`/api/expenses/${id}/pay`, { paidDate });
  },
};
