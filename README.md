# PaperQuest

A comprehensive web application for document analysis, writing assistance, and academic integrity checking.

## Features

- **AI Detection**: Detect AI-generated content in documents
- **Plagiarism Detection**: Check for plagiarism and content originality
- **Grammar Check**: Analyze and improve grammar in your writing
- **Summarizer**: Generate concise summaries of lengthy documents
- **Study Tools**: Interactive study features for better learning
- **Chat Interface**: Real-time chat for document analysis and assistance
- **Compare**: Compare multiple documents side by side
- **Unified Analysis**: Comprehensive analysis combining multiple tools

## Tech Stack

- **Frontend**: React with TypeScript
- **Build Tool**: Vite
- **UI Components**: Custom React components
- **Authentication**: Firebase Authentication (authService)
- **AI Services**: Google Gemini API (geminiService)
- **Storage**: Cloud-based storage (storageService)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/paperQuest.git
cd paperQuest
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory with the following:
```
VITE_GEMINI_API_KEY=your_gemini_api_key
```

## Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Build

Build for production:
```bash
npm run build
```

## Project Structure

```
components/
├── AIDetectorTab.tsx
├── AuthModal.tsx
├── ChatTab.tsx
├── CompareTab.tsx
├── Dashboard.tsx
├── DemoModal.tsx
├── GrammarTab.tsx
├── LandingPage.tsx
├── Navbar.tsx
├── PlagiarismTab.tsx
├── Sidebar.tsx
├── Spinner.tsx
├── StudyTab.tsx
├── SummarizerTab.tsx
└── UnifiedAnalysisTab.tsx

services/
├── authService.ts
├── geminiService.ts
└── storageService.ts
```

## Usage

1. **Sign Up/Login**: Create an account using the authentication modal
2. **Dashboard**: Access various analysis tools from the dashboard
3. **Select Tool**: Choose from AI Detection, Plagiarism Check, Grammar Analysis, or other features
4. **Upload/Input**: Paste or upload your document
5. **Analyze**: Click analyze to get results
6. **Review Results**: View detailed analysis and recommendations

## API Services

### Gemini Service
Provides AI-powered text analysis and generation capabilities through Google Gemini API.

### Authentication Service
Handles user authentication and session management.

### Storage Service
Manages document storage and retrieval.

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please create an issue in the repository.

---

**Note**: This project is designed for academic and professional writing assistance. Always ensure compliance with plagiarism policies and academic integrity guidelines when using these tools.
