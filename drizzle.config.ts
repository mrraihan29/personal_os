import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  // Schema files location
  schema: './src/lib/db/schema.ts',
  
  // Output directory for migrations
  out: './drizzle',
  
  // Database driver and dialect
  dialect: 'postgresql',
  
  // Database connection
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  
  // Verbose logging for development
  verbose: true,
  
  // Strict mode for safer migrations
  strict: true,
})
