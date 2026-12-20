import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/validation";

export const metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const next = safeNextPath(sp.next) ?? undefined;

  if (user) redirect(next ?? (user.role === "ADMIN" ? "/admin" : "/account"));

  return <AuthForm mode="login" next={next} />;
}
