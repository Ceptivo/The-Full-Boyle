"use client";

import { useActionState } from "react";
import { signUp } from "@/app/actions/auth";
import { Card } from "@/components/ui/Card";
import { Input, Label } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function SignupForm() {
  const [state, action] = useActionState(signUp, undefined);

  return (
    <Card tone="white" className="border border-blush">
      <form action={action} className="space-y-4">
        <div>
          <Label htmlFor="displayName">Your name</Label>
          <Input id="displayName" name="displayName" autoComplete="name" required />
        </div>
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
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
        {state?.error && <p className="text-sm text-rose-dark">{state.error}</p>}
        {state?.message && <p className="text-sm text-charcoal-soft">{state.message}</p>}
        <SubmitButton>Create account</SubmitButton>
      </form>
    </Card>
  );
}
