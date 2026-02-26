const { Pool } = require('pg');
require('dotenv').config();

// Support both DATABASE_URL (for cloud providers like Render) and individual variables
let poolConfig;

if (process.env.DATABASE_URL) {
    // Use connection string directly (common for Render, Heroku, etc.)
    console.log('📡 Using DATABASE_URL for connection');
    poolConfig = {
        connectionString: process.env.DATABASE_URL,
        // Always enable SSL for cloud databases (Render requires SSL)
        ssl: { rejectUnauthorized: false },
    };
} else {
    // Use individual environment variables
    if (!process.env.DB_PASSWORD) {
        console.error('❌ Error: DB_PASSWORD is not set in .env file');
        console.error('Please create a .env file with your database credentials.');
        console.error('Alternatively, you can use DATABASE_URL for cloud databases like Render.com');
        process.exit(1);
    }

    const isCloudDB = process.env.DB_HOST && 
                      !process.env.DB_HOST.includes('localhost') && 
                      !process.env.DB_HOST.includes('127.0.0.1');

    console.log(`📡 Connecting to ${isCloudDB ? 'cloud' : 'local'} database: ${process.env.DB_HOST || 'localhost'}`);

    poolConfig = {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME || 'troviivibe_db',
        user: process.env.DB_USER || 'postgres',
        password: String(process.env.DB_PASSWORD),
        // For cloud databases (like Render), always enable SSL
        ssl: isCloudDB ? { rejectUnauthorized: false } : false,
    };
}

const pool = new Pool({
    ...poolConfig,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 30000, // Increased for cloud databases (30 seconds)
    // Add keep-alive settings for better connection stability
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
});

// Test connection
pool.on('connect', () => {
    console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('❌ Unexpected error on idle client', err);
    process.exit(-1);
});

// Helper function to execute queries with retry logic
const query = async (text, params, retries = 1) => {
    const start = Date.now();
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const res = await pool.query(text, params);
            const duration = Date.now() - start;
            if (process.env.NODE_ENV === 'development') {
                console.log('✅ Executed query', { 
                    duration: `${duration}ms`, 
                    rows: res.rowCount,
                    attempt: attempt + 1 
                });
            }
            return res;
        } catch (error) {
            const isLastAttempt = attempt === retries;
            
            // If it's a connection error and we have retries left, wait and retry
            if (!isLastAttempt && (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT' || error.code === 'ECONNREFUSED')) {
                console.warn(`⚠️  Connection error (attempt ${attempt + 1}/${retries + 1}), retrying...`);
                await new Promise(resolve => setTimeout(resolve, 2000 * (attempt + 1))); // Exponential backoff
                continue;
            }
            
            console.error('❌ Database query error:', {
                code: error.code,
                message: error.message,
                attempt: attempt + 1
            });
            
            // Provide helpful error messages
            if (error.code === 'ECONNRESET') {
                throw new Error('Database connection was reset. Check your database credentials and network connection.');
            } else if (error.code === 'ETIMEDOUT') {
                throw new Error('Database connection timeout. Check if the database is accessible and credentials are correct.');
            } else if (error.code === '28P01') {
                throw new Error('Database authentication failed. Check your username and password.');
            } else if (error.code === '3D000') {
                throw new Error('Database does not exist. Make sure the database name is correct.');
            }
            
            throw error;
        }
    }
};

module.exports = { pool, query };

