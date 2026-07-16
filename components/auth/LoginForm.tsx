"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { Card } from "@/components/ui/Card";
import { Input, Label } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function LoginForm() {
  const [state, action] = useActionState(signIn, undefined);

  return (
    <Card tone="white" className="border border-blush">
      <form action={action} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        {state?.error && <p className="text-sm text-rose-dark">{state.error}</p>}
        <SubmitButton>Log in</SubmitButton>
      </form>
    </Card>
  );
}
