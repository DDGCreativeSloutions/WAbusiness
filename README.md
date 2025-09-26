# Bulk WhatsApp Messaging Platform

A comprehensive platform for creating and managing bulk WhatsApp campaigns with user authentication, admin approval workflow, and Excel file processing.

## Features

- **User Authentication**: Secure login/signup system with NextAuth.js
- **User Dashboard**: Upload Excel files with contacts and compose messages
- **Admin Dashboard**: Review and approve user submissions
- **Excel Processing**: Parse XLSX/XLS files to extract names and phone numbers
- **WhatsApp Integration**: Send bulk messages with URL and call buttons
- **Role Management**: Separate user and admin roles
- **Database**: SQLite with Prisma ORM

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js
- **Database**: SQLite with Prisma
- **File Processing**: XLSX library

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
DATABASE_URL="postgresql://username:password@host:port/database"

# NextAuth Configuration
NEXTAUTH_SECRET="dhSlYrm/AKNSFUnmN/QkL6YExikbafoNIPg9K+Zx7rQ="
NEXTAUTH_URL="https://your-production-domain.vercel.app"

# Node Environment
NODE_ENV="production"
```

**Important Notes:**
- Replace `DATABASE_URL` with your actual PostgreSQL database connection string
- Update `NEXTAUTH_URL` with your actual production domain
- Keep `NEXTAUTH_SECRET` as is (already configured)
- Never commit real database credentials to version control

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
