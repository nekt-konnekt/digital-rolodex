import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

// People who are already signed in go straight to their contacts instead of seeing the form again.
export default async function SignInLayout({ children }: { children: React.ReactNode }) {
  const { data } = await auth.getSession().catch(() => ({ data: null }));
  if (data?.user) redirect("/app");
  return children;
}
