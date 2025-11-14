const Cloudflare = require('cloudflare');

class CloudflareIntegration {
  constructor() {
    this.client = new Cloudflare({
      token: process.env.CLOUDFLARE_API_TOKEN
    });
    this.accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    this.zoneId = process.env.CLOUDFLARE_ZONE_ID;
  }

  async listZones() {
    try {
      const zones = await this.client.zones.list();
      return { success: true, data: zones.result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getDNSRecords() {
    try {
      const records = await this.client.dnsRecords.browse(this.zoneId);
      return { success: true, data: records.result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async createDNSRecord(type, name, content) {
    try {
      const record = await this.client.dnsRecords.add(this.zoneId, {
        type,
        name,
        content,
        ttl: 1,
        proxied: false
      });
      return { success: true, data: record.result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getAnalytics(since = -10080) {
    try {
      const analytics = await this.client.zones.analytics.dashboard(this.zoneId, {
        since
      });
      return { success: true, data: analytics.result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = CloudflareIntegration;
