/**
 * Password Security Service
 * 
 * Uses Argon2id for password hashing with secure parameters.
 * Argon2id combines Argon2i (side-channel resistance) and Argon2d (GPU cracking resistance).
 * 
 * Parameters per Phase 4 Security Spec:
 * - Memory: 64 MB (65536 KB)
 * - Iterations: 3
 * - Parallelism: 1
 */

import argon2 from 'argon2';

// Security parameters matching OWASP recommendations for Argon2id
const ARGON2_OPTIONS: argon2.Options = {
  type: argon2.argon2id,
  memoryCost: 65536, // 64 MB
  timeCost: 3,       // 3 iterations
  parallelism: 1,    // Single thread (can be increased on high-core servers)
  hashLength: 32,    // 256-bit hash
};

/**
 * Hash a password using Argon2id
 * 
 * @param password - Plain text password to hash
 * @returns Hashed password string (includes salt, params, and hash)
 * @throws Error if hashing fails
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }

  return argon2.hash(password, ARGON2_OPTIONS);
}

/**
 * Verify a password against a stored hash
 * 
 * @param password - Plain text password to verify
 * @param hash - Stored Argon2id hash string
 * @returns true if password matches, false otherwise
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!password || !hash) {
    return false;
  }

  try {
    return await argon2.verify(hash, password);
  } catch {
    // Invalid hash format or other error
    return false;
  }
}
