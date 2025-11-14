# Cloud Integration App

A simple application that integrates Cloudflare, Twilio, Google Drive, and Microsoft OneDrive APIs into a single REST API. Available in two versions:

1. **Cloudflare Worker** (recommended) - Serverless, globally distributed
2. **Node.js/Express** - Traditional server deployment

## Features

- **Cloudflare**: Manage DNS records, zones, and view analytics
- **Twilio**: Send SMS, make calls, and view message/call history
- **Google Drive**: List, upload, download, and delete files
- **Microsoft OneDrive**: List, upload, download, and delete files

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- API credentials for:
  - Cloudflare (API Token, Account ID, Zone ID)
  - Twilio (Account SID, Auth Token, Phone Number)
  - Google Drive (Client ID, Client Secret, Refresh Token)
  - Microsoft OneDrive (Client ID, Client Secret, Tenant ID, Refresh Token)

## Installation

### Option A: Cloudflare Worker Deployment (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd appbuilder
```

2. Install dependencies:
```bash
npm install
```

3. Login to Cloudflare:
```bash
npx wrangler login
```

4. Update `wrangler.toml` with your Cloudflare Account ID (optional, wrangler can auto-detect)

5. Set up secrets for your worker:
```bash
# Cloudflare
npx wrangler secret put CLOUDFLARE_API_TOKEN
npx wrangler secret put CLOUDFLARE_ZONE_ID

# Twilio
npx wrangler secret put TWILIO_ACCOUNT_SID
npx wrangler secret put TWILIO_AUTH_TOKEN
npx wrangler secret put TWILIO_PHONE_NUMBER

# Google Drive
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put GOOGLE_REFRESH_TOKEN

# Microsoft OneDrive
npx wrangler secret put MICROSOFT_CLIENT_ID
npx wrangler secret put MICROSOFT_CLIENT_SECRET
npx wrangler secret put MICROSOFT_TENANT_ID
npx wrangler secret put MICROSOFT_REFRESH_TOKEN
```

6. Deploy to Cloudflare Workers:
```bash
npm run worker:deploy
```

Your worker will be live at: `https://cloud-integration-app.<your-subdomain>.workers.dev`

### Option B: Node.js/Express Deployment

1. Clone the repository:
```bash
git clone <repository-url>
cd appbuilder
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` file and add your API credentials

## Configuration

### Cloudflare Setup
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Get your API Token from Profile > API Tokens
3. Find your Account ID and Zone ID in your domain dashboard

