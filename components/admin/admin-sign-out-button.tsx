"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

export function AdminSignOutButton() {
  return (
    <Button
      aria-label="Sign out"
      onClick={() => signOut({ callbackUrl: "/login" })}
      size="icon-lg"
      type="button"
      variant="outline"
    >
      <LogOut aria-hidden="true" />
    </Button>
  );
}
