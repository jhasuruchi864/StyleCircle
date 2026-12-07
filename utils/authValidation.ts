export interface LoginFormValues {
  email: string;
  password: string;
}

export interface SignUpFormValues {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export interface ForgotPasswordFormValues {
  email: string;
}

export type ValidationErrors<T extends object> = Partial<Record<keyof T, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._]{3,24}$/;

/**
 * Normalizes a user-typed email address for validation and future API submission.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Strips leading '@' and whitespace from a username handle.
 */
export function normalizeUsername(username: string): string {
  return username.trim().replace(/^@+/, '').toLowerCase();
}

export function validateEmail(email: string): string | undefined {
  const cleaned = email.trim();
  if (!cleaned) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_REGEX.test(cleaned)) {
    return 'Please enter a valid email address.';
  }
  return undefined;
}

export function validateLoginForm(
  values: LoginFormValues,
): ValidationErrors<LoginFormValues> {
  const errors: ValidationErrors<LoginFormValues> = {};

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!values.password) {
    errors.password = 'Please enter your password.';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

export function validateSignUpForm(
  values: SignUpFormValues,
): ValidationErrors<SignUpFormValues> {
  const errors: ValidationErrors<SignUpFormValues> = {};

  const trimmedName = values.fullName.trim();
  if (!trimmedName) {
    errors.fullName = 'Please enter your full name.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const cleanedUsername = normalizeUsername(values.username);
  if (!cleanedUsername) {
    errors.username = 'Please choose a username.';
  } else if (cleanedUsername.length < 3) {
    errors.username = 'Username must be at least 3 characters.';
  } else if (!USERNAME_REGEX.test(cleanedUsername)) {
    errors.username =
      'Use letters, numbers, dots, or underscores only (max 24 chars).';
  }

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!values.password) {
    errors.password = 'Please create a password.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = 'Include at least one letter and one number.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms =
      'Please accept the Terms & Conditions to continue.';
  }

  return errors;
}

export function validateForgotPasswordForm(
  values: ForgotPasswordFormValues,
): ValidationErrors<ForgotPasswordFormValues> {
  const errors: ValidationErrors<ForgotPasswordFormValues> = {};
  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }
  return errors;
}

export function hasValidationErrors<T extends object>(
  errors: ValidationErrors<T>,
): boolean {
  return Object.values(errors).some(Boolean);
}
