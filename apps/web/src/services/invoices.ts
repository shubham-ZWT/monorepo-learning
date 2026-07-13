import apiClient from "./apiClient";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  taxAmount: number;
  gstAmount: number;
  distributorId: string;
  status: string;
}

export const invoiceService = {
  create(data: {
    invoiceNumber: string;
    invoiceDate: string;
    dueDate: string;
    totalAmount: number;
    taxAmount?: number;
    gstAmount?: number;
    distributorId: string;
  }) {
    return apiClient.post<Invoice>("/api/invoices", data);
  },
};
