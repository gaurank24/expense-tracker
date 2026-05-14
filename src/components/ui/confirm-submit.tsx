"use client";

import { useTransition } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function ConfirmSubmit({
  action,
  id,
  fields = {},
  label,
  title,
  description,
  variant = "destructive"
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  fields?: Record<string, string>;
  label: string;
  title: string;
  description: string;
  variant?: "destructive" | "outline";
}) {
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" size="sm" variant={variant}>{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-md border px-3 py-2 text-sm">Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground"
            disabled={pending}
            onClick={() => {
              const formData = new FormData();
              formData.set("id", id);
              Object.entries(fields).forEach(([key, value]) => formData.set(key, value));
              startTransition(() => action(formData));
            }}
          >
            {pending ? "Working..." : "Confirm"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
