# Quick Setup for Render.com Database

## Step 1: Update Your .env File

Open `Backend/.env` and replace the database configuration with your Render database credentials.

### Option A: Use DATABASE_URL (Recommended)

Copy the **External Database URL** from your Render dashboard and add it to `.env`:

```env
PORT=5000
NODE_ENV=development

# Use the External Database URL from Render dashboard
DATABASE_URL=postgresql://troviivibe_db_user:hs3snXRy19KqXvRewsEIzrr96mtYYTi3@dpg-d6ftpvjuibrs739bf9gg-a:5432/troviivibe_db

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
FRONTEND_URL=http://localhost:3000
```

### Option B: Use Individual Variables

```env
PORT=5000
NODE_ENV=development

DB_HOST=dpg-d6ftpvjuibrs739bf9gg-a
DB_PORT=5432
DB_NAME=troviivibe_db
DB_USER=troviivibe_db_user
DB_PASSWORD=hs3snXRy19KqXvRewsEIzrr96mtYYTi3

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
FRONTEND_URL=http://localhost:3000
```

**Important:** 
- Use the **External Database URL** (not Internal) for local development
- Make sure there are no extra spaces in your `.env` file
- The password should be exactly as shown in Render dashboard

## Step 2: Test the Connection

```bash
npm run test-db
```

This will test if you can connect to the database.

## Step 3: Run Migrations

```bash
npm run migrate
```

This will create the necessary tables in your Render database.

## Step 4: Start the Server

```bash
npm run dev
```

## Troubleshooting

### Connection Reset Error (ECONNRESET)
- Make sure you're using the **External Database URL** (not Internal)
- Verify your `.env` file has the correct credentials
- Check that the database is accessible (Render databases are accessible from anywhere by default)

### Authentication Failed
- Double-check username and password from Render dashboard
- Make sure there are no extra spaces or quotes in your `.env` file
- Verify you're using the correct database name

### SSL Errors
- The connection automatically uses SSL for cloud databases
- If you see SSL errors, the connection should still work with `rejectUnauthorized: false`

## Where to Find Your Render Database Credentials

1. Go to your Render dashboard
2. Click on your database (`troviivibe_db`)
3. Go to the **Info** tab
4. Copy the **External Database URL** or individual connection details

