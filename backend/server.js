require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const path = require('path');
const { parseUploadedFiles } = require('./utils/fileParser');
const { analyzeContent } = require('./utils/llmService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(fileUpload({
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB max
  useTempFiles: false,
  abortOnLimit: true
}));

// Health & Status check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    configuredProvider: process.env.LLM_PROVIDER || 'openai',
    hasOpenAiKey: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim()),
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim())
  });
});

// File upload and document analysis endpoint
app.post('/api/analyze', async (req, res) => {
  try {
    const customApiKey = req.headers['x-api-key'] || req.body.apiKey;
    const customProvider = req.headers['x-provider'] || req.body.provider;

    let combinedText = '';
    let fileDetails = [];
    let totalWordCount = 0;

    // Check if files were uploaded
    if (req.files && (req.files.files || req.files.file)) {
      const rawFiles = req.files.files || req.files.file;
      const parsed = await parseUploadedFiles(rawFiles);
      combinedText = parsed.combinedText;
      fileDetails = parsed.fileDetails;
      totalWordCount = parsed.totalWordCount;
    } else if (req.body.text && req.body.text.trim()) {
      // Direct raw text analysis fallback
      combinedText = req.body.text.trim();
      totalWordCount = combinedText.split(/\s+/).filter(Boolean).length;
      fileDetails.push({
        source: req.body.documentTitle || 'Direct Text Input',
        type: 'text',
        wordCount: totalWordCount
      });
    } else {
      return res.status(400).json({
        error: 'No files or text provided. Please upload a PDF or ZIP file (or provide raw text).'
      });
    }

    if (!combinedText || combinedText.trim().length === 0) {
      return res.status(422).json({
        error: 'No readable text could be extracted from the uploaded document(s).',
        fileDetails
      });
    }

    // Run LLM parsing & summarization
    const analysis = await analyzeContent(
      combinedText, 
      fileDetails, 
      customApiKey, 
      customProvider
    );

    const primaryFileName = fileDetails.length > 0 ? fileDetails[0].source : 'document';

    return res.json({
      success: true,
      filename: primaryFileName,
      createdAt: new Date().toISOString(),
      metadata: {
        fileDetails,
        totalWordCount,
        characterCount: combinedText.length
      },
      analysis
    });

  } catch (error) {
    console.error('Analysis error:', error);
    return res.status(500).json({
      error: 'Failed to process and analyze document.',
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Document Analyzer backend running on http://localhost:${PORT}`);
});
