# VoteJaano - Election Process Education Platform

## Chosen Vertical
**Election Process Education**

## Approach and Logic
VoteJaano is designed to bridge the education gap in India's electoral process. It addresses the "How to Vote" and "Why Vote" questions through an interactive, modern, and accessible web application.

### Key Logic:
1.  **AI-Powered Education:** Uses Google Gemini 1.5 Flash to answer user queries in real-time about voting rights, registration, and booth procedures.
2.  **Gamified Simulation:** An interactive EVM & VVPAT simulator helps users understand the actual mechanics of voting, reducing anxiety and confusion.
3.  **Impact-Driven Messaging:** A dedicated section explains the logical importance of voting, addressing urban apathy and the "my vote doesn't matter" sentiment.
4.  **Accessibility First:** Built with a minimal, premium dark theme to engage younger voters while remaining simple enough for first-time or elderly users.

## How the Solution Works
1.  **Landing Page:** Users are greeted with a premium hero section and an invitation to learn.
2.  **Chunav Mitra AI:** A chat interface allows users to ask questions in natural language.
3.  **EVM Simulator:** Users can practice voting and see the VVPAT confirmation slip, simulating the 7-second verification window.
4.  **Firebase Integration:** Uses Anonymous Authentication to track sessions and potentially save user progress/booth details in Firestore.

## Technology Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Vanilla CSS (Glassmorphism design system)
- **Animation:** Framer Motion
- **AI:** Google Gemini 1.5 Flash
- **Auth & DB:** Firebase (Anonymous Auth + Firestore)
- **Testing:** Jest + React Testing Library

## Assumptions Made
- Users have access to a basic smartphone/browser.
- The ECI candidate and booth data would be integrated via official APIs (currently mocked for demonstration).
- Google Gemini API key and Firebase config would be provided via environment variables.

## Getting Started
1.  Clone the repository.
2.  Install dependencies: `npm install`.
3.  Set up `.env.local` with your Google Gemini and Firebase credentials.
4.  Run development server: `npm run dev`.
5.  Run tests: `npm test`.
