import apiClient from "./apiClient";

export interface Distributor {
  id: string;
  name: string;
  gstin: string | null;
  phone: string | null;
  address: string | null;
  creditLimit: number;
  paymentTerms: number;
  _count: { invoices: number };
  createdAt: string;
}

import type { Expense } from "./expenses";

export interface DistributorDetail extends Distributor {
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  taxAmount: number;
  gstAmount: number;
  imageUrl: string | null;
  status: "PENDING" | "PARTIALLY_PAID" | "PAID" | "OVERDUE";
  payments: Payment[];
}

export interface Payment {
  id: string;
  amount: number;
  paymentDate: string;
  paymentMode: string;
  reference: string | null;
  invoiceId: string | null;
}

export const distributorService = {
  list() {
    return apiClient.get<Distributor[]>("/api/distributors");
  },

  get(id: string) {
    return apiClient.get<DistributorDetail>(`/api/distributors/${id}`);
  },

  create(data: { name: string; gstin?: string; phone?: string; address?: string; creditLimit?: number; paymentTerms?: number }) {
    return apiClient.post<Distributor>("/api/distributors", data);
  },

  update(id: string, data: Partial<Distributor>) {
    return apiClient.put<Distributor>(`/api/distributors/${id}`, data);
  },
};
