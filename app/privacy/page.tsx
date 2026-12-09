import Link from "next/link";
import { z } from "zod";

export default function PrivacyPage() {
  const contact = z.email().safeParse(process.env.PRIVACY_CONTACT_EMAIL?.trim());

  return (
    <article className="research report">
      <h1>Privacy notice</h1>
      <section className="surface report-card">
        <h2>What MarketPilot AI collects</h2>
        <p>We use your first and last name, email, optional company and job function, signup date, and verification status to manage your account. We also store a password hash and session information, which can include your IP address and browser details. A browser cookie keeps you signed in.</p>
        <p>When you use live research, the app sends the research inputs to OpenAI to produce the result. Live reports you save are stored in MongoDB with your account ID. Saved demo reports stay in your browser. Resend receives your email address and the message needed to verify your email or reset your password.</p>
      </section>
      <section className="surface report-card">
        <h2>Weekly signup sync</h2>
        <p>Once enabled, the weekly sync copies your account ID, first and last name, email, optional company and job function, and signup date to a private Notion database for reviewing signups.</p>
      </section>
      <section className="surface report-card">
        <h2>How long we keep data</h2>
        <p>Account records and the signup export currently have no automatic deletion schedule. Saved reports are kept until deleted, and browser copies stay until you delete them or clear site data. Email verification and password reset links expire after one hour. Session cookies expire under the account security settings.</p>
      </section>
      <section className="surface report-card">
        <h2>Your privacy rights</h2>
        <p>You can ask to access, correct, or delete your personal data and exercise other rights available under applicable law. You can delete individual saved reports from the app.</p>
        {contact.success ? (
          <p>To make a request, email <a href={`mailto:${contact.data}`}>{contact.data}</a> using your account address. We may ask you to verify your identity before acting on the request.</p>
        ) : (
          <p>The contact address for privacy requests will be published before public launch.</p>
        )}
      </section>
      <p><Link href="/sign-up">Back to sign up</Link></p>
    </article>
  );
}
