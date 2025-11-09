'use client';

import { useState, useEffect } from 'react';
import { Button } from '@nextui-org/react';
import { Mail, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface EmailVerificationProps {
  email: string;
  onResendEmail?: () => Promise<void>;
}

export function EmailVerification({
  email,
  onResendEmail,
}: EmailVerificationProps) {
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleResendEmail = async () => {
    if (!onResendEmail || !canResend) return;

    setIsResending(true);
    setResendSuccess(false);

    try {
      await onResendEmail();
      setResendSuccess(true);
      setCountdown(60);
      setCanResend(false);
    } catch (error) {
      console.error('Failed to resend email:', error);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto text-center space-y-8">
      {/* Animated Email Icon */}
      <div className="relative inline-flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-25" />
          <div className="relative bg-indigo-50 rounded-full p-6">
            <Mail className="h-16 w-16 text-indigo-600" />
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1">
              <CheckCircle2 className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Heading */}
      <div className="space-y-3">
        <h2 className="text-3xl font-bold text-gray-900">Check Your Email</h2>
        <p className="text-base text-gray-600">
          We sent a verification link to
        </p>
        <p className="text-base font-semibold text-indigo-600 break-all">
          {email}
        </p>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-xl p-6 space-y-4 text-left">
        <h3 className="font-semibold text-gray-900 text-sm">Next steps:</h3>
        <ol className="space-y-3 text-sm text-gray-700">
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
              1
            </span>
            <span>Click the verification link in the email to confirm your account</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
              2
            </span>
            <span>Once verified, you'll be redirected to complete your profile</span>
          </li>
        </ol>
      </div>

      {/* Resend Email Section */}
      <div className="space-y-4">
        <p className="text-sm text-gray-600">Didn't receive the email?</p>

        {resendSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
            <p className="text-sm text-emerald-800">
              Verification email sent successfully!
            </p>
          </div>
        )}

        <Button
          type="button"
          variant="flat"
          color="primary"
          className="w-full h-11"
          onClick={handleResendEmail}
          isDisabled={!canResend || isResending}
          startContent={
            isResending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : undefined
          }
        >
          {isResending
            ? 'Sending...'
            : canResend
              ? 'Resend Email'
              : `Resend in ${countdown}s`}
        </Button>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-left space-y-1">
          <p className="text-sm font-medium text-blue-900">
            Check your spam folder
          </p>
          <p className="text-xs text-blue-800">
            Sometimes our emails end up in spam. If you don't see it in your
            inbox, please check your spam or junk folder.
          </p>
        </div>
      </div>

      {/* Back to Sign In */}
      <div className="pt-4 border-t border-gray-200">
        <Link
          href="/auth/sign-in"
          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1"
        >
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
}
