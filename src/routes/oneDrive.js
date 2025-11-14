const express = require('express');
const OneDriveIntegration = require('../integrations/oneDrive');

const router = express.Router();
const oneDrive = new OneDriveIntegration();

router.get('/files', async (req, res) => {
  const top = req.query.top || 10;
  const result = await oneDrive.listFiles(parseInt(top));
  res.json(result);
});

router.post('/files', async (req, res) => {
  const { fileName, fileContent } = req.body;
  const result = await oneDrive.uploadFile(fileName, fileContent);
  res.json(result);
});

router.get('/files/:itemId', async (req, res) => {
  const result = await oneDrive.downloadFile(req.params.itemId);
  res.json(result);
});

router.delete('/files/:itemId', async (req, res) => {
  const result = await oneDrive.deleteFile(req.params.itemId);
  res.json(result);
});

router.get('/auth-url', (req, res) => {
  const url = oneDrive.getAuthUrl();
  res.json({ success: true, authUrl: url });
});

router.get('/auth-callback', async (req, res) => {
  const { code } = req.query;
  const result = await oneDrive.getTokenFromCode(code);
  res.json(result);
});

module.exports = router;
