# Zapra- A Bulk WhatsApp Messaging Platform

A comprehensive platform for creating and managing bulk WhatsApp campaigns with user authentication, admin approval workflow, and Excel file processing.

## Features

- **User Authentication**: Secure login/signup system with NextAuth.js
- **User Dashboard**: Upload Excel files with contacts and compose messages
- **Admin Dashboard**: Review and approve user submissions
- **Excel Processing**: Parse XLSX/XLS files to extract names and phone numbers
- **WhatsApp Integration**: Send bulk messages with URL and call buttons
- **Role Management**: Separate user and admin roles
- **Database**: SQLite with Prisma ORM
- **Email Notifications**: Admin notifications when new campaigns are submitted

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js
- **Database**: SQLite with Prisma
- **File Processing**: XLSX library
- **Email**: Nodemailer

## Setup Instructions

### 1. Install Dependencies

```bash
cd whatsapp-bulk-messaging
npm install
```

### 2. Set up Database

```bash
npx prisma generate
npx prisma db push
```

### 3. Create Admin User

Make a POST request to `/api/admin/create` with the following JSON:

```json
{
  "email": "admin@example.com",
  "password": "your-secure-password"
}
```

Or use curl:

```bash
curl -X POST http://localhost:3000/api/admin/create \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "your-secure-password"}'
```

### 4. Set Environment Variables

Create a `.env.local` file:

```env
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# Email Configuration (Optional but recommended)
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@example.com
EMAIL_PASS=your-email-password
EMAIL_FROM=Zapra Notifications <notifications@yourdomain.com>

# Admin Emails (comma-separated)
ADMIN_EMAILS=admin1@yourdomain.com,admin2@yourdomain.com

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run the Application

```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

## Usage

### For Users:

1. **Sign Up**: Create a new account at `/auth/signup`
2. **Sign In**: Login at `/auth/signin`
3. **Dashboard**: Access your dashboard at `/dashboard`
4. **Upload Contacts**: Upload an Excel file with columns:
   - First column: Name
   - Second column: Phone number
5. **Compose Message**: Write your message and optionally add URL/call buttons
6. **Submit**: Submit for admin approval

### For Admins:

1. **Sign In**: Use the admin credentials created in step 3
2. **Admin Dashboard**: Access at `/admin`
3. **Review Submissions**: View all user submissions
4. **Approve/Reject**: Approve or reject campaigns
5. **Send Messages**: Click "Send WhatsApp" for approved campaigns

## Excel File Format

Download the sample file from the homepage or create your own with:

| Name | Phone |
|------|--------|
| John Doe | +1234567890 |
| Jane Smith | +1234567891 |

**Requirements:**
- First column: Name (text)
- Second column: Phone (numbers only, minimum 10 digits)
- Maximum 1000 contacts per file
- Only .xlsx or .xls files accepted

## Email Notifications

When a user submits a campaign, admins will receive an email notification if email configuration is set up. The email includes:
- Campaign name
- User who submitted the campaign
- Link to the admin panel for review

To enable email notifications:
1. Configure the email settings in your `.env.local` file
2. Add admin email addresses to the `ADMIN_EMAILS` variable (comma-separated)

### Gmail Configuration

If you're using Gmail for email notifications, you'll need to set up an App Password:

