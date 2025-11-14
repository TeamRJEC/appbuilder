const { Client } = require('@microsoft/microsoft-graph-client');
const axios = require('axios');

class OneDriveIntegration {
  constructor() {
    this.clientId = process.env.MICROSOFT_CLIENT_ID;
    this.clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
    this.tenantId = process.env.MICROSOFT_TENANT_ID;
    this.redirectUri = process.env.MICROSOFT_REDIRECT_URI;
    this.refreshToken = process.env.MICROSOFT_REFRESH_TOKEN;
    this.accessToken = null;
  }

  async getAccessToken() {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await axios.post(
        `https://login.microsoftonline.com/${this.tenantId}/oauth2/v2.0/token`,
        new URLSearchParams({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          refresh_token: this.refreshToken,
          grant_type: 'refresh_token',
          scope: 'https://graph.microsoft.com/.default'
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      this.accessToken = response.data.access_token;
      return this.accessToken;
    } catch (error) {
      throw new Error(`Failed to get access token: ${error.message}`);
    }
  }

  async getClient() {
    if (!this.accessToken) {
      await this.getAccessToken();
    }

    return Client.init({
      authProvider: (done) => {
        done(null, this.accessToken);
      }
    });
  }

  async listFiles(top = 10) {
    try {
      const client = await this.getClient();
      const result = await client
        .api('/me/drive/root/children')
        .top(top)
        .get();
      return { success: true, data: result.value };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async uploadFile(fileName, fileContent) {
    try {
      const client = await this.getClient();
      const result = await client
        .api(`/me/drive/root:/${fileName}:/content`)
        .put(fileContent);
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async downloadFile(itemId) {
    try {
      const client = await this.getClient();
      const result = await client
        .api(`/me/drive/items/${itemId}/content`)
        .get();
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async deleteFile(itemId) {
    try {
      const client = await this.getClient();
      await client.api(`/me/drive/items/${itemId}`).delete();
      return { success: true, message: 'File deleted successfully' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  getAuthUrl() {
    const scopes = 'Files.ReadWrite.All offline_access';
    return `https://login.microsoftonline.com/${this.tenantId}/oauth2/v2.0/authorize?` +
      `client_id=${this.clientId}` +
      `&response_type=code` +
      `&redirect_uri=${encodeURIComponent(this.redirectUri)}` +
      `&scope=${encodeURIComponent(scopes)}`;
  }

  async getTokenFromCode(code) {
    try {
      const response = await axios.post(
        `https://login.microsoftonline.com/${this.tenantId}/oauth2/v2.0/token`,
        new URLSearchParams({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          code,
          redirect_uri: this.redirectUri,
          grant_type: 'authorization_code',
          scope: 'https://graph.microsoft.com/.default'
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      return { success: true, tokens: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = OneDriveIntegration;
