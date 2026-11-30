import { useState } from "react";
import "../auth-improvements.css";

export function Login({ auth, setAuth, onSubmit, onVerifyOtp, onResendOtp, onForgotPassword, onVerifyPasswordResetCode, onResetPassword, notice }) {
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetStage, setResetStage] = useState("request");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [sendingReset, setSendingReset] = useState(false);
  const [verifyingResetCode, setVerifyingResetCode] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const submit = async (event) => {
    if (!forgotMode) return onSubmit(event);
    event.preventDefault();
    if (resetStage === "verify") return verifyResetCode();
    if (resetStage === "password") return resetPassword(event);
    if (resetStage !== "request") return;
    if (sendingReset) return;
    setSendingReset(true);
    try {
      await onForgotPassword(auth.email);
      setResetStage("verify");
    } catch {
      // Keep the address editable after a failed request.
    } finally {
      setSendingReset(false);
    }
  };
  const verifyResetCode = async () => {
    if (verifyingResetCode || !/^\d{6}$/.test(resetCode)) return;
    setVerifyingResetCode(true);
    try {
      await onVerifyPasswordResetCode(auth.email, resetCode);
      setResetStage("password");
    } catch {
      // The shared notice explains the verification error.
    } finally {
      setVerifyingResetCode(false);
    }
  };
  const resetPassword = async (event) => {
    event.preventDefault();
    if (savingPassword || !newPassword || newPassword !== passwordConfirmation) return;
    setSavingPassword(true);
    try {
      await onResetPassword(auth.email, resetCode, newPassword, passwordConfirmation);
      setResetStage("complete");
    } catch {
      // Keep the form editable after a failed reset.
    } finally {
      setSavingPassword(false);
    }
  };
  const backToLogin = () => {
    setForgotMode(false);
    setResetStage("request");
    setResetCode("");
    setNewPassword("");
    setPasswordConfirmation("");
  };
  const resendOtp = async () => {
    if (resendingOtp) return;
    setResendingOtp(true);
    try {
      await onResendOtp();
    } finally {
      setResendingOtp(false);
    }
  };
  return (
    <div className="login-screen">
      <div className="login-art">
          <div className="art-label">PIG WORLD SMART / CRM</div>
        <div className="art-copy">
          <h1>
            Better conversations.
            <br />
            <em>Stronger herds.</em>
          </h1>
          <p>Keep buyers, partners, and opportunities moving with the farm.</p>
        </div>
        <div className="art-footer">
          Customer relationships, thoughtfully managed.
        </div>
      </div>
      <form className="login-card" onSubmit={submit}>
        <div className="brand-block">
          <img className="brand-logo" src="./pig-world-logo.jpeg" alt="Pig World Smart Farm" />
          <div>
            <strong>Pig World Smart</strong>
            <span>Customer desk</span>
          </div>
        </div>
        {notice && (
          <div className={`notice ${notice.tone}`}>{notice.message}</div>
        )}
        {forgotMode ? (
          <>
            <div>
              <div className="eyebrow">Account recovery</div>
              <h2>{resetStage === "verify" ? "Enter your reset code" : resetStage === "password" ? "Choose a new password" : resetStage === "complete" ? "Password updated" : "Reset your password"}</h2>
              <p className="muted-copy">
                {resetStage === "request" && "Enter your account email and we’ll send a six-digit reset code."}
                {resetStage === "verify" && `Enter the six-digit code sent to ${auth.email}.`}
                {resetStage === "password" && "Your code is verified. Choose a new password to finish."}
                {resetStage === "complete" && "Your password has been updated. You can now sign in."}
              </p>
            </div>
            {resetStage === "request" && (
              <>
                <label>
                  Account email
                  <input
                    type="email"
                    required
                    value={auth.email}
                    onChange={(event) => setAuth((current) => ({ ...current, email: event.target.value }))}
                    placeholder="you@example.com"
                  />
                </label>
                <button className="primary-button" type="submit" disabled={sendingReset}>
                  {sendingReset ? "Sending…" : "Send reset code"}
                </button>
              </>
            )}
            {resetStage === "verify" && (
              <>
                <label>
                  Password reset code
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength="6"
                    required
                    value={resetCode}
                    onChange={(event) => setResetCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="123456"
                  />
                </label>
                <button className="primary-button" type="submit" disabled={verifyingResetCode || !/^\d{6}$/.test(resetCode)}>
                  {verifyingResetCode ? "Verifying…" : "Verify code"}
                </button>
                <button className="ghost-button" type="button" disabled={sendingReset} onClick={async () => {
                  setSendingReset(true);
                  try {
                    await onForgotPassword(auth.email);
                    setResetCode("");
                  } catch {
                    // The shared notice explains the delivery error.
                  } finally {
                    setSendingReset(false);
                  }
                }}>
                  {sendingReset ? "Sending…" : "Resend code"}
                </button>
              </>
            )}
            {resetStage === "password" && (
              <>
                <label>
                  New password
                  <input type="password" autoComplete="new-password" minLength="8" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
                </label>
                <label>
                  Confirm new password
                  <input type="password" autoComplete="new-password" minLength="8" required value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} />
                </label>
                <button className="primary-button" type="submit" disabled={savingPassword || newPassword.length < 8 || newPassword !== passwordConfirmation}>
                  {savingPassword ? "Updating…" : "Update password"}
                </button>
              </>
            )}
            {resetStage === "complete" && (
              <div className="notice success" role="status">Your password is ready. Sign in with your new password and verify your sign-in code.</div>
            )}
            <button className="ghost-button" type="button" onClick={backToLogin}>
              Back to sign in
            </button>
          </>
        ) : auth.challengeId ? (
          <>
            <div>
              <div className="eyebrow">Identity verification</div>
              <h2>Enter your sign-in code</h2>
              <p className="muted-copy">A six-digit code was sent to {auth.destination || "your registered email"}.</p>
            </div>
            <label>
              Verification code
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength="6"
                required
                value={auth.otp || ""}
                onChange={(event) => setAuth((current) => ({ ...current, otp: event.target.value.replace(/\D/g, "").slice(0, 6) }))}
                placeholder="123456"
              />
            </label>
            <button className="primary-button" type="button" disabled={!/^\d{6}$/.test(auth.otp || "")} onClick={() => onVerifyOtp(auth.otp || "")}>
              Verify and sign in <span>→</span>
            </button>
            <button className="ghost-button" type="button" disabled={resendingOtp} onClick={resendOtp}>
              {resendingOtp ? "Sending…" : "Resend code"}
            </button>
            <button className="ghost-button" type="button" onClick={() => setAuth((current) => ({ ...current, challengeId: "", destination: "", otp: "" }))}>
              Back to sign in
            </button>
          </>
        ) : (
          <>
            <div>
              <div className="eyebrow">Welcome back</div>
              <h2>Sign in to your workspace</h2>
              <p className="muted-copy">Use your Pig World Smart account to continue.</p>
            </div>
            <label>
              Email address or phone
              <input
                type="text"
                required
                value={auth.email}
                onChange={(event) => setAuth((current) => ({ ...current, email: event.target.value }))}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <span className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={auth.password}
                  onChange={(event) => setAuth((current) => ({ ...current, password: event.target.value }))}
                  placeholder="Your password"
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((current) => !current)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {showPassword ? (
                      <><path d="M3 3l18 18" /><path d="M10.6 10.7a2 2 0 0 0 2.7 2.7" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7a16 16 0 0 1-3.1 4.4M6.2 6.2C4.3 7.5 3 9.5 2.5 12c1 2.5 4.5 7 9.5 7 1.1 0 2.1-.2 3-.6" /></>
                    ) : (
                      <><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="2.5" /></>
                    )}
                  </svg>
                </button>
              </span>
            </label>
            <label className="remember-me-option">
              <input
                type="checkbox"
                checked={Boolean(auth.rememberMe)}
                onChange={(event) => setAuth((current) => ({ ...current, rememberMe: event.target.checked }))}
              />
              Keep me signed in on this device
            </label>
            <button className="primary-button" type="submit">
              Continue <span>→</span>
            </button>
            <button className="forgot-password-link" type="button" onClick={() => setForgotMode(true)}>
              Forgot password?
            </button>
          </>
        )}
        <small className="login-help">
          Protected by your Pig World Smart account.
        </small>
      </form>
    </div>
  );
}
