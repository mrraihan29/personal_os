import { describe, it, expect } from 'vitest';
import { encrypt, decrypt, encryptAmount, decryptAmount } from '@/lib/security/encryption';

// Set test env variable if not present (though setup.ts should handle it)
process.env.ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || '0000000000000000000000000000000000000000000000000000000000000000'; // 32 bytes hex

describe('Encryption Service', () => {
  describe('Basic Encryption', () => {
    it('should encrypt and decrypt string correctly', () => {
      const original = 'Secret Financial Data';
      const encrypted = encrypt(original);
      
      expect(encrypted).not.toBe(original);
      expect(encrypted).not.toBe('');
      
      const decrypted = decrypt(encrypted);
      expect(decrypted).toBe(original);
    });

    it('should produce different outputs for same input (random IV)', () => {
      const text = 'Same Text';
      const enc1 = encrypt(text);
      const enc2 = encrypt(text);
      
      expect(enc1).not.toBe(enc2);
      expect(decrypt(enc1)).toBe(text);
      expect(decrypt(enc2)).toBe(text);
    });
  });

  describe('Amount Encryption', () => {
    it('should encrypt numbers correctly', () => {
      const amount = 500000;
      const encrypted = encryptAmount(amount);
      const decrypted = decryptAmount(encrypted);
      
      expect(decrypted).toBe(amount);
      expect(typeof decrypted).toBe('number');
    });

    it('should handle zero and negative values', () => {
      expect(decryptAmount(encryptAmount(0))).toBe(0);
      expect(decryptAmount(encryptAmount(-12345))).toBe(-12345);
    });
  });
});
