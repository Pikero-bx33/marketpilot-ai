import AccountRecoveryForm from "../account-recovery-form";
import { hasAuthEmailSender } from "../auth-email";

export default function VerifyEmailPage() {
  return <AccountRecoveryForm mode="verify" canSendEmail={hasAuthEmailSender()} />;
}
