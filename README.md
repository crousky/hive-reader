# 📚 Hive Reader

Send web articles to your Kindle with one click. Hive Reader is a Chrome/Edge extension that extracts article content from web pages, converts it to EPUB format, and emails it directly to your Kindle.

## Features

- 🌐 **Browser Extension** - One-click sending from any webpage (Chrome & Edge compatible)
- 📖 **Smart Content Extraction** - Uses Mozilla Readability to extract clean article content
- 📧 **Email Delivery** - Automatically sends EPUBs to your Kindle email via Mailgun
- 👤 **Google Authentication** - Secure login with your Google account
- ☁️ **Azure-Powered** - Built on Azure Static Web Apps, Functions, and Cosmos DB
- 🧪 **Local Testing** - Test EPUB generation without sending emails

## Project Structure

This is a monorepo containing four packages:

```
hive-reader/
├── shared/          # Shared TypeScript types
├── api/             # Azure Functions backend
├── site/            # Astro frontend (Static Web App)
└── extension/       # Chrome/Edge browser extension
```

## Prerequisites

- Node.js 18+
- pnpm 8+
- Azure account (for deployment)
- Mailgun account (for email delivery)
- Google Cloud project (for OAuth)

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd hive-reader
pnpm install
```

### 2. Configure Environment Variables

Copy the example files and fill in your values:

```bash
# API (Azure Functions)
cp api/local.settings.json.example api/local.settings.json
# Edit api/local.settings.json with your Azure Cosmos DB, Mailgun, and Google OAuth credentials

# Site (Astro)
cp site/.env.example site/.env
# Edit site/.env with your Google Client ID and API URL

# Extension
cp extension/.env.example extension/.env
# Edit extension/.env with your site and API URLs
```

### 3. Build Shared Package

```bash
pnpm build:shared
```

### 4. Run Development Servers

Open three terminal windows:

```bash
# Terminal 1: Azure Functions API
pnpm dev:api

# Terminal 2: Astro Site
pnpm dev:site

# Terminal 3: Extension (builds on change)
pnpm dev:extension
```

### 5. Load Extension in Browser

1. Open Chrome or Edge
2. Go to `chrome://extensions/` (or `edge://extensions/`)
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `extension/dist` folder

### 6. Test Locally

1. Go to http://localhost:4321
2. Sign in with Google
3. Configure your Kindle email in settings
4. Browse to any article online
5. Click the Hive Reader extension icon
6. Modify the title if needed and click "Send to Kindle"

## Testing EPUB Generation Locally

You can test EPUB generation without user authentication:

```bash
# Start the API
pnpm dev:api

# Send a POST request to the local function
curl -X POST http://localhost:7071/api/sendToKindleLocal \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Article",
    "content": "<p>This is test content.</p>",
    "url": "https://example.com",
    "author": "Test Author"
  }'
```

The EPUB will be saved to `./output/` directory (configurable via `LOCAL_EPUB_OUTPUT_DIR`).

When deployed to Azure, this function requires a function key for authentication.

## Deployment

See [azure-resources.md](./azure-resources.md) for detailed Azure setup instructions.

### Quick Deployment

1. **Set up Azure resources**:
   - Create Cosmos DB with a `users` container
   - Create Azure Functions app
   - Create Static Web App
   - Configure Mailgun domain

2. **Configure GitHub Secrets**:
   - `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - `AZURE_FUNCTIONAPP_PUBLISH_PROFILE`
   - `GOOGLE_CLIENT_ID`
   - `API_URL`
   - `SITE_URL`

3. **Push to main branch**:
   ```bash
   git push origin main
   ```

   GitHub Actions will automatically deploy both the site and API.

4. **Build and publish extension**:
   ```bash
   # Update production URLs in extension/src/config.ts
   pnpm build:extension
   # Upload extension/dist to Chrome Web Store or Edge Add-ons
   ```

## API Endpoints

### Authenticated Endpoints

- `POST /api/sendToKindle` - Send article to user's Kindle (requires auth)
- `GET /api/checkAuth` - Verify authentication status
- `GET /api/getSettings` - Get user settings
- `POST /api/updateSettings` - Update Kindle email

### Public Endpoints

- `POST /api/authCallback` - Handle Google OAuth callback

### Testing Endpoint

- `POST /api/sendToKindleLocal` - Generate EPUB locally (function key auth in production)

## Architecture

### Authentication Flow

1. User clicks "Sign in with Google" on the site
2. Google returns a credential JWT
3. Site sends Google ID and email to `/api/authCallback`
4. API creates/retrieves user from Cosmos DB and returns a JWT
5. JWT is stored in a cookie
6. Extension reads the cookie to authenticate API requests

### Article Sending Flow

1. User clicks extension icon on an article page
2. Content script uses Mozilla Readability to extract article content
3. Extension popup shows extracted title (editable by user)
4. User clicks "Send to Kindle"
5. Extension sends article to `/api/sendToKindle` with auth token
6. API generates EPUB using `epub-gen-memory`
7. API sends EPUB to user's Kindle email via Mailgun
8. User receives browser notification

## Development

### Project Scripts

```bash
# Install dependencies
pnpm install

# Build everything
pnpm build

# Build individual packages
pnpm build:shared
pnpm build:api
pnpm build:site
pnpm build:extension

# Development mode
pnpm dev:api
pnpm dev:site
pnpm dev:extension
```

### Tech Stack

- **Frontend**: Astro, TypeScript, vanilla JavaScript
- **Backend**: Azure Functions (Node.js 18)
- **Database**: Azure Cosmos DB (SQL API)
- **Authentication**: Google OAuth + JWT
- **Email**: Mailgun
- **EPUB Generation**: epub-gen-memory
- **Content Extraction**: Mozilla Readability
- **Hosting**: Azure Static Web Apps + Azure Functions

## Troubleshooting

### Extension Issues

**Extension popup shows "Not authenticated"**
- Make sure you're logged in at http://localhost:4321 (or your production site)
- Check that cookies are enabled
- Verify the site URL in `extension/src/config.ts` matches your site

**"Could not extract article content"**
- The page might not have readable article content
- Try a different article or news site
- Check the browser console for detailed errors

### API Issues

**"Kindle email not configured"**
- Go to the dashboard and set your Kindle email address
- Make sure the email ends with @kindle.com

**"Failed to send email"**
- Verify Mailgun API key and domain in `api/local.settings.json`
- Check that your Mailgun domain is verified
- Ensure the sender email is authorized in Mailgun

### Build Issues

**Module not found errors**
- Run `pnpm build:shared` first
- Make sure all dependencies are installed with `pnpm install`

## Documentation

- [Development Guide](./DEVELOPMENT.md) - Detailed development setup and practices
- [Azure Resources](./azure-resources.md) - Azure deployment and configuration guide

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please open a GitHub issue.