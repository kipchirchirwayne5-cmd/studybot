# StudyBot — Project TODO

## Database & Backend
- [x] Extend drizzle schema with chat_sessions and messages tables
- [x] Push schema to database with pnpm db:push
- [x] Create DB query helpers for sessions and messages
- [x] Build tRPC router: chat.createSession
- [x] Build tRPC router: chat.getSessions
- [x] Build tRPC router: chat.getMessages
- [x] Build tRPC router: chat.sendMessage (AI invoke with study system prompt)
- [x] Build tRPC router: chat.deleteSession
- [x] Build tRPC router: chat.renameSession
- [x] Build tRPC router: study.quickActions (explain, summarize, quiz, cite, outline, simplify)

## Frontend — Design & Layout
- [x] Update index.css with warm academic color palette (cream, forest green, terracotta)
- [x] Add Google Fonts (DM Serif Display + DM Sans + JetBrains Mono) to index.html
- [x] Build main ChatPage layout (sidebar + chat area)
- [x] Build Sidebar component (session history, new chat, subject categories)
- [x] Build ChatArea component (message list + input box)
- [x] Build MessageBubble component (user vs AI, markdown rendering)
- [x] Build TypingIndicator component (animated dots)
- [x] Build QuickActions toolbar (Explain, Summarize, Quiz Me, Cite, Outline, Simplify)
- [x] Build WelcomeScreen component (shown when no messages)
- [x] Build Header component with logo, user avatar, theme toggle
- [x] Build LandingPage with hero, features grid, subjects, CTA

## Frontend — Features
- [x] Implement new chat session creation flow
- [x] Implement message sending with loading state
- [x] Implement streaming-style message display with Streamdown
- [x] Implement session list with rename and delete
- [x] Implement quick action prompts (pre-fill input with study prompts)
- [x] Implement copy-to-clipboard for AI responses
- [x] Implement responsive mobile layout (collapsible sidebar)
- [x] Implement auth-gated access (login prompt for unauthenticated users)
- [x] Auto-title sessions based on first message

## Testing
- [x] Write vitest tests for chat router procedures (10 tests passing)

## Polish
- [x] Smooth animations for message appearance
- [x] Empty state illustrations
- [x] Error states and retry logic
- [x] Dark/light theme toggle
