import AccountRecoveryForm from "../account-recovery-form";
import { hasAuthEmailSender } from "../auth-email";

export default function ResetPasswordPage() {
  return <AccountRecoveryForm mode="reset" canSendEmail={hasAuthEmailSender()} />;
}
