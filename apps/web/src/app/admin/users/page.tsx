"use client";

import { useEffect, useState, FormEvent } from "react";
import { adminService } from "@/services";
import type { Factory, AdminUser } from "@/services";

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [factories, setFactories] = useState<Factory[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("ADMIN");
  const [factoryId, setFactoryId] = useState("");

  useEffect(() => {
    Promise.all([
      adminService.listUsers(),
      adminService.listFactories(),
    ]).then(([u, f]) => { setUsers(u.data); setFactories(f.data); }).catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const { data } = await adminService.createUser({
        email, password, name, role, factoryId: role === "SUPER_ADMIN" ? null : factoryId,
      });
      setUsers((prev) => [data, ...prev]);
      setEmail(""); setPassword(""); setName(""); setRole("ADMIN"); setFactoryId("");
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to create user");
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="rounded-md border bg-white p-4 mb-4 space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">Create User</h2>
        <div className="grid grid-cols-2 gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" required
            className="rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required
            className="rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" required
            className="rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <select value={role} onChange={(e) => setRole(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
            <option value="ADMIN">Admin</option>
            <option value="VIEWER">Viewer</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>
          {role !== "SUPER_ADMIN" && (
            <select value={factoryId} onChange={(e) => setFactoryId(e.target.value)} required
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
              <option value="">Select factory...</option>
              {factories.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          )}
        </div>
        <button type="submit" className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">Create User</button>
      </form>

      <div className="space-y-1.5">
        {users.map((u) => (
          <div key={u.id} className="flex items-center justify-between rounded-md border bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">{u.name}</p>
              <p className="text-xs text-gray-500">{u.email} · {u.role}</p>
            </div>
            <span className="text-xs text-gray-400">{u.role === "SUPER_ADMIN" ? "—" : factories.find((f) => f.id === u.factoryId)?.name || "—"}</span>
          </div>
        ))}
        {users.length === 0 && <p className="text-sm text-gray-500">No users created yet.</p>}
      </div>
    </div>
  );
}
