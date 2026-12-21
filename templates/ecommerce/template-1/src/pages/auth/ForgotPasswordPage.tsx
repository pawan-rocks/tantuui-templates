import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button, FormField, Input } from "@tantuui/react";
import { Icon } from "../../components/common/Icon";
import { AuthCard } from "./shared";

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent) => { e.preventDefault(); setSent(true); };
  if (sent) {
    return (
      <AuthCard title="Check your inbox" subtitle="If an account exists for that email, a reset link is on its way.">
        <div className="stack">
          <span className="success-badge"><Icon name="mail" size={32} /></span>
          <Link to="/login"><Button size="lg" intent="primary" fullWidth>Back to login</Button></Link>
        </div>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Forgot password?" subtitle="Enter your email and we will send a reset link.">
      <form className="stack" onSubmit={submit}>
        <FormField label="Email" required htmlFor="fp-email"><Input id="fp-email" type="email" required autoComplete="email" leadingIcon={<Icon name="mail" size={16} />} /></FormField>
        <Button type="submit" size="lg" intent="primary" fullWidth>Send reset link</Button>
        <p className="auth-foot"><Link to="/login">Back to login</Link></p>
      </form>
    </AuthCard>
  );
}
