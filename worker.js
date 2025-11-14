/**
 * Cloud Integration App - Cloudflare Worker
 * Simple integration connecting Cloudflare, Twilio, Google Drive, and Microsoft OneDrive
 */

// Router helper
class Router {
  constructor() {
    this.routes = [];
  }

  get(path, handler) {
    this.routes.push({ method: 'GET', path, handler });
  }

  post(path, handler) {
    this.routes.push({ method: 'POST', path, handler });
  }

  delete(path, handler) {
    this.routes.push({ method: 'DELETE', path, handler });
  }

  async handle(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    for (const route of this.routes) {
      // Check for exact match
      if (route.method === method && route.path === path) {
        return await route.handler(request, env, url);
      }

      // Check for parameter match (e.g., /api/files/:id)
      const routeParts = route.path.split('/');
      const pathParts = path.split('/');

      if (routeParts.length === pathParts.length) {
        let isMatch = true;
        const params = {};

        for (let i = 0; i < routeParts.length; i++) {
          if (routeParts[i].startsWith(':')) {
            params[routeParts[i].slice(1)] = pathParts[i];
          } else if (routeParts[i] !== pathParts[i]) {
            isMatch = false;
            break;
          }
        }

        if (isMatch && route.method === method) {
          return await route.handler(request, env, url, params);
        }
      }
    }

    return jsonResponse({ success: false, error: 'Not found' }, 404);
  }
}

// Helper functions
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

async function handleCORS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

