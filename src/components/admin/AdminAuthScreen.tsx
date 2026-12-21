import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { RoyalLogo } from '../RoyalLogo';

interface AdminAuthScreenProps {
  onBackToWebsite: () => void;
}

export const AdminAuthScreen: React.FC<AdminAuthScreenProps> = ({
  onBackToWebsite,
}) => {
  const {
    adminStatus,
    pendingOtpChallenge,
    setupAdmin,
    loginAdmin,
    requestEmailOtpLogin,
    verifyEmailOtp,
    resendEmailOtp,
    cancelOtpChallenge,
  } = useCms();

  const isSetupMode = !adminStatus.configured;

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const trimmedId = userId.trim();
    if (!trimmedId || !password) {
      setError('Please enter both User ID and Password.');
      return;
    }

    if (isSetupMode) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSetupMode) {
        await setupAdmin(trimmedId, password);
      } else {
        await loginAdmin(trimmedId, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailOtpLoginRequest = async () => {
    setError(null);
    setInfoMessage(null);
    const trimmedId = userId.trim();
    if (!trimmedId) {
      setError('Enter your Admin User ID above to receive a passcode via email.');
      return;
    }
    setSubmitting(true);
    try {
      await requestEmailOtpLogin(trimmedId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not send email passcode.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    const cleanOtp = otpCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Please enter the 6-digit verification passcode from your email.');
      return;
    }
    setSubmitting(true);
    try {
      await verifyEmailOtp(cleanOtp);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Incorrect verification passcode.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setInfoMessage(null);
    setResending(true);
    try {
      await resendEmailOtp();
      setInfoMessage('A fresh 6-digit passcode has been emailed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend passcode.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md">
        <button
          type="button"
          onClick={onBackToWebsite}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400 hover:text-[#FFC928] mb-6 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Website</span>
        </button>

        <div className="bg-[#141414] border border-white/15 rounded-sm overflow-hidden shadow-2xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#D62828] via-[#FFC928] to-[#D62828]" />

          <div className="p-7 sm:p-9">
            <div className="flex items-center gap-3.5 mb-6">
              <RoyalLogo className="w-11 h-11 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#FFC928] uppercase">
                  {pendingOtpChallenge
                    ? 'STEP 2 · EMAIL VERIFICATION'
                    : isSetupMode
                      ? 'FIRST-TIME ADMIN SETUP'
                      : 'SECURE ADMIN PORTAL'}
                </p>
                <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  ROYAL FITNESS CMS
                </h1>
              </div>
            </div>

            {pendingOtpChallenge ? (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="p-4 bg-[#0b0b0b] border border-[#FFC928]/40 rounded-sm flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#FFC928] shrink-0 mt-0.5" />
                  <div className="text-xs text-neutral-300 leading-relaxed">
                    <p className="font-semibold text-white mb-0.5">
                      6-Digit Passcode Sent to Email
                    </p>
                    <p>
                      Check{' '}
                      <span className="text-[#FFC928] font-semibold">
                        {pendingOtpChallenge.maskedEmail}
                      </span>{' '}
                      for your one-time passcode to unlock Admin editing.
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-email-otp"
                    className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5"
                  >
                    Email Verification Passcode *
                  </label>
                  <input
                    id="admin-email-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="w-full bg-[#080808] border border-white/15 focus:border-[#FFC928] rounded-sm px-4 py-3 text-center font-display text-2xl font-bold tracking-[0.45em] text-[#FFC928] placeholder:text-neutral-600 placeholder:text-sm placeholder:tracking-normal focus:outline-none tabular-nums"
                  />
                </div>

                {infoMessage && (
                  <p className="text-xs text-emerald-400">{infoMessage}</p>
                )}

                {error && (
                  <div
                    role="alert"
                    className="p-3 bg-[#D62828]/15 border border-[#D62828]/60 rounded-sm text-xs text-[#ffb3b3]"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#FFC928] hover:brightness-110 text-[#080808] font-display font-bold tracking-wider uppercase text-sm py-3.5 rounded-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Verifying...' : 'Verify & Unlock Admin Panel'}
                </button>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    disabled={resending}
                    onClick={() => void handleResendOtp()}
                    className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-[#FFC928] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{resending ? 'Sending...' : 'Resend Email Code'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOtpCode('');
                      setError(null);
                      setInfoMessage(null);
                      cancelOtpChallenge();
                    }}
                    className="text-neutral-400 hover:text-white cursor-pointer"
                  >
                    Change Login
                  </button>
                </div>
              </form>
            ) : (
              <>
                {adminStatus.emailConfigured ? (
                  <div className="mb-5 p-3.5 bg-[#0b0b0b] border border-emerald-500/35 rounded-sm flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Email Security Lock is active: a 6-digit passcode will be
                      emailed to{' '}
                      <span className="text-white font-semibold">
                        {adminStatus.maskedNotifyEmail}
                      </span>{' '}
                      before editing is allowed.
                    </p>
                  </div>
                ) : (
                  <div className="mb-5 p-3.5 bg-[#0b0b0b] border border-[#FFC928]/40 rounded-sm flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-[#FFC928] shrink-0 mt-0.5" />
                    <div className="text-xs text-neutral-300 leading-relaxed space-y-1">
                      <p className="font-semibold text-[#FFC928]">
                        Email OTP Setup Needed
                      </p>
                      <p>
                        To send verification passcodes to{' '}
                        <span className="text-white font-medium">
                          {adminStatus.maskedNotifyEmail}
                        </span>{' '}
                        on every edit login, add{' '}
                        <code className="text-[#FFC928]">SMTP_PASS</code> (Gmail
                        App Password) in AI Studio Secrets.
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-user-id"
                      className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5"
                    >
                      Admin User ID
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-user-id"
                        type="text"
                        autoComplete="username"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder="e.g. royalfitness_admin"
                        className="w-full bg-[#080808] border border-white/15 focus:border-[#FFC928] rounded-sm pl-10 pr-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={
                          isSetupMode ? 'new-password' : 'current-password'
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          isSetupMode
                            ? 'Minimum 8 characters'
                            : 'Enter admin password'
                        }
                        className="w-full bg-[#080808] border border-white/15 focus:border-[#FFC928] rounded-sm pl-10 pr-11 py-3 text-sm text-white placeholder:text-neutral-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isSetupMode && (
                    <div>
                      <label
                        htmlFor="admin-confirm-password"
                        className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5"
                      >
                        Confirm Password
                      </label>
                      <input
                        id="admin-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full bg-[#080808] border border-white/15 focus:border-[#FFC928] rounded-sm px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:outline-none"
                      />
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="p-3 bg-[#D62828]/15 border border-[#D62828]/60 rounded-sm text-xs text-[#ffb3b3]"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#FFC928] hover:brightness-110 text-[#080808] font-display font-bold tracking-wider uppercase text-sm py-3.5 rounded-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    {submitting
                      ? 'Please wait...'
                      : isSetupMode
                        ? 'Create Admin Account & Enter'
                        : adminStatus.emailConfigured
                          ? 'Verify Password & Send Email Code'
                          : 'Login to Admin Panel'}
                  </button>

                  {!isSetupMode && adminStatus.emailConfigured && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleEmailOtpLoginRequest()}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#1c1c1c] hover:bg-[#262626] text-neutral-200 border border-white/15 rounded-sm py-2.5 px-4 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#FFC928]" />
                      <span>Send One-Time Passcode Only to Email</span>
                    </button>
                  )}
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
