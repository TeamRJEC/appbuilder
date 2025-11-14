const express = require('express');
const TwilioIntegration = require('../integrations/twilio');

const router = express.Router();
const twilio = new TwilioIntegration();

router.post('/sms', async (req, res) => {
  const { to, body } = req.body;
  const result = await twilio.sendSMS(to, body);
  res.json(result);
});

router.post('/call', async (req, res) => {
  const { to, url } = req.body;
  const result = await twilio.makeCall(to, url);
  res.json(result);
});

router.get('/messages', async (req, res) => {
  const limit = req.query.limit || 20;
  const result = await twilio.getMessages(parseInt(limit));
  res.json(result);
});

router.get('/calls', async (req, res) => {
  const limit = req.query.limit || 20;
  const result = await twilio.getCalls(parseInt(limit));
  res.json(result);
});

module.exports = router;
