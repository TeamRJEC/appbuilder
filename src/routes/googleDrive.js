const express = require('express');
const GoogleDriveIntegration = require('../integrations/googleDrive');

const router = express.Router();
const googleDrive = new GoogleDriveIntegration();

router.get('/files', async (req, res) => {
  const pageSize = req.query.pageSize || 10;
  const result = await googleDrive.listFiles(parseInt(pageSize));
  res.json(result);
});

router.post('/files', async (req, res) => {
  const { fileName, mimeType, fileContent } = req.body;
  const result = await googleDrive.uploadFile(fileName, mimeType, fileContent);
  res.json(result);
});

router.get('/files/:fileId', async (req, res) => {
  const result = await googleDrive.downloadFile(req.params.fileId);
  if (result.success) {
    result.data.pipe(res);
  } else {
    res.json(result);
  }
});

router.delete('/files/:fileId', async (req, res) => {
  const result = await googleDrive.deleteFile(req.params.fileId);
  res.json(result);
});

router.get('/auth-url', (req, res) => {
  const url = googleDrive.getAuthUrl();
  res.json({ success: true, authUrl: url });
});

router.get('/auth-callback', async (req, res) => {
  const { code } = req.query;
  const result = await googleDrive.getTokenFromCode(code);
  res.json(result);
});

module.exports = router;
