const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// First check environment variables
try {
    execSync('node scripts/check-env.js', { stdio: 'inherit' });
} catch (error) {
    console.error('\n❌ Environment check failed. Please fix the issues above before running migrations.');
    process.exit(1);
}

const { query } = require('../database/db');

async function migrate() {
    try {
        console.log('\n🔄 Running database migrations...\n');
        
        const schemaPath = path.join(__dirname, '../database/schema.sql');
        let schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Remove comment lines (lines starting with --)
        schema = schema
            .split('\n')
            .filter(line => {
                const trimmed = line.trim();
                return trimmed && !trimmed.startsWith('--');
            })
            .join('\n');
        
        // Execute statements one by one
        const statements = [];
        let currentStatement = '';
        let inString = false;
        let stringChar = '';
        
        for (let i = 0; i < schema.length; i++) {
            const char = schema[i];
            const nextChar = schema[i + 1];
            
            // Track string literals
            if ((char === "'" || char === '"') && (i === 0 || schema[i - 1] !== '\\')) {
                if (!inString) {
                    inString = true;
                    stringChar = char;
                } else if (char === stringChar) {
                    inString = false;
                    stringChar = '';
                }
            }
            
            currentStatement += char;
            
            // If we hit a semicolon outside of a string, it's the end of a statement
            if (char === ';' && !inString) {
                const statement = currentStatement.trim();
                if (statement && statement !== ';') {
                    statements.push(statement);
                }
                currentStatement = '';
            }
        }
        
        // Add any remaining statement
        if (currentStatement.trim()) {
            statements.push(currentStatement.trim());
        }
        
        console.log(`📝 Found ${statements.length} statements to execute\n`);
        
        // Execute each statement sequentially
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (!statement || statement === ';') continue;
            
            try {
                // Get statement type for logging
                const statementType = statement.split(/\s+/)[0].toUpperCase();
                const preview = statement.substring(0, 60).replace(/\s+/g, ' ').trim();
                console.log(`⏳ [${i + 1}/${statements.length}] ${statementType}...`);
                
                await query(statement);
                
                console.log(`✅ [${i + 1}/${statements.length}] Completed\n`);
            } catch (error) {
                // If table/index already exists, that's okay
                if (error.code === '42P07' || error.code === '42710' || 
                    error.message.includes('already exists') ||
                    error.message.includes('duplicate key value')) {
                    console.log(`⚠️  [${i + 1}/${statements.length}] Skipped (already exists)\n`);
                    continue;
                }
                
                // Log error details
                console.error(`\n❌ Error in statement ${i + 1}:`);
                console.error(`   Code: ${error.code}`);
                console.error(`   Message: ${error.message}`);
                console.error(`\n   Statement preview: ${statement.substring(0, 100)}...\n`);
                throw error;
            }
        }
        
        console.log('\n✅ Database migrations completed successfully');
        console.log('\n📊 Verifying tables...');
        
        // Verify tables were created
        const tablesResult = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('admin_users', 'contact_submissions')
            ORDER BY table_name
        `);
        
        if (tablesResult.rows.length === 2) {
            console.log('✅ All tables created successfully:');
            tablesResult.rows.forEach(row => {
                console.log(`   - ${row.table_name}`);
            });
        } else {
            console.log(`⚠️  Found ${tablesResult.rows.length}/2 tables`);
            tablesResult.rows.forEach(row => {
                console.log(`   - ${row.table_name}`);
            });
        }
        
        // Verify indexes
        const indexesResult = await query(`
            SELECT indexname 
            FROM pg_indexes 
            WHERE schemaname = 'public' 
            AND tablename = 'contact_submissions'
        `);
        
        if (indexesResult.rows.length > 0) {
            console.log(`\n✅ Created ${indexesResult.rows.length} index(es) on contact_submissions`);
        }
        
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Migration failed:', error.message);
        if (error.code === '42P01') {
            console.error('\n💡 Tip: A table or relation is missing.');
            console.error('   This might mean a previous statement failed.');
            console.error('   Try running the migration again.');
        } else if (error.message.includes('password')) {
            console.error('\n💡 Tip: Make sure your DB_PASSWORD in .env is set correctly.');
            console.error('   The password should be a string value, not empty.');
        } else if (error.code === '28P01') {
            console.error('\n💡 Tip: Database authentication failed.');
            console.error('   Check your database credentials in .env file.');
        }
        process.exit(1);
    }
}

migrate();

