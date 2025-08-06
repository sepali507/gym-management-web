# Gym Management System - Server

## Vercel Deployment

This server is configured for deployment on Vercel.

### Environment Variables

Make sure to set the following environment variables in your Vercel dashboard:

- `DB_HOST` - Your database host
- `DB_USER` - Your database username
- `DB_PASSWORD` - Your database password
- `DB_NAME` - Your database name
- `JWT_SECRET` - Your JWT secret key
- `STRIPE_SECRET_KEY` - Your Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Your Stripe webhook secret
- `CLIENT_URL` - Your frontend URL (for CORS and redirects)

### Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel` in the SERVER directory
3. Follow the prompts to deploy

### Local Development

```bash
npm install
npm run dev
```

The server will run on `http://localhost:5000`