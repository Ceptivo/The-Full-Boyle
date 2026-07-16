"use client";

import { useRef, useTransition, type ReactNode } from "react";
import { Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export function Composer({
  action,
  placeholder,
  submitLabel = "Add",
  fieldName = "content",
  extraFields,
}: {
  action: (formData: FormData) => Promise<void>;
  placeholder: string;
  submitLabel?: string;
  fieldName?: string;
  extraFields?: ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      ref={formRef}
      action={(formData) => {
        startTransition(async () => {
          await action(formData);
          formRef.current?.reset();
        });
      }}
      className="space-y-3"
    >
      {extraFields}
      <Textarea name={fieldName} placeholder={placeholder} rows={3} required maxLength={2000} />
      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
