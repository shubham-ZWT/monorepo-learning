import apiClient from "./apiClient";

export interface Factory {
  id: string;
  name: string;
  address: string | null;
  gstin: string | null;
  _count: { users: number; distributors: number; invoices: number };
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  factoryId: string | null;
  createdAt: string;
}

export const adminService = {
  listFactories() {
    return apiClient.get<Factory[]>("/api/admin/factories");
  },

  createFactory(data: { name: string; address?: string; gstin?: string }) {
    return apiClient.post<Factory>("/api/admin/factories", data);
  },

  listUsers(factoryId?: string) {
    const params = factoryId ? { factoryId } : undefined;
    return apiClient.get<AdminUser[]>("/api/admin/users", { params });
  },

  createUser(data: { email: string; password: string; name: string; role: string; factoryId?: string | null }) {
    return apiClient.post<AdminUser>("/api/admin/users", data);
  },
};
