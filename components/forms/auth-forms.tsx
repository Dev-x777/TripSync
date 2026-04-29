"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { toast } from "sonner";

import { getDefaultRouteForRole } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type DemoCredential = {
  label: string;
  email: string;
  password: string;
};

async function safeResponseJson(response: Response) {
  const text = await response.text();
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text) as Record<string, any>;
  } catch {
    return {};
  }
}

export function LoginForm({ demoCredentials = [] }: { demoCredentials?: DemoCredential[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setIsLoading(true);
    const requestedCallbackUrl = searchParams.get("callbackUrl");

    const result = await signIn("credentials", {
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      redirect: false,
      callbackUrl: requestedCallbackUrl || "/account",
    });

    setIsLoading(false);

    if (result?.error) {
      toast.error("Email or password is incorrect.");
      return;
    }

    if (requestedCallbackUrl) {
      router.push(result?.url || requestedCallbackUrl);
      router.refresh();
      return;
    }

    const session = await getSession();
    router.push(getDefaultRouteForRole(session?.user?.role));
    router.refresh();
  }

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Sign in to save places, submit gems, and manage your itineraries.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={onSubmit} className="space-y-4">
          <Input name="email" placeholder="Email" type="email" required />
          <Input name="password" placeholder="Password" type="password" required />
          <Button className="w-full" disabled={isLoading} type="submit" variant="accent">
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
          <button className="w-full rounded-full border border-tripsync-forest/10 px-4 py-3 text-sm font-medium text-muted-foreground" type="button">
            Continue with Google
          </button>
        </form>

        {demoCredentials.length ? (
          <div className="mt-5 rounded-[24px] border border-tripsync-forest/10 bg-tripsync-forest/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Demo mode</p>
            <div className="mt-3 space-y-2 text-sm text-tripsync-slate">
              {demoCredentials.map((entry) => (
                <p key={entry.email}>
                  <span className="font-semibold">{entry.label}:</span> {entry.email} / {entry.password}
                </p>
              ))}
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function AuthActionCard({
  title,
  description,
  submitLabel,
  endpoint,
  fields,
  successMessage,
  onSuccess,
  hiddenFields,
}: {
  title: string;
  description: string;
  submitLabel: string;
  endpoint: string;
  fields: { name: string; type: string; placeholder: string }[];
  successMessage: string;
  onSuccess?: () => void;
  hiddenFields?: { name: string; value: string }[];
}) {
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setIsLoading(true);

    const payload = Object.fromEntries(formData.entries());
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await safeResponseJson(response);
    setIsLoading(false);

    if (!response.ok) {
      toast.error(data.error || "Something went wrong.");
      return;
    }

    if (typeof data.previewUrl === "string" && data.previewUrl) {
      navigator.clipboard?.writeText(data.previewUrl).catch(() => undefined);
      toast.success(`${successMessage} Preview link copied for local demo use.`);
      return;
    }

    toast.success(successMessage);
    onSuccess?.();
  }

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={onSubmit} className="space-y-4">
          {hiddenFields?.map((field) => <input key={field.name} name={field.name} type="hidden" value={field.value} />)}
          {fields.map((field) => (
            <Input key={field.name} name={field.name} placeholder={field.placeholder} type={field.type} required />
          ))}
          <Button className="w-full" disabled={isLoading} type="submit" variant="accent">
            {isLoading ? "Please wait..." : submitLabel}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function RegisterForm() {
  const router = useRouter();

  return (
    <AuthActionCard
      description="Create your TripSync account to save, submit, and collaborate."
      endpoint="/api/auth/register"
      fields={[
        { name: "name", type: "text", placeholder: "Full name" },
        { name: "email", type: "email", placeholder: "Email" },
        { name: "password", type: "password", placeholder: "Password" },
        { name: "confirmPassword", type: "password", placeholder: "Confirm password" },
      ]}
      hiddenFields={[{ name: "termsAccepted", value: "true" }]}
      onSuccess={() => router.push("/login")}
      submitLabel="Create account"
      successMessage="Account created. You can sign in now."
      title="Join TripSync"
    />
  );
}

export function ForgotPasswordForm() {
  return (
    <AuthActionCard
      description="We’ll email you a reset link if the account exists."
      endpoint="/api/auth/forgot-password"
      fields={[{ name: "email", type: "email", placeholder: "Email" }]}
      submitLabel="Send reset link"
      successMessage="If the account exists, the reset link is on its way."
      title="Forgot your password?"
    />
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();

  return (
    <AuthActionCard
      description="Choose a new password for your TripSync account."
      endpoint="/api/auth/reset-password"
      fields={[
        { name: "password", type: "password", placeholder: "New password" },
        { name: "confirmPassword", type: "password", placeholder: "Confirm new password" },
      ]}
      hiddenFields={[{ name: "token", value: token }]}
      onSuccess={() => router.push("/login")}
      submitLabel="Reset password"
      successMessage="Password updated. You can sign in now."
      title="Set a new password"
    />
  );
}
