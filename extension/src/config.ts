// Configuration for the extension
export const CONFIG = {
  siteUrl: 'http://localhost:4321', // Update for production
  apiUrl: 'http://localhost:7071/api', // Update for production
};

// Get configuration based on environment
export function getConfig() {
  // In production, these would be set to your Azure URLs
  const isProduction = !CONFIG.siteUrl.includes('localhost');

  return {
    siteUrl: CONFIG.siteUrl,
    apiUrl: CONFIG.apiUrl,
    isProduction
  };
}
