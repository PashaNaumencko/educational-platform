'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { GraduationCap } from 'lucide-react';
import { SignUpForm, EmailVerification } from '@ui/modules/auth/auth';
import {
  signUpAction,
  resendVerificationCodeAction,
} from '@modules/auth/auth';
import { z } from 'zod';
import { signUpValidationSchema } from '@repo/shared-libs';
import { useAction } from 'next-safe-action/hooks';

type SignUpFormData = z.infer<typeof signUpValidationSchema>;

export default function SignUpPage() {
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const signUpActionHook = useAction(signUpAction, {
    onSuccess: (result) => {
      if (result.data?.success) {
        setRegisteredEmail(result.data.email);
        setError(null);
      }
    },
    onError: (err) => {
      setError(err.error.serverError || 'Registration failed. Please try again.');
    },
  });

  const resendCodeActionHook = useAction(resendVerificationCodeAction);

  const handleSignUp = (data: SignUpFormData) => {
    setError(null);
    signUpActionHook.execute(data);
  };

  const handleResendEmail = () => {
    if (!registeredEmail) return;
    resendCodeActionHook.execute({ email: registeredEmail });
  };

  const handleGoogleSignIn = async () => {
    // TODO: Implement Google OAuth sign-in
    console.log('Google sign-in clicked');
  };

  // Show email verification screen if registration was successful
  if (registeredEmail) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <EmailVerification
            email={registeredEmail}
            onResendEmail={handleResendEmail}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Left Side - Form */}
        <div className="flex-1 flex items-center justify-center p-6 md:p-12">
          <div className="w-full max-w-md">
            {/* Logo and Header */}
            <div className="text-center mb-8 space-y-4">
              <div className="flex justify-center">
                <div className="bg-indigo-600 rounded-2xl p-3 shadow-lg">
                  <GraduationCap className="h-10 w-10 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  Start Your Learning Journey
                </h1>
                <p className="text-base text-gray-600">
                  Join thousands of students learning with expert tutors
                </p>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Sign Up Form */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <SignUpForm
                onSubmit={handleSignUp}
                onGoogleSignIn={handleGoogleSignIn}
              />
            </div>
          </div>
        </div>

        {/* Right Side - Decorative Image/Illustration */}
        <div className="hidden lg:flex flex-1 bg-gradient-to-br from-indigo-600 to-violet-600 items-center justify-center p-12 relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/3 translate-y-1/3" />
          </div>

          {/* Content */}
          <div className="relative z-10 text-white space-y-8 max-w-lg">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold leading-tight">
                Learn from the best tutors worldwide
              </h2>
              <p className="text-xl text-indigo-100">
                Connect with expert tutors, schedule sessions, and achieve your
                learning goals.
              </p>
            </div>

            {/* Features List */}
            <div className="space-y-4 pt-8">
              {[
                'Find tutors for any subject',
                'Flexible scheduling to fit your needs',
                'Track your progress and achievements',
                'Safe and secure learning environment',
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <span className="text-lg text-indigo-50">{feature}</span>
                </div>
              ))}
            </div>

            {/* Placeholder for illustration */}
            <div className="pt-8">
              <div className="bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20 p-8 text-center">
                <p className="text-indigo-100 text-sm italic">
                  Education illustration placeholder
                  <br />
                  (Students with books/laptops)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
