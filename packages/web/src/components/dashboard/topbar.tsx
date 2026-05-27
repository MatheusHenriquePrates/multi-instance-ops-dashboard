"use client";

import { useRouter } from "next/navigation";

import { logout } from "@/lib/api";

export function Topbar() {
  const router = useRouter();
  function onLogout() {
    logout();
    router.push("/login");
  }
  return (
    <header className="h-12 border-b border-zinc-200 bg-white flex items-center justify-end px-4 gap-4">
      <button onClick={onLogout} className="text-sm text-zinc-700 hover:text-zinc-900">
        Sign out
      </button>
    </header>
  );
}
