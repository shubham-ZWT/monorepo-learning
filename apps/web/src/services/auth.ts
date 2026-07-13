import apiClient from "./apiClient";

export const authService = {
  login(email: string, password: string) {
    return apiClient.post<{ user: { id: string; email: string; name: string; role: string; factoryId: string | null } }>(
      "/api/auth/login", { email, password }
    );
  },

  logout() {
    return apiClient.post("/api/auth/logout");
  },

  me() {
    return apiClient.get<{ user: { id: string; email: string; name: string; role: string; factoryId: string | null } }>(
      "/api/auth/me"
    );
  },
};
