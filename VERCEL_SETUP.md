# Vercel Deployment Setup

## Required Environment Variables

To deploy this application on Vercel, you need to configure the following environment variables in your Vercel project settings.

### 1. Database Configuration

**`DATABASE_URL`**
- Your Neon PostgreSQL connection string
- Format: `postgresql://username:password@host/database?sslmode=require`
- Get this from your Neon database dashboard

### 2. NextAuth Configuration

**`NEXTAUTH_URL`**
- Your production domain
- Example: `https://your-app.vercel.app`
- For Vercel deployments, this will be your Vercel app URL

**`NEXTAUTH_SECRET`**
- **CRITICAL**: This is required for NextAuth to work in production
- Generate a secure secret using one of these methods:
  - Run: `openssl rand -base64 32`
  - Visit: https://generate-secret.vercel.app/32
  - Use any secure random string generator

## How to Add Environment Variables to Vercel

### Via Vercel Dashboard:

1. Go to your project on Vercel
2. Navigate to **Settings** → **Environment Variables**
3. Add each variable:
   - **Key**: Variable name (e.g., `DATABASE_URL`)
   - **Value**: Variable value
   - **Environment**: Select "Production", "Preview", and "Development" as needed
4. Click **Save**
5. **Redeploy** your application for changes to take effect

### Via Vercel CLI:

```bash
# Add production environment variables
vercel env add DATABASE_URL production
vercel env add NEXTAUTH_URL production
vercel env add NEXTAUTH_SECRET production

# Redeploy
vercel --prod
```

## Common Issues

### "Server error" after deployment
- **Cause**: Missing `NEXTAUTH_SECRET` or `DATABASE_URL`
- **Solution**: Add all required environment variables and redeploy

### Authentication not working
- **Cause**: Incorrect `NEXTAUTH_URL`
- **Solution**: Ensure `NEXTAUTH_URL` matches your production domain exactly

### Database connection errors
- **Cause**: Invalid `DATABASE_URL` or database not accessible
- **Solution**: Verify your Neon database is active and the connection string is correct

## Deployment Checklist

- [ ] `DATABASE_URL` configured in Vercel
- [ ] `NEXTAUTH_URL` set to production domain
- [ ] `NEXTAUTH_SECRET` generated and configured
- [ ] All environment variables applied to "Production" environment
- [ ] Application redeployed after adding environment variables
- [ ] Test authentication flow after deployment

## Need Help?

If you continue to see errors:
1. Check Vercel deployment logs for specific error messages
2. Verify all environment variables are set correctly
3. Ensure your Neon database is running and accessible
4. Test database connection from a local environment with production credentials
