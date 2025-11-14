const { google } = require('googleapis');

class GoogleDriveIntegration {
  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    if (process.env.GOOGLE_REFRESH_TOKEN) {
      this.oauth2Client.setCredentials({
        refresh_token: process.env.GOOGLE_REFRESH_TOKEN
      });
    }

    this.drive = google.drive({ version: 'v3', auth: this.oauth2Client });
  }

  async listFiles(pageSize = 10) {
    try {
      const response = await this.drive.files.list({
        pageSize,
        fields: 'nextPageToken, files(id, name, mimeType, createdTime, modifiedTime, size)'
      });
      return { success: true, data: response.data.files };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async uploadFile(fileName, mimeType, fileContent) {
    try {
      const response = await this.drive.files.create({
        requestBody: {
          name: fileName,
          mimeType
        },
        media: {
          mimeType,
          body: fileContent
        },
        fields: 'id, name, mimeType'
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async downloadFile(fileId) {
    try {
      const response = await this.drive.files.get(
        { fileId, alt: 'media' },
        { responseType: 'stream' }
      );
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async deleteFile(fileId) {
    try {
      await this.drive.files.delete({ fileId });
      return { success: true, message: 'File deleted successfully' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  getAuthUrl() {
    const scopes = ['https://www.googleapis.com/auth/drive'];
    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes
    });
  }

  async getTokenFromCode(code) {
    try {
      const { tokens } = await this.oauth2Client.getToken(code);
      this.oauth2Client.setCredentials(tokens);
      return { success: true, tokens };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = GoogleDriveIntegration;
