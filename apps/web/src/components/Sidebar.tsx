"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HiOutlineViewGrid, HiOutlineUserGroup, HiOutlineLogout } from "react-icons/hi";
import { TbTruckDelivery } from "react-icons/tb";
import { authService } from "@/services";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: HiOutlineViewGrid },
  { href: "/dashboard/distributors", label: "Distributors", icon: HiOutlineUserGroup },
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await authService.logout();
    router.push("/login");
  }

  return (
    <aside className="flex h-screen w-60 flex-col bg-[#0f172a]">
      <div className="flex items-center gap-2.5 border-b border-white/5 px-6 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
          <TbTruckDelivery className="text-base text-white" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">Dispatch & Recovery</p>
          <p className="text-[11px] text-white/40">Management Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-white/30">Main Menu</p>
        {nav.map((n) => {
          const active = path === n.href;
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
                active
                  ? "bg-blue-600/10 text-blue-400 font-medium"
                  : "text-white/60 hover:bg-white/5 hover:text-white/90"
              }`}
            >
              <Icon className={`text-lg ${active ? "text-blue-400" : "text-white/40"}`} />
              {n.label}
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-500" />}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/5 px-3 py-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/40 transition-all hover:bg-white/5 hover:text-white/70"
        >
          <HiOutlineLogout className="text-lg" />
          Logout
        </button>
      </div>
    </aside>
  );
}
