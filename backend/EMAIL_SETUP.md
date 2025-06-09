# Email & Newsletter Setup Guide for NextMove

This guide explains how to configure SMTP email functionality for sending welcome emails, newsletters, and other notifications in NextMove.

## Overview

NextMove now includes comprehensive email functionality:
- ✅ Welcome emails for new users
- ✅ Email verification
- ✅ Password reset emails
- ✅ Newsletter subscription management
- ✅ Newsletter sending capability
- ✅ Beautiful responsive email templates

## Required Environment Variables

Add these variables to your `.env` file in the backend directory:

### Basic SMTP Configuration

```bash
# SMTP Server Settings
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your.email@gmail.com
SMTP_PASSWORD=your_app_password

# Application Email Settings  
APP_EMAIL_FROM=noreply@nextmove.com
APP_EMAIL_SUPPORT=support@nextmove.com
EMAIL_ENABLED=true

# Application URLs
APP_BASE_URL=http://localhost:3000
APP_BACKEND_URL=http://localhost:8080
```

## Free SMTP Providers (2025)

### 1. Gmail SMTP (Recommended for Development)

**Setup:**
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password: Google Account → Security → App passwords
3. Use the App Password as `SMTP_PASSWORD`

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your.email@gmail.com
SMTP_PASSWORD=your_16_character_app_password
```

**Limits:** 500 emails/day (free)

### 2. SendGrid (Best for Production)

**Setup:**
1. Sign up at https://sendgrid.com
2. Verify your sender identity
3. Create an API key
4. Use 'apikey' as username and API key as password

```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USERNAME=apikey
SMTP_PASSWORD=your_sendgrid_api_key
```

**Limits:** 100 emails/day (free tier)

### 3. Mailgun

**Setup:**
1. Sign up at https://www.mailgun.com
2. Verify your domain (or use sandbox for testing)
3. Get SMTP credentials from dashboard

```bash
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USERNAME=your_mailgun_username
SMTP_PASSWORD=your_mailgun_password
```

**Limits:** 100 emails/day (free tier)

### 4. Outlook/Hotmail

```bash
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USERNAME=your.email@outlook.com
SMTP_PASSWORD=your_password
```

**Limits:** 300 emails/day (free)

## Quick Setup for Development

### Using Gmail (Easiest)

1. Create a dedicated Gmail account for your app (e.g., `nextmove.dev@gmail.com`)
2. Enable 2FA and generate an App Password
3. Add to your `.env` file:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=nextmove.dev@gmail.com
SMTP_PASSWORD=abcd efgh ijkl mnop
APP_EMAIL_FROM=nextmove.dev@gmail.com
APP_EMAIL_SUPPORT=nextmove.dev@gmail.com
EMAIL_ENABLED=true
APP_BASE_URL=http://localhost:3000
APP_BACKEND_URL=http://localhost:8080
```

## API Endpoints

### Newsletter Subscription
```bash
POST /api/newsletter/subscribe
Content-Type: application/json

{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Newsletter Unsubscribe
```bash
GET /api/newsletter/unsubscribe?token=<unsubscribe_token>
```

### Send Newsletter (Admin)
```bash
POST /api/newsletter/send?subject=Newsletter Title&templateName=emails/newsletter
Content-Type: application/json

{
  "introMessage": "Welcome to our monthly update!",
  "featureUpdates": [
    {
      "title": "New Dashboard",
      "description": "We've redesigned the dashboard for better usability.",
      "link": "https://nextmove.com/features"
    }
  ]
}
```

### Newsletter Statistics
```bash
GET /api/newsletter/stats
```

## Email Templates

Templates are located in `backend/src/main/resources/templates/emails/`:

- `welcome.html` - User welcome email
- `newsletter-welcome.html` - Newsletter subscription confirmation
- `newsletter.html` - Main newsletter template
- `email-verification.html` - Email verification
- `password-reset.html` - Password reset
- `account-locked.html` - Account locked notification

## Testing Email Functionality

### 1. Test Newsletter Subscription

```bash
curl -X POST http://localhost:8080/api/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","firstName":"Test","lastName":"User"}'
```

### 2. Test Email Sending (Development)

Set `EMAIL_ENABLED=false` in development to see email logs without actually sending:

```bash
EMAIL_ENABLED=false
```

Check logs for email content that would have been sent.

### 3. Frontend Newsletter Form

The landing page now includes a newsletter subscription form that automatically calls the backend API.

## Troubleshooting

### Common Issues:

1. **"Authentication failed"**
   - Check username/password
   - For Gmail, ensure you're using App Password, not regular password
   - Verify 2FA is enabled for Gmail

2. **"Connection timeout"**
   - Check SMTP host and port
   - Verify firewall settings
   - Try different port (25, 465, 587)

3. **"Email not received"**
   - Check spam folder
   - Verify sender email is properly configured
   - Check email provider's sending limits

4. **Template not found**
   - Ensure template files exist in `resources/templates/emails/`
   - Check template name matches exactly (case-sensitive)

### Enable Debug Logging:

Add to `application.properties`:
```properties
logging.level.org.springframework.mail=DEBUG
logging.level.com.jnleyva.nextmove_backend.service=DEBUG
```

## Security Considerations

1. **Never commit SMTP credentials** to version control
2. Use **App Passwords** instead of main account passwords
3. **Limit email sending rates** to avoid being flagged as spam
4. **Validate email addresses** before sending
5. **Implement unsubscribe** functionality (already included)
6. **Monitor bounce rates** and remove invalid emails

## Production Recommendations

1. Use **SendGrid** or **Mailgun** for production
2. Set up **domain authentication** (SPF, DKIM, DMARC)
3. Implement **email queuing** for high-volume sending
4. Add **rate limiting** to prevent abuse
5. Monitor **email delivery metrics**
6. Set up **webhook handling** for bounces and complaints

## Next Steps

1. Configure your chosen SMTP provider
2. Test email sending in development
3. Customize email templates as needed
4. Set up domain authentication for production
5. Monitor email metrics and user engagement

For additional help, check the application logs or contact the development team. 