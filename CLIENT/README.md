# Gym Management System - Client

This is the frontend application for the Gym Management System built with React and Vite.

## Environment Configuration

The application uses environment variables to configure the API endpoint. This allows for easy deployment across different environments.

### Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Update the `.env` file with your API URL:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

### Environment Files

- `.env` - Local development configuration
- `.env.production` - Production environment configuration  
- `.env.example` - Template showing required variables

### API Configuration

The API base URL is configured in `src/config/api.js` and automatically uses the appropriate environment variable:

- **Development**: `http://localhost:5000` (default)
- **Production**: Your deployed server URL (e.g., `https://your-vercel-app.vercel.app`)

### Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Deployment

For production deployment, make sure to:

1. Set the correct `VITE_API_URL` in your deployment environment
2. Build the application with `npm run build`
3. Deploy the `dist` folder to your hosting service

The application will automatically use the correct API endpoint based on the environment.