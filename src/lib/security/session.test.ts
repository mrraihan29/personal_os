import { describe, it, expect, vi } from 'vitest';
import { generateSessionToken, hashSessionToken, validateSession } from '@/lib/security/session';
import { db } from '@/lib/db';

// Mock DB interactions for validateSession
vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
  },
}));

describe('Session Security Service', () => {
  describe('generateSessionToken', () => {
    it('should generate a 64-character hex string', () => {
      const token = generateSessionToken();
      expect(token).toHaveLength(64);
      expect(token).toMatch(/^[0-9a-f]+$/);
    });

    it('should generate unique tokens', () => {
      const t1 = generateSessionToken();
      const t2 = generateSessionToken();
      expect(t1).not.toBe(t2);
    });
  });

  describe('hashSessionToken', () => {
    it('should generate a SHA-256 hash', () => {
      const token = 'my-token';
      const hash = hashSessionToken(token);
      expect(hash).toHaveLength(64); // SHA-256 hex is 64 chars
    });

    it('should be deterministic', () => {
      expect(hashSessionToken('abc')).toBe(hashSessionToken('abc'));
    });
  });

  describe('validateSession (Mocked)', () => {
    it('should return null for empty token', async () => {
      expect(await validateSession('')).toBeNull();
    });

    // We can add deeper mock tests here, but testing pure logic is the priority for Unit Tests
  });
});
