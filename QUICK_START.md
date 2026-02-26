# Quick Start Guide

## Fix Database Password Error

If you're seeing the error:
```
SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string
```

This means your `.env` file is missing or the `DB_PASSWORD` is not set correctly.

### Solution:

1. **Create a `.env` file** in the `Backend` directory with the following content:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=troviivibe_db
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE
JWT_SECRET=change_this_to_a_random_secret_string
FRONTEND_URL=http://localhost:3000
```

2. **Replace `YOUR_POSTGRES_PASSWORD_HERE`** with your actual PostgreSQL password.

   - If you don't know your PostgreSQL password, you can:
     - Check your PostgreSQL installation settings
     - Reset it using PostgreSQL tools
     - If using default installation, it might be empty (use empty string: `DB_PASSWORD=`)

3. **Verify your configuration:**
   ```bash
   npm run check-env
   ```

4. **Run migrations:**
   ```bash
   npm run migrate
   ```

### Common Issues:

- **Empty password**: If your PostgreSQL doesn't have a password, use `DB_PASSWORD=` (empty string)
- **Password with special characters**: Make sure to quote it or escape special characters
- **Wrong database name**: Make sure the database `troviivibe_db` exists in PostgreSQL

### Create Database (if needed):

If the database doesn't exist, connect to PostgreSQL and run:
```sql
CREATE DATABASE troviivibe_db;
```

You can do this using:
- `psql` command line tool
- pgAdmin
- Any PostgreSQL client

