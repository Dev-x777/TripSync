import Link from "next/link";

import { RegisterForm } from "@/components/forms/auth-forms";

export default function RegisterPage() {
  return (
    <div className="shell grid min-h-[75vh] place-items-center py-12">
      <div className="space-y-6">
        <RegisterForm />
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link className="hover:text-tripsync-forest" href="/login">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
