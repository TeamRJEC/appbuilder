const express = require('express');
const CloudflareIntegration = require('../integrations/cloudflare');

const router = express.Router();
const cloudflare = new CloudflareIntegration();

router.get('/zones', async (req, res) => {
  const result = await cloudflare.listZones();
  res.json(result);
});

router.get('/dns-records', async (req, res) => {
  const result = await cloudflare.getDNSRecords();
  res.json(result);
});

router.post('/dns-records', async (req, res) => {
  const { type, name, content } = req.body;
  const result = await cloudflare.createDNSRecord(type, name, content);
  res.json(result);
});

router.get('/analytics', async (req, res) => {
  const since = req.query.since || -10080;
  const result = await cloudflare.getAnalytics(parseInt(since));
  res.json(result);
});

module.exports = router;
