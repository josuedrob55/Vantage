"use client";

import { signOut } from "next-auth/react";

export function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="text-zinc-400 hover:text-white transition-colors text-sm"
    >
      Log out
    </button>
  );
}
