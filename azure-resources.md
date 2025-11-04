# Azure Resources Setup

This document outlines the Azure resources you need to create and configure for the Hive Reader application.

## Required Azure Resources

### 1. Azure Cosmos DB

Create a Cosmos DB account with the following configuration:

- **API**: Core (SQL)
- **Database Name**: `hive-reader`
- **Containers**:
  - **users**
    - Partition Key: `/id`
    - Throughput: 400 RU/s (or use serverless for development)

### 2. Azure Functions

Create a Function App with the following configuration:

- **Runtime**: Node.js 18
- **Hosting Plan**: Consumption (Pay-as-you-go)
- **Storage**: Create new storage account

#### Application Settings

Add these environment variables in the Function App Configuration:

```
COSMOS_DB_ENDPOINT=https://your-cosmos-account.documents.azure.com:443/
COSMOS_DB_KEY=your-cosmos-key
COSMOS_DB_DATABASE=hive-reader
MAILGUN_API_KEY=your-mailgun-api-key
MAILGUN_DOMAIN=your-mailgun-domain.com
JWT_SECRET=your-jwt-secret-min-32-chars
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
SITE_URL=https://your-site.azurestaticapps.net
LOCAL_EPUB_OUTPUT_DIR=/tmp/output
```

### 3. Azure Static Web Apps

Create a Static Web App with the following configuration:

- **Build Preset**: Custom
- **App Location**: `/site/dist`
- **API Location**: (leave empty, we'll use separate Functions)

#### Environment Variables

Add these in the Static Web App Configuration:

```
PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
PUBLIC_API_URL=https://your-function-app.azurewebsites.net/api
PUBLIC_SITE_URL=https://your-site.azurestaticapps.net
```

### 4. Mailgun Account

Sign up for a Mailgun account:

1. Go to https://www.mailgun.com/
2. Create an account and verify your domain
3. Get your API key from the dashboard
4. Note your domain name

## Google OAuth Setup

1. Go to https://console.cloud.google.com/
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Create OAuth 2.0 credentials:
   - **Application Type**: Web application
   - **Authorized JavaScript origins**:
     - `http://localhost:4321` (for development)
     - `https://your-site.azurestaticapps.net` (for production)
   - **Authorized redirect URIs**: Same as above
5. Copy the Client ID and Client Secret

## Deployment Steps

### 1. Deploy Azure Functions

```bash
# Option 1: Using Azure Functions Core Tools
cd api
func azure functionapp publish your-function-app-name

# Option 2: Using GitHub Actions
# Push to main branch and the workflow will deploy automatically
```

### 2. Deploy Static Web App

The GitHub Actions workflow will automatically deploy the site when you push to the main branch.

Alternatively, you can deploy manually:

```bash
# Build the site
pnpm build:site

# Deploy using Azure CLI
az staticwebapp deploy \
  --name your-static-web-app-name \
  --app-location ./site/dist
```

### 3. Update Extension Configuration

After deployment, update the extension configuration:

1. Edit `extension/src/config.ts`
2. Update the `siteUrl` and `apiUrl` to your production URLs
3. Rebuild the extension: `pnpm --filter extension build`

## Security Checklist

- [ ] Set strong JWT_SECRET (minimum 32 characters)
- [ ] Configure CORS in Azure Functions to only allow your site
- [ ] Add your Mailgun domain to approved senders in Kindle
- [ ] Enable HTTPS only for all resources
- [ ] Review and restrict Azure Function authentication levels
- [ ] Set up Application Insights for monitoring
- [ ] Configure alerts for Function failures
- [ ] Regularly rotate API keys and secrets

## Cost Estimation

For low to moderate usage:

- **Cosmos DB**: $25-50/month (400 RU/s) or ~$5/month (serverless)
- **Azure Functions**: ~$0-20/month (Consumption plan)
- **Azure Static Web Apps**: Free tier available, or ~$9/month for Standard
- **Mailgun**: Free for first 5,000 emails/month
- **Total**: Approximately $30-80/month

## Monitoring

Set up monitoring for:

1. **Function execution metrics**: Response time, error rates
2. **Cosmos DB metrics**: Request units consumed, throttling
3. **Email delivery**: Success/failure rates via Mailgun dashboard
4. **User activity**: Login rates, articles sent per user

## Backup Strategy

1. **Cosmos DB**: Enable automated backups (enabled by default)
2. **Configuration**: Store all secrets in Azure Key Vault
3. **Code**: Use Git for version control (already set up)
