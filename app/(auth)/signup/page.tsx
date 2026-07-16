import Link from "next/link";
import { SignupForm } from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <div className="space-y-4">
      <SignupForm />
      <p className="text-center text-sm text-charcoal-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-rose">
          Log in
        </Link>
      </p>
    </div>
  );
}
