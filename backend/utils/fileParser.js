const AdmZip = require('adm-zip');
const pdfParse = require('pdf-parse');

/**
 * Extracts plain text from a PDF buffer.
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
async function extractFromPdf(buffer) {
  try {
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    return `[Error reading PDF: ${error.message}]`;
  }
}

/**
 * Recursively parses files, handling PDFs, ZIP archives, and text formats.
 * @param {Array<Object>|Object} uploadedFiles - req.files object or array
 * @returns {Promise<{ combinedText: string, fileDetails: Array<Object>, totalWordCount: number }>}
 */
async function parseUploadedFiles(uploadedFiles) {
  const fileList = Array.isArray(uploadedFiles) 
    ? uploadedFiles 
    : (uploadedFiles ? [uploadedFiles] : []);

  const fileDetails = [];
  let combinedText = '';

  for (const file of fileList) {
    const filename = file.name || 'unnamed_file';
    const ext = filename.split('.').pop().toLowerCase();

    if (ext === 'zip') {
      try {
        const zip = new AdmZip(file.data);
        const zipEntries = zip.getEntries();
        let zipExtractedCount = 0;

        for (const entry of zipEntries) {
          if (entry.isDirectory) continue;

          const entryName = entry.entryName;
          const entryExt = entryName.split('.').pop().toLowerCase();
          const entryBuffer = entry.getData();

          let entryText = '';
          if (entryExt === 'pdf') {
            entryText = await extractFromPdf(entryBuffer);
          } else if (['txt', 'md', 'json', 'csv', 'log', 'html', 'rtf'].includes(entryExt)) {
            entryText = entryBuffer.toString('utf8');
          }

          if (entryText.trim().length > 0) {
            zipExtractedCount++;
            fileDetails.push({
              source: `${filename} -> ${entryName}`,
              type: entryExt,
              sizeBytes: entry.header.size,
              wordCount: entryText.split(/\s+/).filter(Boolean).length
            });

            combinedText += `\n\n--- DOCUMENT START: ${filename} / ${entryName} ---\n`;
            combinedText += entryText.trim();
            combinedText += `\n--- DOCUMENT END: ${filename} / ${entryName} ---\n`;
          }
        }

        if (zipExtractedCount === 0) {
          fileDetails.push({
            source: filename,
            type: 'zip',
            sizeBytes: file.size,
            note: 'No extractable text files (PDF/TXT/MD/JSON) found inside ZIP.'
          });
        }
      } catch (zipErr) {
        console.error('ZIP extraction error:', zipErr);
        fileDetails.push({
          source: filename,
          type: 'zip',
          error: zipErr.message
        });
      }
    } else if (ext === 'pdf') {
      const pdfText = await extractFromPdf(file.data);
      const wordCount = pdfText.split(/\s+/).filter(Boolean).length;
      fileDetails.push({
        source: filename,
        type: 'pdf',
        sizeBytes: file.size,
        wordCount
      });

      combinedText += `\n\n--- DOCUMENT START: ${filename} ---\n`;
      combinedText += pdfText.trim();
      combinedText += `\n--- DOCUMENT END: ${filename} ---\n`;
    } else if (['txt', 'md', 'json', 'csv', 'log'].includes(ext)) {
      const textContent = file.data.toString('utf8');
      const wordCount = textContent.split(/\s+/).filter(Boolean).length;
      fileDetails.push({
        source: filename,
        type: ext,
        sizeBytes: file.size,
        wordCount
      });

      combinedText += `\n\n--- DOCUMENT START: ${filename} ---\n`;
      combinedText += textContent.trim();
      combinedText += `\n--- DOCUMENT END: ${filename} ---\n`;
    } else {
      fileDetails.push({
        source: filename,
        type: ext,
        note: `Unsupported file format (.${ext}). Supported: .pdf, .zip, .txt, .md`
      });
    }
  }

  const totalWordCount = combinedText.split(/\s+/).filter(Boolean).length;

  return {
    combinedText: combinedText.trim(),
    fileDetails,
    totalWordCount
  };
}

module.exports = {
  parseUploadedFiles,
  extractFromPdf
};
