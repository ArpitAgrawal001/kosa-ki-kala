"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

type DeleteProductButtonProps = {
  action: () => Promise<void>;
};

export function DeleteProductButton({ action }: DeleteProductButtonProps) {
  return (
    <form action={action}>
      <Button
        onClick={(event) => {
          if (!confirm("Delete this saree from the admin?")) {
            event.preventDefault();
          }
        }}
        type="submit"
        variant="destructive"
      >
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
    </form>
  );
}
