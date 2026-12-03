import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Create account" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const next = typeof sp.next === "string" && sp.next.startsWith("/") ? sp.next : undefined;

  if (user) redirect(next ?? "/account");

  return <AuthForm mode="register" next={next} />;
}
