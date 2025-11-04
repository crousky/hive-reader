# Development Guide

This guide covers local development setup and best practices for the Hive Reader project.

## Development Environment Setup

### Required Tools

1. **Node.js 18+**: Download from [nodejs.org](https://nodejs.org/)
2. **pnpm 8+**: Install with `npm install -g pnpm`
3. **Azure Functions Core Tools**: Install with `npm install -g azure-functions-core-tools@4`
4. **VS Code** (recommended): With these extensions:
   - Azure Functions
   - Astro
   - ESLint
   - TypeScript and JavaScript

### Initial Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd hive-reader
   ```

2. Install all dependencies:
   ```bash
   pnpm install
   ```

3. Build the shared package (required before running other packages):
   ```bash
   pnpm build:shared
   ```

## Local Development

### Running the API (Azure Functions)

1. Set up `api/local.settings.json`:
   ```bash
   cp api/local.settings.json.example api/local.settings.json
   ```

2. For local development without Azure Cosmos DB, you can use the Cosmos DB Emulator:
   - Download from [Microsoft Docs](https://docs.microsoft.com/azure/cosmos-db/local-emulator)
   - Update `COSMOS_DB_ENDPOINT` to `https://localhost:8081`
   - Use the default emulator key

3. Start the Functions runtime:
   ```bash
   pnpm dev:api
   ```

   The API will be available at http://localhost:7071/api

### Running the Site (Astro)

1. Set up `site/.env`:
   ```bash
   cp site/.env.example site/.env
   ```

2. Update with your Google OAuth credentials:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create OAuth credentials
   - Add `http://localhost:4321` to authorized origins

3. Start the dev server:
   ```bash
   pnpm dev:site
   ```

   The site will be available at http://localhost:4321

### Building the Extension

1. Set up `extension/.env`:
   ```bash
   cp extension/.env.example extension/.env
   ```

2. Build in development mode (watches for changes):
   ```bash
   pnpm dev:extension
   ```

3. Or build once for production:
   ```bash
   pnpm build:extension
   ```

4. Load the extension in Chrome/Edge:
   - Navigate to `chrome://extensions/` or `edge://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `extension/dist` folder

## Testing

### Testing the Full Flow Locally

1. Start all services:
   ```bash
   # Terminal 1
   pnpm dev:api

   # Terminal 2
   pnpm dev:site

   # Terminal 3
   pnpm dev:extension
   ```

2. Load the extension in your browser

3. Visit http://localhost:4321 and sign in with Google

4. Configure your Kindle email in settings

5. Navigate to any article (e.g., a blog post or news article)

6. Click the extension icon and send to Kindle

### Testing EPUB Generation Without Email

Use the local function endpoint:

```bash
curl -X POST http://localhost:7071/api/sendToKindleLocal \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Sample Article",
    "content": "<h1>Test</h1><p>This is a test article with <strong>formatted</strong> content.</p>",
    "url": "https://example.com/article",
    "author": "Test Author"
  }'
