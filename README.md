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

### Environment Variables for Production

```env
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://yourdomain.com
DATABASE_URL="file:./prod.db"
```

### Build and Deploy

```bash
npm run build
npm start
```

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
