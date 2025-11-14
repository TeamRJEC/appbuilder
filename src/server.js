require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const cloudflareRoutes = require('./routes/cloudflare');
const twilioRoutes = require('./routes/twilio');
const googleDriveRoutes = require('./routes/googleDrive');
const oneDriveRoutes = require('./routes/oneDrive');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/cloudflare', cloudflareRoutes);
app.use('/api/twilio', twilioRoutes);
app.use('/api/google-drive', googleDriveRoutes);
app.use('/api/onedrive', oneDriveRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Cloud Integration App API',
    version: '1.0.0',
    endpoints: {
      cloudflare: {
        'GET /api/cloudflare/zones': 'List all zones',
        'GET /api/cloudflare/dns-records': 'Get DNS records',
        'POST /api/cloudflare/dns-records': 'Create DNS record',
        'GET /api/cloudflare/analytics': 'Get analytics'
      },
      twilio: {
        'POST /api/twilio/sms': 'Send SMS',
        'POST /api/twilio/call': 'Make call',
        'GET /api/twilio/messages': 'List messages',
        'GET /api/twilio/calls': 'List calls'
      },
      googleDrive: {
        'GET /api/google-drive/files': 'List files',
        'POST /api/google-drive/files': 'Upload file',
        'GET /api/google-drive/files/:fileId': 'Download file',
        'DELETE /api/google-drive/files/:fileId': 'Delete file',
        'GET /api/google-drive/auth-url': 'Get OAuth URL',
        'GET /api/google-drive/auth-callback': 'OAuth callback'
      },
      oneDrive: {
        'GET /api/onedrive/files': 'List files',
        'POST /api/onedrive/files': 'Upload file',
        'GET /api/onedrive/files/:itemId': 'Download file',
        'DELETE /api/onedrive/files/:itemId': 'Delete file',
        'GET /api/onedrive/auth-url': 'Get OAuth URL',
        'GET /api/onedrive/auth-callback': 'OAuth callback'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong!'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Cloud Integration App running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} for API documentation`);
});
