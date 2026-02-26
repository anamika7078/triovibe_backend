require('dotenv').config();
const { query } = require('../database/db');

async function testConnection() {
    try {
        console.log('🔍 Testing database connection...\n');
        
        // Test simple query
        const result = await query('SELECT NOW() as current_time, version() as version');
        
        console.log('✅ Connection successful!');
        console.log('\n📊 Database Info:');
        console.log(`   Current Time: ${result.rows[0].current_time}`);
        console.log(`   PostgreSQL Version: ${result.rows[0].version.split(' ')[0]} ${result.rows[0].version.split(' ')[1]}`);
        
        // Check if tables exist
        const tablesResult = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name
        `);
        
        if (tablesResult.rows.length > 0) {
            console.log('\n📋 Existing Tables:');
            tablesResult.rows.forEach(row => {
                console.log(`   - ${row.table_name}`);
            });
        } else {
            console.log('\n⚠️  No tables found. Run migrations: npm run migrate');
        }
        
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Connection failed:', error.message);
        console.error('\n💡 Troubleshooting:');
        console.error('   1. Check your .env file has correct database credentials');
        console.error('   2. For Render.com, use the External Database URL');
        console.error('   3. Make sure the database is accessible from your network');
        console.error('   4. Verify SSL settings for cloud databases');
        process.exit(1);
    }
}

testConnection();

