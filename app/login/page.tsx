import Link from "next/link";
import { redirect } from "next/navigation";

import { hasConfiguredDatabase } from "@/lib/database-config";
import { getCurrentSession } from "@/lib/auth";
import { DEMO_LOGIN_CREDENTIALS } from "@/lib/demo-store";
import { getDefaultRouteForRole } from "@/lib/permissions";
import { LoginForm } from "@/components/forms/auth-forms";

export default async function LoginPage() {
  const session = await getCurrentSession();
  const hasDb = hasConfiguredDatabase();

  if (session?.user) {
    redirect(getDefaultRouteForRole(session.user.role));
  }

  return (
    <div className="shell grid min-h-[75vh] place-items-center py-12">
      <div className="space-y-6">
        <LoginForm demoCredentials={hasDb ? [] : DEMO_LOGIN_CREDENTIALS} />
        <div className="text-center text-sm text-muted-foreground">
          <Link className="hover:text-tripsync-forest" href="/register">
            Create an account
          </Link>{" "}
          ·{" "}
          <Link className="hover:text-tripsync-forest" href="/forgot-password">
            Forgot password
          </Link>
        </div>
      </div>
    </div>
  );
}
