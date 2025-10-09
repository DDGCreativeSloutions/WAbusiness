import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
}

// Define return types for email functions
interface EmailSuccessResult {
  success: true;
  messageId: string;
}

interface EmailErrorResult {
  success: false;
  message?: string;
  error?: string;
}

type EmailResult = EmailSuccessResult | EmailErrorResult;

// Create a transporter using SMTP transport
const createTransporter = () => {
  // Check if email configuration exists in environment variables
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('Email configuration not found. Email notifications will not be sent.');
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    // Add TLS options to handle Gmail connection issues
    tls: {
      rejectUnauthorized: false // Only for development, should be true in production
    }
  });
};

// Send email function
export const sendEmail = async (options: EmailOptions): Promise<EmailResult> => {
  try {
    const transporter = createTransporter();
    
    // If transporter is null, email configuration is missing
    if (!transporter) {
      console.warn('Email transporter not configured. Skipping email notification.');
      return { success: false, message: 'Email not configured' };
    }

    // Ensure 'to' is always an array
    const recipients = Array.isArray(options.to) ? options.to : [options.to];

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: recipients,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    // Provide more detailed error information
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      // Provide user-friendly error messages
      let userMessage = 'Failed to send email notification';
      if (error.message.includes('Invalid login') || error.message.includes('EAUTH')) {
        userMessage = 'Email authentication failed. Please check your email configuration and credentials.';
      } else if (error.message.includes('ENOTFOUND')) {
        userMessage = 'Email server not found. Please check your email host configuration.';
      } else if (error.message.includes('ECONNREFUSED')) {
        userMessage = 'Connection to email server was refused. Please check your email server settings.';
      }
      
      return { success: false, error: userMessage };
    }
    return { success: false, error: 'Unknown error occurred while sending email' };
  }
};

// Send notification to admin when a new campaign is submitted
export const sendAdminNotification = async (campaignName: string, userName: string, userEmail: string): Promise<EmailResult> => {
  // Get admin emails from environment variable
  const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',').map(email => email.trim()) : [];
  
  // If no admin emails are configured, skip notification
  if (adminEmails.length === 0) {
    console.warn('No admin emails configured. Skipping admin notification.');
    return { success: false, message: 'No admin emails configured' };
  }

  const subject = `New Campaign Submission: ${campaignName}`;
  const text = `
A new campaign has been submitted and is awaiting your approval.

Campaign Name: ${campaignName}
Submitted by: ${userName} (${userEmail})
Status: Pending Approval

Please review this campaign in the admin panel at your earliest convenience.
The user has been informed that approval typically takes up to 1 hour.
  `;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">New Campaign Submission</h2>
      <p>A new campaign has been submitted and is awaiting your approval.</p>
      
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Campaign Name:</strong> ${campaignName}</p>
        <p><strong>Submitted by:</strong> ${userName} (${userEmail})</p>
        <p><strong>Status:</strong> <span style="color: #ff8c00;">Pending Approval</span></p>
      </div>
      
      <p>Please review this campaign in the <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin" style="color: #007bff;">admin panel</a> at your earliest convenience.</p>
      <p>The user has been informed that approval typically takes up to 1 hour.</p>
      
      <hr style="margin: 30px 0;">
      <p style="font-size: 12px; color: #666;">
        This is an automated notification from Zapra.
      </p>
    </div>
  `;

  return await sendEmail({
    to: adminEmails,
    subject,
    text,
    html,
  });
};