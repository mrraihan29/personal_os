import { config } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

// Load environment variables from .env.local
config({ path: '.env.local' })

// Validate environment variable exists
if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL environment variable is not set. ' +
    'Please check your .env.local file.'
  )
}

export default defineConfig({
  // Schema files location
  schema: './src/lib/db/schema.ts',
  
  // Output directory for migrations
  out: './drizzle',
  
  // Database driver and dialect
  dialect: 'postgresql',
  
  // Database connection
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  
  // Verbose logging for development
  verbose: true,
  
  // Strict mode for safer migrations
  strict: true,
})
