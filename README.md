# Troviivibe Backend API

Backend server for Troviivibe with PostgreSQL database, admin authentication, and contact form management.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

1. Install PostgreSQL if not already installed
2. Create a database:
   ```sql
   CREATE DATABASE troviivibe_db;
   ```

3. Create a `.env` file in the Backend directory:
   ```env
   PORT=5000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=troviivibe_db
   DB_USER=postgres
   DB_PASSWORD=your_actual_postgres_password
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   FRONTEND_URL=http://localhost:3000
   ```
   
   **Important:** Replace `your_actual_postgres_password` with your actual PostgreSQL password. The password must be a string value (not empty).

4. Check environment configuration:
   ```bash
   npm run check-env
   ```
   This will verify that all required environment variables are set correctly.

5. Run migrations:
   ```bash
   npm run migrate
   ```

### 3. Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create admin account
- `POST /api/auth/login` - Login admin
- `GET /api/auth/verify` - Verify JWT token

### Contact Form

- `POST /api/contact` - Submit contact form (public)
- `GET /api/contact` - Get all submissions (admin only)
- `GET /api/contact/:id` - Get single submission (admin only)
- `DELETE /api/contact/:id` - Delete submission (admin only)

## Database Schema

- **admin_users**: Stores admin user accounts
- **contact_submissions**: Stores contact form submissions

## Environment Variables

- `PORT`: Server port (default: 5000)
- `DB_HOST`: PostgreSQL host
- `DB_PORT`: PostgreSQL port
- `DB_NAME`: Database name
- `DB_USER`: Database user
- `DB_PASSWORD`: Database password
- `JWT_SECRET`: Secret key for JWT tokens
- `FRONTEND_URL`: Frontend URL for CORS

