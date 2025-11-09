'use client';

import { useMemo } from 'react';
import { Progress } from '@nextui-org/react';
import { Check, X } from 'lucide-react';

interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
}

const requirements: PasswordRequirement[] = [
  {
    label: '8+ characters',
    test: (pwd) => pwd.length >= 8,
  },
  {
    label: 'One uppercase letter',
    test: (pwd) => /[A-Z]/.test(pwd),
  },
  {
    label: 'One number',
    test: (pwd) => /\d/.test(pwd),
  },
  {
    label: 'One special character',
    test: (pwd) => /[@$!%*?&]/.test(pwd),
  },
];

interface PasswordStrengthIndicatorProps {
  password: string;
}

export function PasswordStrengthIndicator({
  password,
}: PasswordStrengthIndicatorProps) {
  const strength = useMemo(() => {
    if (!password) return { value: 0, label: '', color: 'default' as const };

    const passed = requirements.filter((req) => req.test(password)).length;
    const percentage = (passed / requirements.length) * 100;

    if (percentage === 100) {
      return { value: 100, label: 'Strong', color: 'success' as const };
    }
    if (percentage >= 75) {
      return { value: 75, label: 'Good', color: 'warning' as const };
    }
    if (percentage >= 50) {
      return { value: 50, label: 'Fair', color: 'warning' as const };
    }
    return { value: 25, label: 'Weak', color: 'danger' as const };
  }, [password]);

  if (!password) return null;

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-600">
            Password strength
          </span>
          <span
            className={`text-xs font-semibold ${
              strength.color === 'success'
                ? 'text-emerald-600'
                : strength.color === 'warning'
                  ? 'text-amber-600'
                  : 'text-red-600'
            }`}
          >
            {strength.label}
          </span>
        </div>
        <Progress
          value={strength.value}
          color={strength.color}
          size="sm"
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        {requirements.map((req, index) => {
          const passed = req.test(password);
          return (
            <div key={index} className="flex items-center gap-2">
              {passed ? (
                <Check className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              ) : (
                <X className="h-4 w-4 text-gray-300 flex-shrink-0" />
              )}
              <span
                className={`text-xs ${
                  passed ? 'text-emerald-700' : 'text-gray-500'
                }`}
              >
                {req.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
