import { redirect } from "next/navigation";
import AccountForm from "../account-form";
import { hasAuthEmailSender } from "../auth-email";
import { getPageSession } from "../session";

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  if (await getPageSession()) redirect("/");
  const { status } = await searchParams;
  const notice = status === "verified" ? "Email verified. Sign in to continue." :
    status === "password-reset" ? "Password updated. Sign in with your new password." : undefined;
  return <AccountForm notice={notice} showRecoveryLinks={hasAuthEmailSender()} />;
}
