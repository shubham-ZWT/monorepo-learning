import apiClient from "./apiClient";

export interface Payment {
  id: string;
  amount: number;
  paymentDate: string;
  paymentMode: string;
  reference: string | null;
  distributorId: string;
  invoiceId: string | null;
}

export const paymentService = {
  create(data: {
    amount: number;
    paymentDate: string;
    paymentMode: string;
    reference?: string;
    distributorId: string;
    invoiceId?: string;
  }) {
    return apiClient.post<Payment>("/api/payments", data);
  },
};
