# Deploying StoreBuilder to Render.com

## Prerequisites

1. A [Render](https://render.com) account
2. A GitHub repository with your StoreBuilder code

## Deployment Steps

### Option 1: Using render.yaml (Blueprint)

1. Push your code to GitHub
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Click **New** → **Blueprint**
4. Connect your GitHub repository
5. Render will detect `render.yaml` and create:
   - Web service (your Next.js app)
   - MySQL database (free tier)
6. Set your environment variables:
   - `AUTH_SECRET` - Generate with: `openssl rand -base64 32`
   - `NEXT_PUBLIC_APP_URL` - Your Render URL (e.g., https://your-app.onrender.com)
   - `NEXT_PUBLIC_BASE_DOMAIN` - Your domain (e.g., your-app.onrender.com)
7. Click **Apply** to deploy

### Option 2: Manual Setup

#### Step 1: Create PostgreSQL Database

1. Go to Render Dashboard → **New** → **PostgreSQL**
2. Choose **Free** plan
3. Fill in:
   - **Name**: storebuilder-db (or any name you like)
   - **Database**: storebuilder (optional)
   - **Region**: Oregon (same as your web service)
   - **PostgreSQL Version**: 18 (or latest)
4. Click **Create Database**
5. Note the **Internal Database URL** for later

#### Step 2: Create Web Service

1. Go to Render Dashboard → **New** → **Web Service**
2. Connect your GitHub repository
3. Configure:
   - **Name**: storebuilder
   - **Runtime**: Node
   - **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy && npm run build`
   - **Start Command**: `npm start`
4. Add Environment Variables:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | (From Step 1) |
| `AUTH_SECRET` | Generate with: `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_URL` | https://your-app.onrender.com |
| `NEXT_PUBLIC_BASE_DOMAIN` | your-app.onrender.com |
| `NODE_ENV` | production |

5. Click **Create Web Service**

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | MySQL connection string |
| `AUTH_SECRET` | Yes | Secret for NextAuth.js session encryption |
| `NEXT_PUBLIC_APP_URL` | Yes | Your app's public URL |
| `NEXT_PUBLIC_BASE_DOMAIN` | Yes | Your domain (without protocol) |
| `STRIPE_SECRET_KEY` | No | Stripe secret key for payments |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | No | Stripe webhook secret |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name for images |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret |

## Post-Deployment

### Database Migration

The build command automatically runs migrations. If you need to run them manually:

1. Go to your web service in Render
2. Click **Shell**
3. Run: `npx prisma migrate deploy`

### Custom Domain (Optional)

1. Go to your web service → **Settings**
2. Scroll to **Custom Domains**
3. Add your domain
4. Update DNS records as instructed
5. Update `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_BASE_DOMAIN`

## Troubleshooting

### Build Fails

- Check that all dependencies are in `package.json`
- Ensure `prisma/schema.prisma` is valid
- Check build logs for specific errors

### Database Connection Errors

- Verify `DATABASE_URL` is set correctly
- Ensure database is in the same region as your web service
- Check database is not suspended (free tier sleeps after inactivity)

### Application Errors

- Check logs in Render dashboard
- Verify all required environment variables are set
- Ensure `AUTH_SECRET` is at least 32 characters

## Free Tier Limits

- **Web Service**: 750 hours/month (spins down after inactivity)
- **MySQL**: 90-day trial, then $7/month
- **Bandwidth**: 100GB/month

## Production Checklist

- [ ] Set strong `AUTH_SECRET` (32+ characters)
- [ ] Configure Stripe for payments
- [ ] Set up Cloudinary for image uploads
- [ ] Add custom domain
- [ ] Enable HTTPS (automatic on Render)
- [ ] Review security headers (already configured)
