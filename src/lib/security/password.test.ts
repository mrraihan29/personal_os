import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '@/lib/security/password';

describe('Password Security Service', () => {
  describe('hashPassword', () => {
    it('should hash a valid password', async () => {
      const password = 'mySecurePassword123!';
      const hash = await hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash.length).toBeGreaterThan(20);
      expect(hash).not.toBe(password); // Should definitely not match plain text
    });

    it('should throw error for short password', async () => {
      await expect(hashPassword('short')).rejects.toThrow('Password must be at least 8 characters');
    });

    it('should throw error for empty password', async () => {
      await expect(hashPassword('')).rejects.toThrow();
    });
  });

  describe('verifyPassword', () => {
    it('should return true for correct password', async () => {
      const password = 'correct-password';
      const hash = await hashPassword(password);
      
      const isValid = await verifyPassword(password, hash);
      expect(isValid).toBe(true);
    });

    it('should return false for wrong password', async () => {
      const password = 'correct-password';
      const wrongPassword = 'wrong-password';
      const hash = await hashPassword(password);
      
      const isValid = await verifyPassword(wrongPassword, hash);
      expect(isValid).toBe(false);
    });

    it('should return false for empty/null inputs', async () => {
      expect(await verifyPassword('', 'hash')).toBe(false);
      expect(await verifyPassword('pass', '')).toBe(false);
    });
  });
});
