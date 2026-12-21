import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, InputOtp } from "@tantuui/react";
import { useToast } from "../../components/common/Toast";
import { AuthCard } from "./shared";

export function OtpPage() {
  const [code, setCode] = useState("");
  const [left, setLeft] = useState(30);
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);

  const verify = () => {
    if (code.length < 6) { setError(true); return; }
    toast.show("Verified");
    navigate("/account/profile");
  };

  return (
    <AuthCard title="Verify OTP" subtitle="Enter the 6 digit code we sent to your mobile. Any 6 digits work in this template.">
      <div className="stack">
        <InputOtp length={6} value={code} onChange={(v) => { setCode(v); setError(false); }} isInvalid={error} inputMode="numeric" autoFocus aria-label="One time password" />
        {error && <p className="field-error" role="alert">Enter all 6 digits.</p>}
        <Button size="lg" intent="primary" fullWidth onClick={verify}>Verify</Button>
        <p className="auth-foot">
          {left > 0 ? `Resend code in 00:${String(left).padStart(2, "0")}` : <Button variant="plain" size="sm" onClick={() => { setLeft(30); toast.show("Code sent", "info"); }}>Resend code</Button>}
        </p>
        <p className="auth-foot"><Link to="/login">Back to login</Link></p>
      </div>
    </AuthCard>
  );
}
