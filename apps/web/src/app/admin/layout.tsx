"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState(false);
  const router = useRouter();

  useEffect(() => {
    authService.me()
      .then(({ data }) => {
        if (data.user.role === "SUPER_ADMIN") setAuthorized(true);
        else router.push("/login");
      })
      .catch(() => router.push("/login"));
  }, [router]);

  if (!authorized) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Super Admin</h1>
        <nav className="flex gap-4 text-sm">
          <a href="/admin" className="text-gray-600 hover:text-gray-900">Dashboard</a>
          <a href="/admin/factories" className="text-gray-600 hover:text-gray-900">Factories</a>
          <a href="/admin/users" className="text-gray-600 hover:text-gray-900">Users</a>
        </nav>
      </div>
      {children}
    </div>
  );
}
