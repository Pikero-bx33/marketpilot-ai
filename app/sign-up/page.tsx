import { redirect } from "next/navigation";
import AccountForm from "../account-form";
import { isEmailVerificationRequired } from "../auth";
import { getPageSession } from "../session";

export default async function SignUpPage() {
  if (await getPageSession()) redirect("/");
  return <AccountForm signup requireEmailVerification={isEmailVerificationRequired()} />;
}
