import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="space-y-4">
      <LoginForm />
      <p className="text-center text-sm text-charcoal-soft">
        New here?{" "}
        <Link href="/signup" className="font-medium text-rose">
          Create an account
        </Link>
      </p>
    </div>
  );
}
