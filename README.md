<div align="center">

# 📄 PaperQuest — AI Academic Paper Analyzer

**AI-powered document analysis: detect AI content, check plagiarism, summarize papers, and chat with your documents**

[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Google Gemini](https://img.shields.io/badge/Gemini%20API-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)

</div>

---

## What This Does

PaperQuest is a full-featured web application that uses Google's Gemini API to analyze academic and professional documents. Upload or paste any document and get instant AI-powered analysis across 7 different tools — all in one dashboard.

---

## Features

| Tool | What it does |
|---|---|
| 🤖 **AI Detector** | Identifies AI-generated content patterns in your document |
| 🔍 **Plagiarism Checker** | Analyzes originality and flags potential content overlap |
| ✏️ **Grammar Analyzer** | Surfaces errors and suggests rewrites |
| 📝 **Summarizer** | Generates concise summaries of lengthy papers |
| 📚 **Study Tools** | Interactive study aids for better retention |
| 💬 **Chat Interface** | Real-time Q&A — ask anything about your document |
| 🔄 **Compare** | Side-by-side comparison of two documents |
| 🧠 **Unified Analysis** | All tools combined into one comprehensive report |

---

## Architecture

```
┌────────────────────────────────────────────────┐
│                   React Frontend                │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐ │
│  │Dashboard │  │ Sidebar  │  │  Navbar      │ │
│  └────┬─────┘  └──────────┘  └──────────────┘ │
│       │                                         │
│  ┌────▼──────────────────────────────────────┐ │
│  │            Analysis Tabs                   │ │
│  │  AI · Plagiarism · Grammar · Summarizer   │ │
│  │  Study · Chat · Compare · Unified         │ │
│  └────┬──────────────────────────────────────┘ │
└───────┼────────────────────────────────────────┘
        │
┌───────▼────────────────────────────────────────┐
│                   Services                      │
│  ┌─────────────────┐  ┌──────────────────────┐ │
│  │  geminiService  │  │    authService        │ │
│  │  (Gemini API)   │  │  (Firebase Auth)      │ │
│  └─────────────────┘  └──────────────────────┘ │
│  ┌─────────────────┐                            │
│  │  storageService │                            │
│  │  (Cloud storage)│                            │
│  └─────────────────┘                            │
└────────────────────────────────────────────────┘
```

---

## Quickstart

### Prerequisites
- Node.js v14+
- Google Gemini API key ([get one here](https://ai.google.dev))
- Firebase project ([set up here](https://firebase.google.com))

### Setup

```bash
# 1. Clone
git clone https://github.com/sahilmulgund/ai_papar_summarizer_and_analyzer.git
cd ai_papar_summarizer_and_analyzer

# 2. Install
npm install

# 3. Configure environment
# Create .env.local in the root directory:
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# 4. Start development server
npm run dev
```

App runs at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript |
| Build tool | Vite |
| AI Inference | Google Gemini API |
| Auth | Firebase Authentication |
| Storage | Firebase Cloud Storage |
| Styling | Custom CSS + Component library |

---

## Project Structure

```
components/
├── AIDetectorTab.tsx        # AI content detection
├── PlagiarismTab.tsx        # Plagiarism analysis
├── GrammarTab.tsx           # Grammar checker
├── SummarizerTab.tsx        # Document summarizer
├── StudyTab.tsx             # Study tools
├── ChatTab.tsx              # Real-time document chat
├── CompareTab.tsx           # Side-by-side comparison
├── UnifiedAnalysisTab.tsx   # Combined analysis
├── Dashboard.tsx            # Main layout
├── LandingPage.tsx
├── Navbar.tsx
├── Sidebar.tsx
└── AuthModal.tsx

services/
├── geminiService.ts         # All Gemini API calls
├── authService.ts           # Firebase Auth
└── storageService.ts        # Document storage
```

---

## Use Cases

- **Students** — check their essays for AI-content before submission
- **Researchers** — summarize long papers quickly, compare literature
- **Academic institutions** — detect AI-generated assignments
- **Writers** — grammar and originality checking in one place

---

<div align="center">

Built by [Saheel Mulgund](https://github.com/sahilmulgund) · [LinkedIn](https://www.linkedin.com/in/saheelmulgund)

</div>
