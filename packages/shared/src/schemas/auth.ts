import { z } from 'zod';
import type { Language, Role } from '../enums';
import type { Permissions } from '../permissions';
import { normalizePhone } from '../phone';

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your email or mobile number'),
  password: z.string().min(1, 'Enter your password'),
  rememberMe: z.boolean().optional(),
});
export type LoginInput = z.infer<typeof loginSchema>;

/** Rules for new passwords (used when accepting an invite or resetting). */
export const passwordSchema = z
  .string()
  .min(8, 'At least 8 characters')
  .regex(/\d/, 'Include at least one number');

/** The user shape the API sends to the browser. Never includes the password hash. */
export interface AuthUserDto {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  permissions: Permissions;
  language: Language;
}

export type ParsedIdentifier = { kind: 'email' | 'phone'; value: string };

/** Turns what the person typed into a normalised email or E.164 phone, or null if neither fits. */
export function parseIdentifier(input: string): ParsedIdentifier | null {
  const value = input.trim();
  if (!value) return null;
  if (value.includes('@')) {
    const email = value.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { kind: 'email', value: email } : null;
  }
  const phone = normalizePhone(value);
  return phone ? { kind: 'phone', value: phone } : null;
}
