'use server';

import {
  SignUpCommand,
  ResendConfirmationCodeCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { actionClient } from '@common/libs/libs';
import { signInValidationSchema, signUpValidationSchema } from '@repo/shared-libs';
import { AuthError, CredentialsSigninError } from '../exceptions/exceptions';
import { cognitoClient } from '../libs/cognito-client.lib';
import { signIn, signOut } from '../libs/next-auth.lib';
import { z } from 'zod';

export const signInAction = actionClient
  .metadata({ actionName: 'signInAction' })
  .schema(signInValidationSchema)
  .action(async (payload) => {
    try {
      const result = await signIn('credentials', payload);

      return result;
    } catch (error) {
      throw new CredentialsSigninError('Invalid credentials');
    }
  });

export const signOutAction = actionClient
  .metadata({ actionName: 'signOutAction' })
  .action(async () => {
    try {
      const result = await signOut();

      return result;
    } catch (error) {
      throw new AuthError('SignOut Error');
    }
  });

export const signUpAction = actionClient
  .metadata({ actionName: 'signUpAction' })
  .schema(signUpValidationSchema)
  .action(async (payload) => {
    try {
      const { email, password, dateOfBirth } = payload;

      const command = new SignUpCommand({
        ClientId: process.env.COGNITO_APP_CLIENT_ID!,
        Username: email,
        Password: password,
        UserAttributes: [
          {
            Name: 'email',
            Value: email,
          },
          {
            Name: 'birthdate',
            Value: dateOfBirth,
          },
        ],
      });

      const response = await cognitoClient.send(command);

      return {
        success: true,
        userSub: response.UserSub,
        email,
        codeDeliveryDetails: response.CodeDeliveryDetails,
      };
    } catch (error: any) {
      console.error('Sign up error:', error);

      // Handle specific Cognito errors
      if (error.name === 'UsernameExistsException') {
        throw new AuthError('An account with this email already exists');
      }
      if (error.name === 'InvalidPasswordException') {
        throw new AuthError('Password does not meet requirements');
      }
      if (error.name === 'InvalidParameterException') {
        throw new AuthError('Invalid registration parameters');
      }

      throw new AuthError('Registration failed. Please try again.');
    }
  });

const resendVerificationSchema = z.object({
  email: z.string().email(),
});

export const resendVerificationCodeAction = actionClient
  .metadata({ actionName: 'resendVerificationCodeAction' })
  .schema(resendVerificationSchema)
  .action(async (payload) => {
    try {
      const { email } = payload;

      const command = new ResendConfirmationCodeCommand({
        ClientId: process.env.COGNITO_APP_CLIENT_ID!,
        Username: email,
      });

      const response = await cognitoClient.send(command);

      return {
        success: true,
        codeDeliveryDetails: response.CodeDeliveryDetails,
      };
    } catch (error: any) {
      console.error('Resend verification code error:', error);

      if (error.name === 'UserNotFoundException') {
        throw new AuthError('User not found');
      }
      if (error.name === 'LimitExceededException') {
        throw new AuthError('Too many requests. Please try again later.');
      }

      throw new AuthError('Failed to resend verification code');
    }
  });
