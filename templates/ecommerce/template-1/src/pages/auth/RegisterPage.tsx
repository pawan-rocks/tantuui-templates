import { type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Checkbox, FormField, Input } from "@tantuui/react";
import { AuthCard, PasswordInput, SocialButtons } from "./shared";

export function RegisterPage() {
  const navigate = useNavigate();
  const submit = (e: FormEvent) => { e.preventDefault(); navigate("/otp"); };
  return (
    <AuthCard title="Create account" subtitle="Join TantuStore in a minute.">
      <form className="stack" onSubmit={submit}>
        <FormField label="Full name" required htmlFor="reg-name"><Input id="reg-name" name="name" required autoComplete="name" /></FormField>
        <FormField label="Email" required htmlFor="reg-email"><Input id="reg-email" name="email" type="email" required autoComplete="email" /></FormField>
        <FormField label="Mobile" required htmlFor="reg-phone"><Input id="reg-phone" name="phone" type="tel" required autoComplete="tel" /></FormField>
        <FormField label="Password" required helperText="At least 8 characters." htmlFor="reg-pw"><PasswordInput id="reg-pw" label="Create password" autoComplete="new-password" /></FormField>
        <Checkbox size="sm" required label={<>I agree to the <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link></>} />
        <Button type="submit" size="lg" intent="primary" fullWidth>Create Account</Button>
      </form>
      <SocialButtons />
      <p className="auth-foot">Already registered? <Link to="/login">Login</Link></p>
    </AuthCard>
  );
}
