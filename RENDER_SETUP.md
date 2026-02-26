# Render.com Database Setup

If you're using a Render.com PostgreSQL database, here's how to configure it:

## Option 1: Use DATABASE_URL (Recommended)

Copy the **External Database URL** from your Render dashboard and use it directly:

1. In your Render dashboard, go to your database → Info
2. Copy the **External Database URL** (it looks like: `postgresql://user:password@host:port/database`)
3. In your Backend `.env` file, add:

```env
DATABASE_URL=postgresql://troviivibe_db_user:hs3snXRy19KqXvRewsEIzrr96mtYYTi3@dpg-d6ftpvjuibrs739bf9gg-a:5432/troviivibe_db
```

**Note:** Replace the URL with your actual External Database URL from Render.

## Option 2: Use Individual Variables

Alternatively, you can use individual environment variables:

```env
DB_HOST=dpg-d6ftpvjuibrs739bf9gg-a
DB_PORT=5432
DB_NAME=troviivibe_db
DB_USER=troviivibe_db_user
DB_PASSWORD=hs3snXRy19KqXvRewsEIzrr96mtYYTi3
```

**Important:** 
- Use the **External Database URL** for connections from your local machine
- Use the **Internal Database URL** only if your backend is also hosted on Render
- The hostname should be the full hostname (e.g., `dpg-d6ftpvjuibrs739bf9gg-a` or with `.render.com`)

## Complete .env Example for Render

```env
PORT=5000
NODE_ENV=development

# Option 1: Use DATABASE_URL (easiest)
DATABASE_URL=postgresql://troviivibe_db_user:hs3snXRy19KqXvRewsEIzrr96mtYYTi3@dpg-d6ftpvjuibrs739bf9gg-a:5432/troviivibe_db

# OR Option 2: Use individual variables
# DB_HOST=dpg-d6ftpvjuibrs739bf9gg-a
# DB_PORT=5432
# DB_NAME=troviivibe_db
# DB_USER=troviivibe_db_user
# DB_PASSWORD=hs3snXRy19KqXvRewsEIzrr96mtYYTi3

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
FRONTEND_URL=http://localhost:3000
```

## Testing the Connection

After setting up your `.env` file:

1. Check your configuration:
   ```bash
   npm run check-env
   ```

2. Run migrations:
   ```bash
   npm run migrate
   ```

3. Start the server:
   ```bash
   npm run dev
   ```

## Troubleshooting

### Connection Timeout
If you get connection timeout errors:
- Make sure you're using the **External Database URL** (not Internal)
- Check that your IP is allowed (Render databases are accessible from anywhere by default)
- Verify the hostname includes the full domain if needed

### SSL Errors
The connection is configured to use SSL for cloud databases. If you encounter SSL errors, the connection will still work with `rejectUnauthorized: false` for development.

### Authentication Failed
- Double-check your username and password from the Render dashboard
- Make sure there are no extra spaces in your `.env` file
- Verify you're using the correct database name

