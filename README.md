# DocuInsight AI - PDF & ZIP Document Analyzer

A full-stack, professional document analysis web application. It processes single or multiple **PDF** documents and **ZIP** archives (extracting nested PDFs and text files), parses and structures their contents using an **LLM API** (OpenAI GPT-4o / GPT-3.5 or Google Gemini), and presents precise topics, key takeaways, and summaries.

---

## 🌟 Key Features

1. **Multi-Format Ingestion**:
   - **PDF Parsing**: High-fidelity text extraction via `pdf-parse`.
   - **ZIP Archive Unpacking**: Automatically extracts all contained files (nested PDFs, TXT, Markdown, JSON) via `adm-zip`.
   - Direct text input & quick sample testing.

2. **AI-Powered Structured Analysis**:
   - Executive overview summary.
   - Distinct, numbered topics with category tags.
   - Actionable key takeaways and supporting evidence bullet points.
   - Recommended action items.
   - **Graceful Local Fallback**: Can run instantly out-of-the-box even without an API key for quick local testing.

3. **Intuitive & Responsive UI**:
   - Modern drag-and-drop zone with animated feedback.
   - Selected files queue with file-type badges and size calculation.
   - **Dark Mode / Light Mode Toggle**: Smooth theme transition, saved in `localStorage`.
   - **Search History**: Persistent analysis log stored in `localStorage` with full-text search, quick reload, and deletion controls.
   - **Export to PDF**: One-click printable PDF report generation using `html2pdf.js`.
   - In-app **API Key & Provider Settings modal** (OpenAI / Google Gemini).

---

## 📁 Project Structure

```
document-analyzer/
├── backend/
│   ├── utils/
│   │   ├── fileParser.js        # Handles PDF and ZIP archive extraction
│   │   └── llmService.js        # LLM dispatcher (OpenAI, Gemini & smart fallback)
│   ├── .env.example             # Template for API keys and port configuration
│   ├── .env                     # Local configuration
│   ├── package.json             # Backend dependencies (express, adm-zip, pdf-parse, etc.)
│   └── server.js                # Express REST API
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx       # Branding, theme toggle, and status indicators
│   │   │   ├── UploadArea.jsx   # Drag-and-drop zone & file chip manager
│   │   │   ├── SummaryDisplay.jsx # Structured topics, actions & PDF exporter
│   │   │   ├── SearchHistory.jsx # Slide-over persistent history drawer
│   │   │   └── SettingsModal.jsx # Browser API key & provider configuration
│   │   ├── App.jsx              # Main React state coordinator
│   │   ├── main.jsx             # React DOM root entry
│   │   └── styles.css           # Modern CSS theme system (Dark/Light + Print)
│   ├── index.html
│   ├── vite.config.js           # Vite dev server with proxy to backend :5000
│   └── package.json
├── package.json                 # Convenience orchestration scripts
└── README.md
```

---

## 🚀 Getting Started

### 1. Install Dependencies

Open a terminal in the `document-analyzer` directory and run:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables (Optional)

The application includes an intelligent fallback analyzer so you can test it immediately without an API key!

To enable live LLM generation:
1. Open `backend/.env`
2. Add your OpenAI API key or Gemini API key:
   ```env
   PORT=5000
   LLM_PROVIDER=openai
   OPENAI_API_KEY=sk-proj-...
   # Or for Gemini:
   # LLM_PROVIDER=gemini
   # GEMINI_API_KEY=AIzaSy...
   ```
*(You can also set your API key directly inside the web UI using the Settings icon in the top right!)*

### 3. Run the Application

#### Start the Backend Server (Port 5000)
```bash
cd backend
npm start
```

#### Start the Frontend App (Port 3000)
In a second terminal window:
```bash
cd frontend
npm run dev
```

Open your browser to:
👉 **`http://localhost:3000`**

---

## 🧪 Testing with Sample Files

- Click **"⚡ Try Sample Architecture Document"** in the UI to immediately see how the analysis and export work.
- Drag and drop any **.pdf** document or a **.zip** containing multiple documents to test extraction and summarization.
- Click **"Export to PDF"** to download the polished report.
- Switch between **Light** and **Dark** themes with the sun/moon button in the top header.
- Re-open past analyses at any time using the **History** button.
