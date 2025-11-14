const twilio = require('twilio');

class TwilioIntegration {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.phoneNumber = process.env.TWILIO_PHONE_NUMBER;
  }

  async sendSMS(to, body) {
    try {
      const message = await this.client.messages.create({
        body,
        from: this.phoneNumber,
        to
      });
      return { success: true, data: message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async makeCall(to, url) {
    try {
      const call = await this.client.calls.create({
        url,
        from: this.phoneNumber,
        to
      });
      return { success: true, data: call };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getMessages(limit = 20) {
    try {
      const messages = await this.client.messages.list({ limit });
      return { success: true, data: messages };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getCalls(limit = 20) {
    try {
      const calls = await this.client.calls.list({ limit });
      return { success: true, data: calls };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = TwilioIntegration;
