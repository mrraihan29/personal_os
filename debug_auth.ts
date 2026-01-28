
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  const fs = await import('fs');
  const log = (msg: string) => fs.appendFileSync('debug_output.txt', msg + '\n');
  fs.writeFileSync('debug_output.txt', '--- Debug Output ---\n');

  const { register, login } = await import('./src/modules/auth/actions');
  const { db } = await import('./src/lib/db');
  const { sql } = await import('drizzle-orm');
  
  // Emergency Schema Fix
  try {
    log('Applying Schema Fix...');
    await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "avatar_url" text`);
    log('Schema Fix Applied');
  } catch (e: any) {
    log('Schema Fix Error (might exist): ' + e.message);
  }

  // Test Register
  log('\n1. Testing Register...');
  try {
    const regResult = await register({
      name: 'Debug User File',
      email: 'debug_file_' + Date.now() + '@example.com',
      password: 'Password123!',
    });
    log('Register Result: ' + JSON.stringify(regResult, null, 2));
  } catch (e: any) {
    log('Register CRASH: ' + JSON.stringify(e, Object.getOwnPropertyNames(e), 2));
  }

  // Check users
  try {
     const { db } = await import('./src/lib/db');
     const { users } = await import('./src/lib/db/schema');
     const found = await db.select().from(users).limit(10);
     log('DEBUG: Users count: ' + found.length);
  } catch(e: any) { log("DB Query failed:Full Error: " + JSON.stringify(e, Object.getOwnPropertyNames(e), 2)); }
}

main().catch(console.error);
