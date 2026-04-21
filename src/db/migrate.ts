import { migrate } from 'drizzle-orm/mysql2/migrator'
import { db } from './index'

await migrate(db, { migrationsFolder: './drizzle' })
console.log('Migration complete')
process.exit(0)
