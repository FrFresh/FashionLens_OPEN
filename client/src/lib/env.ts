// Environment variables configuration
const env = {
  FASHION_API_KEY: import.meta.env.VITE_FASHION_API_KEY as string,
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
};

// Validate required environment variables
const requiredEnvVars = ['FASHION_API_KEY'] as const;
for (const envVar of requiredEnvVars) {
  if (!env[envVar]) {
    console.warn(`Missing required environment variable: ${envVar}`);
  }
}

export { env };
