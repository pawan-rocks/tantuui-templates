import { type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Checkbox, FormField, Input } from "@tantuui/react";
import { Icon } from "../../components/common/Icon";
import { useToast } from "../../components/common/Toast";
import { AuthCard, PasswordInput, SocialButtons } from "./shared";

export function LoginPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); toast.show("Welcome back!"); navigate("/account/profile"); };
  return (
    <AuthCard title="Welcome back" subtitle="Log in to continue shopping.">
      <form className="stack" onSubmit={submit}>
        <FormField label="Email or mobile" required htmlFor="login-id"><Input id="login-id" name="id" required autoComplete="username" leadingIcon={<Icon name="mail" size={16} />} /></FormField>
        <FormField label="Password" required htmlFor="login-pw"><PasswordInput id="login-pw" label="Password" autoComplete="current-password" /></FormField>
        <div className="auth-row">
          <Checkbox size="sm" label="Remember me" />
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <Button type="submit" size="lg" intent="primary" fullWidth>Login</Button>
        <Button type="button" variant="outline" size="lg" fullWidth onClick={() => navigate("/otp")}>Login with OTP</Button>
      </form>
      <SocialButtons />
      <p className="auth-foot">New here? <Link to="/register">Create an account</Link></p>
    </AuthCard>
  );
}