```

Check the `./output/` directory for the generated EPUB.

### Testing Content Extraction

To test the Readability extraction without the full extension:

1. Create a test HTML file
2. Open it in your browser
3. Open the browser console
4. Run:
   ```javascript
   import { Readability } from '@mozilla/readability';
   const article = new Readability(document).parse();
   console.log(article);
   ```

## Code Organization

### Shared Package (`/shared`)

Contains TypeScript types used across all packages. This must be built before other packages.

**Key files:**
- `src/types.ts` - All shared TypeScript interfaces

### API Package (`/api`)

Azure Functions backend.

**Key directories:**
- `src/functions/` - Azure Function definitions
- `src/utils/` - Utility functions (database, EPUB, email, auth)

**Key files:**
- `host.json` - Functions runtime configuration
- `local.settings.json` - Local environment variables (not committed)

### Site Package (`/site`)

Astro-based static site.

**Key directories:**
- `src/pages/` - Route pages
- `src/layouts/` - Layout components
- `src/lib/` - Utility functions and API clients

**Key files:**
- `astro.config.mjs` - Astro configuration
- `staticwebapp.config.json` - Azure Static Web Apps config

### Extension Package (`/extension`)

Chrome/Edge browser extension.

**Key files:**
- `manifest.json` - Extension manifest
- `src/popup.ts` - Popup UI logic
- `src/content.ts` - Content script (runs on web pages)
- `src/background.ts` - Background service worker
- `webpack.config.js` - Build configuration

## Common Tasks

### Adding a New API Endpoint

1. Create a new file in `api/src/functions/`:
   ```typescript
   import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';

   export async function myFunction(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
     // Your logic here
     return {
       status: 200,
       jsonBody: { success: true }
     };
   }

   app.http('myFunction', {
     methods: ['GET', 'POST'],
     authLevel: 'anonymous',
     handler: myFunction
   });
   ```

2. The function will be automatically available at `/api/myFunction`

### Adding a New Page to the Site

1. Create a new file in `site/src/pages/`:
   ```astro
   ---
   import Layout from '../layouts/Layout.astro';
   ---

   <Layout title="My Page">
     <div class="container">
       <h1>My Page</h1>
     </div>
   </Layout>
   ```

2. The page will be available at `/my-page`

### Updating Extension UI

1. Edit `extension/src/popup.html` for structure
2. Edit `extension/src/popup.css` for styles
3. Edit `extension/src/popup.ts` for behavior
4. Rebuild with `pnpm build:extension`
5. Reload extension in browser

## Debugging

### Debugging Azure Functions

1. In VS Code, add a breakpoint in your function code
2. Press F5 or use "Debug > Start Debugging"
3. The Functions runtime will start with the debugger attached

### Debugging the Extension

1. Open `chrome://extensions/`
2. Find Hive Reader and click "background page" or "service worker"
3. Use the DevTools console to see logs from `background.ts`

For popup debugging:
1. Right-click the extension icon
2. Select "Inspect popup"
3. DevTools will open for the popup

For content script debugging:
1. Open any webpage
2. Open DevTools (F12)
3. Content script logs will appear in the console

### Debugging the Site

1. Run `pnpm dev:site`
2. Open http://localhost:4321
3. Use browser DevTools as normal

## Performance Considerations

### EPUB Generation

- EPUB generation is CPU-intensive
- Azure Functions have a 5-minute timeout (10 minutes on Premium plans)
- For very long articles, consider implementing pagination or chunking

### Cosmos DB

- Use partition keys effectively (currently `/id` for users)
- Monitor Request Unit (RU) consumption
- Consider using serverless tier for development and low-traffic apps

### Extension Content Script

- Content script runs on every page
- Keep the extraction logic fast
- Only extract content when the user clicks the extension icon

## Best Practices

### TypeScript

- Always define types for function parameters and return values
- Use the shared types from `@hive-reader/shared`
- Enable strict mode in `tsconfig.json`

### Error Handling

- Always catch and log errors
- Return user-friendly error messages
- Use try-catch blocks in async functions

### Security

- Never commit `.env`, `local.settings.json`, or other secrets
- Use environment variables for all sensitive data
- Validate all user input
- Use JWT tokens for authentication
- Set appropriate CORS policies

### Git Workflow

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes and commit: `git commit -m "Add my feature"`
3. Push and create a pull request: `git push origin feature/my-feature`
4. After review, merge to main

## Troubleshooting

### "Cannot find module '@hive-reader/shared'"

Run `pnpm build:shared` first. The shared package must be built before other packages can use it.

### Azure Functions port already in use

Change the port in `api/local.settings.json`:
```json
{
  "Host": {
    "LocalHttpPort": 7072
  }
}
```

### Extension not loading

1. Check for errors in `chrome://extensions/`
2. Make sure `webpack.config.js` is copying all necessary files
3. Verify `manifest.json` is valid

### CORS errors in browser

1. Check `host.json` CORS settings in the API
2. Verify the API URL in the site and extension configs
3. Ensure cookies are allowed for localhost

## Resources

- [Azure Functions Documentation](https://docs.microsoft.com/azure/azure-functions/)
- [Astro Documentation](https://docs.astro.build/)
- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Cosmos DB Documentation](https://docs.microsoft.com/azure/cosmos-db/)
- [Mailgun Documentation](https://documentation.mailgun.com/)
