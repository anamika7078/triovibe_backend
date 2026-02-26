const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('🔍 Checking environment configuration...\n');

const requiredVars = [
    'DB_HOST',
    'DB_PORT',
    'DB_NAME',
    'DB_USER',
    'DB_PASSWORD',
    'JWT_SECRET',
];

const envPath = path.join(__dirname, '../.env');
const envExamplePath = path.join(__dirname, '../.env.example');

let missingVars = [];
let allGood = true;

// Check if .env file exists
if (!fs.existsSync(envPath)) {
    console.error('❌ .env file not found!');
    console.log(`\n📝 Please create a .env file in the Backend directory.`);
    
    if (fs.existsSync(envExamplePath)) {
        console.log(`\n💡 You can copy .env.example to .env:`);
        console.log(`   cp .env.example .env`);
    } else {
        console.log(`\n💡 Create a .env file with the following variables:`);
        console.log(`
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=troviivibe_db
DB_USER=postgres
DB_PASSWORD=your_password_here
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
FRONTEND_URL=http://localhost:3000
        `);
    }
    process.exit(1);
}

// Check each required variable
requiredVars.forEach(varName => {
    const value = process.env[varName];
    if (!value || value.trim() === '') {
        missingVars.push(varName);
        allGood = false;
        console.error(`❌ ${varName} is missing or empty`);
    } else if (varName === 'DB_PASSWORD') {
        // Check if password is the placeholder
        if (value === 'your_password' || value === 'your_password_here') {
            console.warn(`⚠️  ${varName} appears to be a placeholder. Please set your actual database password.`);
        } else {
            console.log(`✅ ${varName} is set`);
        }
    } else {
        console.log(`✅ ${varName} is set`);
    }
});

if (allGood && missingVars.length === 0) {
    console.log('\n✅ All required environment variables are configured!');
    console.log('\n📊 Configuration Summary:');
    console.log(`   Database: ${process.env.DB_NAME}@${process.env.DB_HOST}:${process.env.DB_PORT}`);
    console.log(`   User: ${process.env.DB_USER}`);
    console.log(`   Server Port: ${process.env.PORT || 5000}`);
    process.exit(0);
} else {
    console.error(`\n❌ Missing required variables: ${missingVars.join(', ')}`);
    console.log('\nPlease update your .env file with the missing variables.');
    process.exit(1);
}

