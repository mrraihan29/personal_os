import { db } from '@/lib/db';
import { users, sessions, projects, tasks, finAccounts, finTransactions } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from '@/lib/security/password';

export const TestHelper = {
  // Clear all data from main tables (be careful - use test DB in real scenario)
  // For this simulated env, we assume a test DB or we are careful.
  // In a real execution, we would swap DATABASE_URL.
  async clearDb() {
    await db.delete(finTransactions);
    await db.delete(finAccounts);
    await db.delete(tasks);
    await db.delete(projects);
    await db.delete(sessions);
    await db.delete(users);
  },

  async createTestUser(email = 'test@example.com') {
    const passwordHash = await hashPassword('password123');
    const [user] = await db.insert(users).values({
      email,
      name: 'Test User',
      password_hash: passwordHash,
    }).returning();
    return user;
  },

  async createTestSession(userId: string) {
    // In tests, we mock getCurrentSession, but if we integrate deeply, we need this.
    // However, for Unit tests of Actions, we often MOCK the session retrieval.
    return {
      user: { id: userId, email: 'test@example.com', name: 'Test User' }
    };
  }
};
