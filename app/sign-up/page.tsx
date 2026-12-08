import { redirect } from "next/navigation";
import AccountForm from "../account-form";
import { getPageSession } from "../session";

export default async function SignUpPage() {
  if (await getPageSession()) redirect("/");
  return <AccountForm signup />;
}