// Cloudflare API Integration
async function cloudflareListZones(env) {
  try {
    const response = await fetch('https://api.cloudflare.com/client/v4/zones', {
      headers: {
        'Authorization': `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    return jsonResponse({ success: true, data: data.result });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function cloudflareGetDNSRecords(env) {
  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${env.CLOUDFLARE_ZONE_ID}/dns_records`,
      {
        headers: {
          'Authorization': `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data: data.result });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function cloudflareCreateDNSRecord(request, env) {
  try {
    const body = await request.json();
    const { type, name, content } = body;

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${env.CLOUDFLARE_ZONE_ID}/dns_records`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type,
          name,
          content,
          ttl: 1,
          proxied: false
        })
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data: data.result });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function cloudflareGetAnalytics(env, url) {
  try {
    const since = url.searchParams.get('since') || '-10080';
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${env.CLOUDFLARE_ZONE_ID}/analytics/dashboard?since=${since}`,
      {
        headers: {
          'Authorization': `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data: data.result });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

// Twilio API Integration
async function twilioSendSMS(request, env) {
  try {
    const body = await request.json();
    const { to, message } = body;

    const auth = btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`);

    const formData = new URLSearchParams();
    formData.append('To', to);
    formData.append('From', env.TWILIO_PHONE_NUMBER);
    formData.append('Body', message);

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formData
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function twilioMakeCall(request, env) {
  try {
    const body = await request.json();
    const { to, url } = body;

    const auth = btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`);

    const formData = new URLSearchParams();
    formData.append('To', to);
    formData.append('From', env.TWILIO_PHONE_NUMBER);
    formData.append('Url', url);

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Calls.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formData
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function twilioGetMessages(env, url) {
  try {
    const limit = url.searchParams.get('limit') || '20';
    const auth = btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`);

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json?PageSize=${limit}`,
      {
        headers: {
          'Authorization': `Basic ${auth}`
        }
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data: data.messages });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function twilioGetCalls(env, url) {
  try {
    const limit = url.searchParams.get('limit') || '20';
    const auth = btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`);

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Calls.json?PageSize=${limit}`,
      {
        headers: {
          'Authorization': `Basic ${auth}`
        }
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data: data.calls });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

// Google Drive API Integration
async function getGoogleAccessToken(env) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: env.GOOGLE_REFRESH_TOKEN,
      grant_type: 'refresh_token'
    })
  });
  const data = await response.json();
  return data.access_token;
}

async function googleDriveListFiles(env, url) {
  try {
    const pageSize = url.searchParams.get('pageSize') || '10';
    const accessToken = await getGoogleAccessToken(env);

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?pageSize=${pageSize}&fields=files(id,name,mimeType,createdTime,modifiedTime,size)`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data: data.files });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function googleDriveUploadFile(request, env) {
  try {
    const body = await request.json();
    const { fileName, mimeType, fileContent } = body;
    const accessToken = await getGoogleAccessToken(env);

    // Create metadata
    const metadata = {
      name: fileName,
      mimeType: mimeType || 'text/plain'
    };

    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      `Content-Type: ${mimeType || 'text/plain'}\r\n\r\n` +
      fileContent +
      closeDelimiter;

    const response = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body: multipartRequestBody
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function googleDriveDeleteFile(env, params) {
  try {
    const accessToken = await getGoogleAccessToken(env);

    await fetch(
      `https://www.googleapis.com/drive/v3/files/${params.fileId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    );
    return jsonResponse({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

// Microsoft OneDrive API Integration
async function getOneDriveAccessToken(env) {
  const response = await fetch(
    `https://login.microsoftonline.com/${env.MICROSOFT_TENANT_ID}/oauth2/v2.0/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.MICROSOFT_CLIENT_ID,
        client_secret: env.MICROSOFT_CLIENT_SECRET,
        refresh_token: env.MICROSOFT_REFRESH_TOKEN,
        grant_type: 'refresh_token',
        scope: 'https://graph.microsoft.com/.default'
      })
    }
  );
  const data = await response.json();
  return data.access_token;
}

async function oneDriveListFiles(env, url) {
  try {
    const top = url.searchParams.get('top') || '10';
    const accessToken = await getOneDriveAccessToken(env);

    const response = await fetch(
      `https://graph.microsoft.com/v1.0/me/drive/root/children?$top=${top}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data: data.value });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function oneDriveUploadFile(request, env) {
  try {
    const body = await request.json();
    const { fileName, fileContent } = body;
    const accessToken = await getOneDriveAccessToken(env);

    const response = await fetch(
      `https://graph.microsoft.com/v1.0/me/drive/root:/${fileName}:/content`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'text/plain'
        },
        body: fileContent
      }
    );
    const data = await response.json();
    return jsonResponse({ success: true, data });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

async function oneDriveDeleteFile(env, params) {
  try {
    const accessToken = await getOneDriveAccessToken(env);

    await fetch(
      `https://graph.microsoft.com/v1.0/me/drive/items/${params.itemId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    );
    return jsonResponse({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message }, 500);
  }
}

// Setup routes
const router = new Router();

// Home / Health check
router.get('/', async () => {
  return jsonResponse({
    success: true,
    message: 'Cloud Integration App - Cloudflare Worker',
    version: '2.0.0',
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
        'DELETE /api/google-drive/files/:fileId': 'Delete file'
      },
      oneDrive: {
        'GET /api/onedrive/files': 'List files',
        'POST /api/onedrive/files': 'Upload file',
        'DELETE /api/onedrive/files/:itemId': 'Delete file'
      }
    }
  });
});

// Cloudflare routes
router.get('/api/cloudflare/zones', async (req, env) => cloudflareListZones(env));
router.get('/api/cloudflare/dns-records', async (req, env) => cloudflareGetDNSRecords(env));
router.post('/api/cloudflare/dns-records', async (req, env) => cloudflareCreateDNSRecord(req, env));
router.get('/api/cloudflare/analytics', async (req, env, url) => cloudflareGetAnalytics(env, url));

// Twilio routes
router.post('/api/twilio/sms', async (req, env) => twilioSendSMS(req, env));
router.post('/api/twilio/call', async (req, env) => twilioMakeCall(req, env));
router.get('/api/twilio/messages', async (req, env, url) => twilioGetMessages(env, url));
router.get('/api/twilio/calls', async (req, env, url) => twilioGetCalls(env, url));

// Google Drive routes
router.get('/api/google-drive/files', async (req, env, url) => googleDriveListFiles(env, url));
router.post('/api/google-drive/files', async (req, env) => googleDriveUploadFile(req, env));
router.delete('/api/google-drive/files/:fileId', async (req, env, url, params) => googleDriveDeleteFile(env, params));

// OneDrive routes
router.get('/api/onedrive/files', async (req, env, url) => oneDriveListFiles(env, url));
router.post('/api/onedrive/files', async (req, env) => oneDriveUploadFile(req, env));
router.delete('/api/onedrive/files/:itemId', async (req, env, url, params) => oneDriveDeleteFile(env, params));

// Main fetch handler
export default {
  async fetch(request, env, ctx) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return handleCORS();
    }

    try {
      return await router.handle(request, env);
    } catch (error) {
      return jsonResponse({ success: false, error: error.message }, 500);
    }
  }
};
