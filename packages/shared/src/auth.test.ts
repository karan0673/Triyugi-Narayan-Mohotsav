import { describe, expect, it } from 'vitest';
import { parseIdentifier, passwordSchema } from './schemas/auth';

describe('parseIdentifier', () => {
  it('lowercases emails', () => {
    expect(parseIdentifier('  Admin@Example.COM ')).toEqual({ kind: 'email', value: 'admin@example.com' });
  });
  it('normalises Indian mobile numbers to E.164', () => {
    expect(parseIdentifier('9876543210')).toEqual({ kind: 'phone', value: '+919876543210' });
  });
  it('rejects nonsense', () => {
    expect(parseIdentifier('not a contact')).toBeNull();
  });
});

describe('passwordSchema', () => {
  it('requires 8 characters and a number', () => {
    expect(passwordSchema.safeParse('short1').success).toBe(false);
    expect(passwordSchema.safeParse('longenough').success).toBe(false);
    expect(passwordSchema.safeParse('longenough1').success).toBe(true);
  });
});
