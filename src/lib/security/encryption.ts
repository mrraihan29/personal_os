/**
 * Encryption Service
 * 
 * AES-256-GCM encryption for sensitive financial data.
 * Per Phase 4 Implementation Plan - Section 8.1
 */

import { randomBytes, createCipheriv, createDecipheriv } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96 bits for GCM
const TAG_LENGTH = 16; // 128 bits auth tag

/**
 * Get encryption key from environment
 * Key must be 32 bytes (256 bits)
 */
function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error('ENCRYPTION_KEY environment variable is not set');
  }
  
  // Key should be a hex string (64 characters = 32 bytes)
  const keyBuffer = Buffer.from(key, 'hex');
  if (keyBuffer.length !== 32) {
    throw new Error('ENCRYPTION_KEY must be 32 bytes (64 hex characters)');
  }
  
  return keyBuffer;
}

/**
 * Encrypt a string using AES-256-GCM
 * Returns base64 encoded string: iv (12) + tag (16) + encrypted data
 */
export function encrypt(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = randomBytes(IV_LENGTH);
  
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  
  const tag = cipher.getAuthTag();
  
  // Combine: iv + tag + encrypted and encode as base64
  const combined = Buffer.concat([iv, tag, encrypted]);
  return combined.toString('base64');
}

/**
 * Decrypt a base64 encoded string encrypted with encrypt()
 */
export function decrypt(base64Data: string): string {
  const key = getEncryptionKey();
  const combined = Buffer.from(base64Data, 'base64');
  
  // Extract components
  const iv = combined.subarray(0, IV_LENGTH);
  const tag = combined.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const encrypted = combined.subarray(IV_LENGTH + TAG_LENGTH);
  
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  
  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  
  return decrypted.toString('utf8');
}

/**
 * Encrypt a number (amount in cents)
 */
export function encryptAmount(amount: number): string {
  return encrypt(amount.toString());
}

/**
 * Decrypt an amount
 */
export function decryptAmount(encrypted: string): number {
  const decrypted = decrypt(encrypted);
  return parseInt(decrypted, 10);
}

/**
 * Generate a new encryption key (run this command in terminal)
 * node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
 */
export function generateEncryptionKey(): string {
  return randomBytes(32).toString('hex');
}
