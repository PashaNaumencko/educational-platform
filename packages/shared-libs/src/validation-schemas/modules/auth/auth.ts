import z from 'zod';

export const signInValidationSchema = z.object({
  email: z.string().email({ message: 'Please enter correct email.' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters.' })
    .regex(/^(?=.*[a-z])+$/, {
      message: 'Password must contains at least one lowercase letter.',
    })
    .regex(/^(?=.*[A-Z])+$/, {
      message: 'Password must contains at least one uppercase letter.',
    })
    .regex(/^(?=.*\d)$/, {
      message: 'Password must contains at least one digit.',
    }),
});

export const signUpValidationSchema = z
  .object({
    email: z.string().email({ message: 'Please enter a valid email address.' }),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters.' })
      .regex(/^(?=.*[a-z])/, {
        message: 'Password must contain at least one lowercase letter.',
      })
      .regex(/^(?=.*[A-Z])/, {
        message: 'Password must contain at least one uppercase letter.',
      })
      .regex(/^(?=.*\d)/, {
        message: 'Password must contain at least one number.',
      })
      .regex(/^(?=.*[@$!%*?&])/, {
        message: 'Password must contain at least one special character.',
      }),
    confirmPassword: z.string(),
    dateOfBirth: z
      .string()
      .min(1, { message: 'Date of birth is required.' })
      .refine(
        (date) => {
          const parsed = new Date(date);
          return !isNaN(parsed.getTime());
        },
        { message: 'Please enter a valid date.' }
      ),
    agreeToTerms: z.boolean().refine((val) => val === true, {
      message: 'You must agree to the terms and conditions.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });
