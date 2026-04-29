import { ResetPasswordForm } from "@/components/forms/auth-forms";

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const token = typeof searchParams?.token === "string" ? searchParams.token : "";

  return (
    <div className="shell grid min-h-[75vh] place-items-center py-12">
      <ResetPasswordForm token={token} />
    </div>
  );
}
