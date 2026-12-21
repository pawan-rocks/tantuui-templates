import { useState, type ReactNode } from "react";
import { Button, Input } from "@tantuui/react";
import { Icon } from "../../components/common/Icon";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="auth-card">
      <h1>{title}</h1>
      {subtitle && <p className="auth-card__sub">{subtitle}</p>}
      {children}
    </div>
  );
}

export function PasswordInput({ id, name = "password", label, autoComplete }: { id: string; name?: string; label: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <Input
      id={id}
      name={name}
      type={show ? "text" : "password"}
      aria-label={label}
      placeholder={label}
      required
      minLength={8}
      autoComplete={autoComplete}
      leadingIcon={<Icon name="lock" size={16} />}
      trailingIcon={
        <Button type="button" variant="plain" size="xs" iconOnly aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow((s) => !s)} leadingIcon={<Icon name={show ? "eyeOff" : "eye"} size={16} />} />
      }
    />
  );
}

export function SocialButtons() {
  return (
    <>
      <div className="auth-divider"><span>or continue with</span></div>
      <div className="auth-social">
        <Button type="button" variant="outline" fullWidth>Google</Button>
        <Button type="button" variant="outline" fullWidth>Apple</Button>
        <Button type="button" variant="outline" fullWidth>Facebook</Button>
      </div>
    </>
  );
}
