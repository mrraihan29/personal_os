/**
 * Database Connection
 * 
 * Establishes connection to PostgreSQL using Drizzle ORM.
 * Uses environment variable DATABASE_URL for connection string.
 * 
 * @module lib/db
 * @see Phase 4 Implementation Plan - Section 3.1
 */

import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import * as auth from './schema/auth'
import * as projects from './schema/projects'
import * as knowledge from './schema/knowledge'
import * as finance from './schema/finance'
import * as todos from './schema/todos'

// Validate environment variable exists
if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL environment variable is not set. ' +
    'Please check your .env.local file.'
  )
}

// Create PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Connection pool settings for optimal performance
  max: 10,           // Maximum connections in pool
  idleTimeoutMillis: 30000,  // Close idle connections after 30s
  connectionTimeoutMillis: 2000,  // Timeout for new connections
})

// Export Drizzle database instance with all schemas
export const db = drizzle(pool, {
  schema: {
    ...auth,
    ...projects,
    ...knowledge,
    ...finance,
    ...todos,
  },
})

// Export pool for manual queries if needed
export { pool }

// Export types
export type Database = typeof db