### Twilio Setup
1. Go to [Twilio Console](https://console.twilio.com/)
2. Get your Account SID and Auth Token
3. Get a Twilio phone number

### Google Drive Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project and enable Google Drive API
3. Create OAuth 2.0 credentials
4. Get authorization code and exchange for refresh token
5. Use the `/api/google-drive/auth-url` endpoint to get OAuth URL

### Microsoft OneDrive Setup
1. Go to [Azure Portal](https://portal.azure.com/)
2. Register an application in Azure AD
3. Add Microsoft Graph API permissions (Files.ReadWrite.All)
4. Create a client secret
5. Use the `/api/onedrive/auth-url` endpoint to get OAuth URL

## Usage

### Cloudflare Worker

Test locally:
```bash
npm run worker:dev
```
This starts a local development server at `http://localhost:8787`

Deploy to production:
```bash
npm run worker:deploy
```

View logs:
```bash
npm run worker:tail
```

### Node.js/Express Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Root
- `GET /` - API documentation and health check

### Cloudflare
- `GET /api/cloudflare/zones` - List all zones
- `GET /api/cloudflare/dns-records` - Get DNS records
- `POST /api/cloudflare/dns-records` - Create DNS record
  ```json
  {
    "type": "A",
    "name": "subdomain",
    "content": "192.168.1.1"
  }
  ```
- `GET /api/cloudflare/analytics?since=-10080` - Get analytics

### Twilio
- `POST /api/twilio/sms` - Send SMS
  ```json
  {
    "to": "+1234567890",
    "body": "Hello from Cloud Integration App!"
  }
  ```
- `POST /api/twilio/call` - Make call
  ```json
  {
    "to": "+1234567890",
    "url": "http://demo.twilio.com/docs/voice.xml"
  }
  ```
- `GET /api/twilio/messages?limit=20` - List messages
- `GET /api/twilio/calls?limit=20` - List calls

### Google Drive
- `GET /api/google-drive/files?pageSize=10` - List files
- `POST /api/google-drive/files` - Upload file
  ```json
  {
    "fileName": "test.txt",
    "mimeType": "text/plain",
    "fileContent": "Hello World"
  }
  ```
- `GET /api/google-drive/files/:fileId` - Download file
- `DELETE /api/google-drive/files/:fileId` - Delete file
- `GET /api/google-drive/auth-url` - Get OAuth URL
- `GET /api/google-drive/auth-callback?code=CODE` - OAuth callback

### Microsoft OneDrive
- `GET /api/onedrive/files?top=10` - List files
- `POST /api/onedrive/files` - Upload file
  ```json
  {
    "fileName": "test.txt",
    "fileContent": "Hello World"
  }
  ```
- `GET /api/onedrive/files/:itemId` - Download file
- `DELETE /api/onedrive/files/:itemId` - Delete file
- `GET /api/onedrive/auth-url` - Get OAuth URL
- `GET /api/onedrive/auth-callback?code=CODE` - OAuth callback

## Example Usage

### Send an SMS via Twilio
```bash
curl -X POST http://localhost:3000/api/twilio/sms \
  -H "Content-Type: application/json" \
  -d '{
    "to": "+1234567890",
    "body": "Hello from the Cloud Integration App!"
  }'
```

### List Google Drive Files
```bash
curl http://localhost:3000/api/google-drive/files?pageSize=10
```

### Create Cloudflare DNS Record
```bash
curl -X POST http://localhost:3000/api/cloudflare/dns-records \
  -H "Content-Type: application/json" \
  -d '{
    "type": "A",
    "name": "api",
    "content": "192.168.1.1"
  }'
```

## Project Structure

```
appbuilder/
├── worker.js                   # Cloudflare Worker (main deployment)
├── wrangler.toml               # Cloudflare Workers configuration
├── src/
│   ├── integrations/
│   │   ├── cloudflare.js       # Cloudflare API wrapper (Node.js)
│   │   ├── twilio.js           # Twilio API wrapper (Node.js)
│   │   ├── googleDrive.js      # Google Drive API wrapper (Node.js)
│   │   └── oneDrive.js         # OneDrive API wrapper (Node.js)
│   ├── routes/
│   │   ├── cloudflare.js       # Cloudflare routes (Node.js)
│   │   ├── twilio.js           # Twilio routes (Node.js)
│   │   ├── googleDrive.js      # Google Drive routes (Node.js)
│   │   └── oneDrive.js         # OneDrive routes (Node.js)
│   └── server.js               # Main Express server (Node.js)
├── .env.example                # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Error Handling

All API responses follow this format:

Success:
```json
{
  "success": true,
  "data": { ... }
}
```

Error:
```json
{
  "success": false,
  "error": "Error message"
}
```

## Security Notes

- Never commit your `.env` file
- Keep your API credentials secure
- Use HTTPS in production
- Implement rate limiting for production use
- Add authentication/authorization as needed
- For Cloudflare Workers, secrets are automatically encrypted and secure

## Why Cloudflare Workers?

- **Serverless**: No infrastructure to manage
- **Global**: Deployed to 300+ data centers worldwide
- **Fast**: Low latency with edge computing
- **Scalable**: Automatically scales with traffic
- **Cost-effective**: Pay only for what you use (free tier available)
- **Simple deployment**: One command to deploy globally

## Development Tips

### Testing the Worker Locally

The worker can be tested locally using:
```bash
npm run worker:dev
```

This starts a local server that mimics the Cloudflare Workers environment.

### Environment Variables vs Secrets

For Cloudflare Workers:
- Use `wrangler secret put` for sensitive data (API keys, tokens)
- Use `[vars]` in `wrangler.toml` for non-sensitive configuration

### Debugging

View real-time logs from your deployed worker:
```bash
npm run worker:tail
```

### Updating Secrets

To update a secret after deployment:
```bash
npx wrangler secret put SECRET_NAME
```

## API Rate Limits

Be aware of rate limits for each service:
- **Cloudflare API**: 1,200 requests per 5 minutes
- **Twilio API**: Varies by account type
- **Google Drive API**: 1,000 requests per 100 seconds per user
- **Microsoft Graph API**: Varies by endpoint

## License

MIT