1. **Enable 2-Factor Authentication** on your Google account
2. Go to your [Google Account settings](https://myaccount.google.com/)
3. Navigate to Security → 2-Step Verification → App passwords
4. Generate a new App password for "Mail"
5. Use this App password as your `EMAIL_PASS` in the `.env` file

**Important**: Never use your regular Gmail password in the `EMAIL_PASS` field when 2FA is enabled.

Example Gmail configuration:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-character-app-password
EMAIL_FROM=Zapra Notifications <your-email@gmail.com>
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth handler
- `POST /api/admin/create` - Create admin user

### Campaigns
- `POST /api/campaign/upload` - Upload Excel file and create campaign

### WhatsApp
- `POST /api/whatsapp/send` - Send approved campaign messages

## Security Features

- Password hashing with bcrypt
- JWT-based session management
- Role-based access control
- Input validation and sanitization
- SQL injection protection with Prisma

## Development

### Project Structure

```
whatsapp-bulk-messaging/
├── src/
│   ├── app/
│   │   ├── api/          # API routes
│   │   ├── auth/         # Authentication pages
│   │   ├── admin/        # Admin dashboard
│   │   ├── dashboard/    # User dashboard
│   │   └── ...
│   ├── lib/              # Utilities and configurations
│   └── ...
├── prisma/               # Database schema
└── public/               # Static assets
```

### Database Schema

The application uses the following main entities:
- **User**: Authentication and role management
- **Campaign**: Bulk messaging campaigns
- **Contact**: Individual contacts within campaigns
- **Submission**: User submissions for admin approval

## Deployment

### Production Deployment Guide

This application is configured for deployment on Vercel, but can also be deployed to other platforms.

#### 1. Environment Variables Setup

**Required Environment Variables for Production:**

```env
# Database - UPDATE THIS WITH YOUR PRODUCTION DATABASE URL
DATABASE_URL="postgresql://username:password@host:port/database?sslmode=require"

# NextAuth Configuration
NEXTAUTH_SECRET="dhSlYrm/AKNSFUnmN/QkL6YExikbafoNIPg9K+Zx7rQ="
NEXTAUTH_URL="https://your-production-domain.vercel.app"

# Node Environment
NODE_ENV="production"

# Email Configuration (Optional but recommended)
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@example.com
EMAIL_PASS=your-email-password
EMAIL_FROM=Zapra Notifications <notifications@yourdomain.com>

# Admin Emails (comma-separated)
ADMIN_EMAILS=admin1@yourdomain.com,admin2@yourdomain.com

# Application URL
NEXT_PUBLIC_APP_URL=https://your-production-domain.vercel.app
```

**Important Notes:**
- Replace `DATABASE_URL` with your actual PostgreSQL database connection string
- Update `NEXTAUTH_URL` with your actual production domain
- Keep `NEXTAUTH_SECRET` as is (already configured)
- Never commit real database credentials to version control

### 2. Prisma Production Setup Guide

#### Step 1: Choose Your Database Provider

**Option A: Prisma Accelerate (Recommended - You're using this!)**
1. Go to https://console.prisma.io/
2. Login to your account
3. Navigate to your project
4. Go to "Data Platform" → "Accelerate"
5. Copy the DATABASE_URL with API key

**Option B: Vercel Postgres**
1. Go to your Vercel dashboard
2. Navigate to your project → Storage → Postgres
3. Create a new database
4. Copy the connection string

**Option C: Supabase**
1. Create account at supabase.com
2. Create new project
3. Go to Settings → Database → Connection string
4. Copy the connection string

**Option D: Railway**
1. Create account at railway.app
2. Create new PostgreSQL database
3. Copy the connection string

**Option E: Direct PostgreSQL**
Use your own PostgreSQL instance with proper connection string.

#### Step 2: Configure Environment Variables

**In Vercel Dashboard:**
1. Go to Project Settings → Environment Variables
2. Add the following variables:

```env
DATABASE_URL="your-production-database-url"
NEXTAUTH_SECRET="dhSlYrm/AKNSFUnmN/QkL6YExikbafoNIPg9K+Zx7rQ="
NEXTAUTH_URL="https://your-domain.vercel.app"
NODE_ENV="production"
```

#### Step 3: Database Schema Setup

**Generate Prisma Client:**
```bash
npx prisma generate
```

**Push Schema to Production Database:**
```bash
npx prisma db push --accept-data-loss
```

**For Production with Migrations (Recommended):**
```bash
# Create migration
npx prisma migrate dev --name init

# Apply to production
npx prisma migrate deploy
```

#### Step 4: Test Database Connection

**Test Locally:**
```bash
# Test connection
node -e "const { testDatabaseConnection } = require('./src/lib/prisma'); testDatabaseConnection();"
```

**Test in Production:**
1. Deploy to Vercel
2. Check function logs for database connection errors
3. Test API endpoints that use database

#### Step 5: Prisma Configuration for Production

The application uses optimized Prisma configuration with support for both regular PostgreSQL and Prisma Accelerate:

```typescript
// Production features:
- Connection pooling optimized for serverless
- Error logging only in production
- Query logging in development for debugging
- Graceful connection handling
- Automatic reconnection on failure
- Prisma Accelerate support for enhanced performance
```

**Prisma Accelerate Benefits (What you're using):**
- ⚡ **Global Database Cache**: Faster queries worldwide
- 🔄 **Automatic Connection Management**: No connection pool issues
- 📈 **Better Performance**: Optimized for serverless environments
- 🛡️ **Built-in Security**: API key authentication
- 🌍 **Edge Runtime Support**: Works with Vercel's edge functions
```

#### Step 6: Troubleshooting Database Issues

**Common Issues:**

1. **"Invalid credentials" Error:**
   - Verify DATABASE_URL format
   - Check username/password
   - Ensure database allows remote connections

2. **"Connection timeout" Error:**
   - Add connection parameters to DATABASE_URL:
   ```
   ?connect_timeout=10&pool_timeout=20&socket_timeout=45
   ```

3. **"SSL connection error":**
   - Add `?sslmode=require` to DATABASE_URL
   - Verify SSL certificate configuration

4. **"Database does not exist":**
   - Run `npx prisma db push` to create schema
   - Or run migrations: `npx prisma migrate deploy`

**Debug Commands:**
```bash
# Check database status
npx prisma studio

# View current schema
npx prisma format

# Validate schema
npx prisma validate

# Reset database (WARNING: deletes all data)
npx prisma db push --force-reset
```

#### Step 7: Production Optimization

**Database Optimization:**
- Connection pooling is automatically handled
- Queries are optimized for serverless environments
- Error handling prevents connection leaks

**Monitoring:**
- Check Vercel function logs for database errors
- Monitor database performance in your provider dashboard
- Set up alerts for connection failures

#### Step 8: Backup and Recovery

**Database Backups:**
- Set up automated backups in your database provider
- Test restore procedures regularly
- Keep database schema under version control

**Migration Strategy:**
- Always test migrations in staging first
- Use `prisma migrate dev` for development
- Use `prisma migrate deploy` for production
- Never use `--force` flags in production

#### 2. Database Setup for Production

**For Vercel Deployment:**
1. Use a PostgreSQL database (recommended: Vercel Postgres, Supabase, or Railway)
2. Update the `DATABASE_URL` in your Vercel dashboard
3. Run database migrations: `npx prisma db push`

**For Other Platforms:**
1. Set up PostgreSQL database
2. Update `DATABASE_URL` in your environment variables
3. Run: `npx prisma generate && npx prisma db push`

#### 3. Vercel Deployment

**Automatic Deployment:**
1. Connect your GitHub repository to Vercel
2. Vercel will automatically detect Next.js and configure the build
3. Set environment variables in Vercel dashboard:
   - Go to Project Settings → Environment Variables
   - Add all variables from the `.env` file

**Manual Deployment:**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### 4. Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

#### 5. Post-Deployment Steps

1. **Create Admin User:**
   ```bash
   curl -X POST https://your-domain.vercel.app/api/admin/create \
     -H "Content-Type: application/json" \
     -d '{"email": "admin@yourdomain.com", "password": "your-secure-password"}'
   ```

2. **Test the Application:**
   - Visit your production URL
   - Test user registration and login
   - Test file upload functionality
   - Test admin approval workflow

#### 6. Troubleshooting Production Issues

**Common Issues and Solutions:**

1. **Database Connection Errors:**
   - Verify `DATABASE_URL` is correct
   - Ensure database is accessible from production
   - Check database credentials and permissions

2. **Authentication Issues:**
   - Verify `NEXTAUTH_URL` matches your production domain
   - Check `NEXTAUTH_SECRET` is set correctly
   - Ensure cookies are configured for production

3. **Static File Issues:**
   - Files in `/public` folder are served automatically
   - Check file paths in your code
   - Ensure proper MIME types are configured

4. **Build Errors:**
   - Check Node.js version compatibility
   - Verify all dependencies are installed
   - Review build logs in deployment platform

#### 7. Environment-Specific Configurations

**Development (.env.local):**
```env
NEXTAUTH_SECRET=dhSlYrm/AKNSFUnmN/QkL6YExikbafoNIPg9K+Zx7rQ=
NEXTAUTH_URL=http://localhost:3000
```

**Production (.env):**
```env
DATABASE_URL="your-production-database-url"
NEXTAUTH_SECRET="dhSlYrm/AKNSFUnmN/QkL6YExikbafoNIPg9K+Zx7rQ="
NEXTAUTH_URL="https://your-production-domain.vercel.app"
NODE_ENV="production"
```

#### 8. Monitoring and Logs

- **Vercel**: Check function logs in Vercel dashboard
- **Database**: Monitor database performance and errors
- **Application**: Use browser dev tools for client-side errors
- **Server**: Check server logs for API route errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, please contact the development team or create an issue in the repository.
