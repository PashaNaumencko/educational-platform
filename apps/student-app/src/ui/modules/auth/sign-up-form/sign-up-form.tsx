'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input, Checkbox, Divider } from '@nextui-org/react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  Loader2,
  Chrome,
} from 'lucide-react';
import Link from 'next/link';
import { signUpValidationSchema } from '@repo/shared-libs';
import { z } from 'zod';
import { PasswordStrengthIndicator } from '../password-strength-indicator/password-strength-indicator';

type SignUpFormData = z.infer<typeof signUpValidationSchema>;

interface SignUpFormProps {
  onSubmit: (data: SignUpFormData) => Promise<void>;
  onGoogleSignIn?: () => Promise<void>;
}

export function SignUpForm({ onSubmit, onGoogleSignIn }: SignUpFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpValidationSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      dateOfBirth: '',
      agreeToTerms: false,
    },
  });

  const password = watch('password');
  const dateOfBirth = watch('dateOfBirth');

  // Check if user is under 18 (COPPA detection)
  const isUnder18 = () => {
    if (!dateOfBirth) return false;
    const dob = new Date(dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < dob.getDate())
    ) {
      return age - 1 < 18;
    }
    return age < 18;
  };

  const handleFormSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    try {
      await onSubmit(data);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!onGoogleSignIn) return;
    setIsGoogleLoading(true);
    try {
      await onGoogleSignIn();
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
        {/* Email Input */}
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              type="email"
              label="Email"
              placeholder="your@email.com"
              startContent={<Mail className="h-5 w-5 text-gray-400" />}
              isInvalid={!!errors.email}
              errorMessage={errors.email?.message}
              classNames={{
                input: 'text-base',
                inputWrapper: 'h-12',
              }}
            />
          )}
        />

        {/* Password Input */}
        <div className="space-y-3">
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type={showPassword ? 'text' : 'password'}
                label="Password"
                placeholder="Enter your password"
                startContent={<Lock className="h-5 w-5 text-gray-400" />}
                endContent={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                }
                isInvalid={!!errors.password}
                errorMessage={errors.password?.message}
                classNames={{
                  input: 'text-base',
                  inputWrapper: 'h-12',
                }}
              />
            )}
          />

          {/* Password Strength Indicator */}
          <PasswordStrengthIndicator password={password} />
        </div>

        {/* Confirm Password Input */}
        <Controller
          name="confirmPassword"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              type={showConfirmPassword ? 'text' : 'password'}
              label="Confirm Password"
              placeholder="Re-enter your password"
              startContent={<Lock className="h-5 w-5 text-gray-400" />}
              endContent={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="focus:outline-none"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              }
              isInvalid={!!errors.confirmPassword}
              errorMessage={errors.confirmPassword?.message}
              classNames={{
                input: 'text-base',
                inputWrapper: 'h-12',
              }}
            />
          )}
        />

        {/* Date of Birth Input */}
        <div className="space-y-2">
          <Controller
            name="dateOfBirth"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="date"
                label="Date of Birth"
                placeholder="MM/DD/YYYY"
                startContent={<Calendar className="h-5 w-5 text-gray-400" />}
                isInvalid={!!errors.dateOfBirth}
                errorMessage={errors.dateOfBirth?.message}
                classNames={{
                  input: 'text-base',
                  inputWrapper: 'h-12',
                }}
              />
            )}
          />

          {isUnder18() && dateOfBirth && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-xs text-amber-800">
                <strong>Parental consent required:</strong> Users under 18 will
                need parent or guardian approval to complete registration.
              </p>
            </div>
          )}
        </div>

        {/* Terms and Conditions Checkbox */}
        <Controller
          name="agreeToTerms"
          control={control}
          render={({ field: { value, onChange, ...field } }) => (
            <div className="space-y-1">
              <Checkbox
                {...field}
                isSelected={value}
                onValueChange={onChange}
                size="sm"
                classNames={{
                  label: 'text-sm',
                }}
              >
                <span className="text-sm text-gray-700">
                  I agree to the{' '}
                  <Link
                    href="/terms"
                    className="text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link
                    href="/privacy"
                    className="text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Privacy Policy
                  </Link>
                </span>
              </Checkbox>
              {errors.agreeToTerms && (
                <p className="text-xs text-red-500 ml-7">
                  {errors.agreeToTerms.message}
                </p>
              )}
            </div>
          )}
        />

        {/* Submit Button */}
        <Button
          type="submit"
          color="primary"
          className="w-full h-12 text-base font-semibold"
          isLoading={isLoading}
          spinner={<Loader2 className="h-5 w-5 animate-spin" />}
        >
          Create Account
        </Button>

        {/* Divider */}
        <div className="relative">
          <Divider />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-sm text-gray-500">
            or continue with
          </span>
        </div>

        {/* Google Sign-In Button */}
        {onGoogleSignIn && (
          <Button
            type="button"
            variant="bordered"
            className="w-full h-12 text-base font-medium border-gray-300"
            startContent={
              isGoogleLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Chrome className="h-5 w-5" />
              )
            }
            onClick={handleGoogleSignIn}
            isDisabled={isGoogleLoading}
          >
            Sign up with Google
          </Button>
        )}

        {/* Sign In Link */}
        <div className="text-center pt-2">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              href="/auth/sign-in"
              className="text-indigo-600 hover:text-indigo-700 font-semibold"
            >
              Sign In
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
