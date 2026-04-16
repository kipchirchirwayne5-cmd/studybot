# StudyBot — AI Research Assistant for Students

StudyBot is an intelligent, full-stack web application designed to help students excel in their studies. Powered by advanced AI, it provides personalized assistance across six core study functions: explaining complex concepts, summarizing lengthy content, generating practice quizzes, formatting citations, creating study outlines, and simplifying difficult material.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Frontend Components](#frontend-components)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## Features

### Core Study Functions

StudyBot provides six intelligent study modes accessible via quick-action buttons:

1. **Concept Explainer** — Break down complex topics into clear, student-friendly explanations with real-world examples and analogies.
2. **Smart Summarizer** — Condense lengthy chapters, articles, and research papers into concise bullet-point summaries.
3. **Quiz Generator** — Create practice questions and flashcard-style quizzes to reinforce understanding and prepare for exams.
4. **Citation Assistant** — Format citations in APA, MLA, Chicago, and Harvard styles instantly.
5. **Study Outlines** — Generate structured study outlines and revision guides for any topic or subject.
6. **Deep Research** — Ask multi-layered research questions and receive thorough, academically-grounded answers.

### User Experience

- **Persistent Chat Sessions** — Save and organize multiple study conversations by subject or topic.
- **Session Management** — Rename, delete, or browse previous chats from an intuitive sidebar.
- **Auto-Titling** — Sessions are automatically titled based on the first message for easy identification.
- **Markdown Rendering** — AI responses support full Markdown formatting including code blocks, tables, and lists.
- **Dark/Light Theme** — Toggle between dark and light themes to suit your study environment.
- **Responsive Design** — Seamless experience on desktop, tablet, and mobile devices.
- **Authentication** — Secure login via Manus OAuth with persistent session management.

---

## Tech Stack

### Frontend
- **React 19** — Modern UI library with hooks and concurrent rendering
- **Vite 7** — Lightning-fast build tool and dev server
- **TailwindCSS 4** — Utility-first CSS framework with OKLCH color support
- **tRPC 11** — End-to-end type-safe API client
- **Framer Motion** — Smooth animations and transitions
- **Streamdown** — Markdown rendering with streaming support
- **Lucide React** — Beautiful, consistent icon library
- **Sonner** — Toast notifications library

### Backend
- **Express 4** — Lightweight Node.js web framework
- **tRPC 11** — Type-safe RPC framework
- **Drizzle ORM** — Lightweight, type-safe SQL query builder
- **MySQL 2** — Relational database driver
- **Jose** — JWT signing and verification

### AI & External Services
- **Manus Forge API** — Built-in LLM service for AI chat completions
- **Manus OAuth** — Secure authentication and user management

### Development & Testing
- **TypeScript 5.9** — Static type checking
- **Vitest 2** — Fast unit testing framework
- **Prettier** — Code formatter
- **tsx** — TypeScript execution for Node.js

---

## Project Structure

```
study-ai-chatbot/
├── client/                          # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx      # Public landing page with hero & features
│   │   │   ├── ChatPage.tsx         # Main chat interface with sidebar
│   │   │   ├── Home.tsx             # Redirect to LandingPage
│   │   │   └── NotFound.tsx         # 404 page
│   │   ├── components/
│   │   │   ├── ChatArea.tsx         # Message display + input area
│   │   │   ├── SessionList.tsx      # Sidebar session history
│   │   │   ├── DashboardLayout.tsx  # Layout wrapper (pre-built)
│   │   │   ├── AIChatBox.tsx        # Pre-built chat component
│   │   │   └── ui/                  # shadcn/ui components
│   │   ├── contexts/
│   │   │   └── ThemeContext.tsx     # Dark/light theme provider
│   │   ├── _core/hooks/
│   │   │   └── useAuth.ts           # Authentication hook
│   │   ├── lib/
│   │   │   └── trpc.ts              # tRPC client setup
│   │   ├── const.ts                 # Constants & login URL helper
│   │   ├── App.tsx                  # Route definitions
│   │   ├── main.tsx                 # React entry point
│   │   └── index.css                # Global styles & design tokens
│   ├── index.html                   # HTML template with Google Fonts
│   └── public/                      # Static assets (favicon, robots.txt)
├── server/
│   ├── routers.ts                   # tRPC procedure definitions
│   ├── db.ts                        # Database query helpers
│   ├── storage.ts                   # S3 file storage helpers
│   ├── chat.test.ts                 # Chat router tests (10 tests)
│   ├── auth.logout.test.ts          # Auth tests
│   └── _core/
│       ├── index.ts                 # Express server setup
│       ├── context.ts               # tRPC context builder
│       ├── trpc.ts                  # tRPC router & procedures
│       ├── llm.ts                   # LLM invocation helper
│       ├── oauth.ts                 # OAuth callback handler
│       ├── env.ts                   # Environment variables
│       ├── cookies.ts               # Session cookie management
│       └── notification.ts          # Owner notification helper
├── drizzle/
│   ├── schema.ts                    # Database table definitions
│   ├── relations.ts                 # Table relationships
│   └── migrations/                  # Auto-generated migrations
├── shared/
│   ├── const.ts                     # Shared constants
│   └── types.ts                     # Shared TypeScript types
├── package.json                     # Dependencies & scripts
├── vite.config.ts                   # Vite configuration
├── tsconfig.json                    # TypeScript configuration
├── vitest.config.ts                 # Vitest configuration
├── drizzle.config.ts                # Drizzle ORM configuration
├── todo.md                          # Feature checklist
└── README.md                        # This file
```

---

## Getting Started

### Prerequisites

- **Node.js** 22.13.0 or higher
- **pnpm** 10.4.1 or higher (package manager)
- **MySQL** database (provided by Manus platform)
- **Manus OAuth credentials** (auto-configured in Manus environment)

### Installation

1. **Clone or access the project**
   ```bash
   cd /home/ubuntu/study-ai-chatbot
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up the database**
   ```bash
   pnpm db:push
   ```
   This command generates migrations and applies them to your MySQL database.

4. **Start the development server**
   ```bash
   pnpm dev
   ```
   The app will be available at `http://localhost:3000`.

5. **Run tests**
   ```bash
   pnpm test
   ```
   All 10 vitest tests should pass.

### Environment Variables

The following environment variables are automatically injected by the Manus platform:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | MySQL connection string |
| `JWT_SECRET` | Session cookie signing secret |
| `VITE_APP_ID` | Manus OAuth application ID |
| `OAUTH_SERVER_URL` | Manus OAuth backend URL |
| `VITE_OAUTH_PORTAL_URL` | Manus OAuth login portal (frontend) |
| `OWNER_OPEN_ID` | Owner's Manus user ID |
| `OWNER_NAME` | Owner's display name |
| `BUILT_IN_FORGE_API_URL` | Manus built-in APIs base URL |
| `BUILT_IN_FORGE_API_KEY` | Bearer token for server-side API access |
| `VITE_FRONTEND_FORGE_API_KEY` | Bearer token for frontend API access |
| `VITE_FRONTEND_FORGE_API_URL` | Manus built-in APIs URL (frontend) |

**Note:** Do not edit `.env` files directly. All secrets are managed through the Manus platform.

---

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    StudyBot Application                      │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────┐         ┌──────────────────────┐  │
│  │   React Frontend     │         │   Express Backend    │  │
│  │  (React 19 + Vite)   │◄───────►│  (tRPC + Drizzle)    │  │
│  │                      │  tRPC   │                      │  │
│  │ • LandingPage        │  /api/  │ • Chat Router        │  │
│  │ • ChatPage           │  trpc   │ • Auth Router        │  │
│  │ • ChatArea           │         │ • OAuth Handler      │  │
│  │ • SessionList        │         │                      │  │
│  └──────────────────────┘         └──────────────────────┘  │
│           │                                │                 │
│           │                                │                 │
│           ▼                                ▼                 │
│  ┌──────────────────────┐         ┌──────────────────────┐  │
│  │  Manus OAuth         │         │   MySQL Database     │  │
│  │  (Authentication)    │         │  (Sessions, Messages)│  │
│  └──────────────────────┘         └──────────────────────┘  │
│                                                               │
│  ┌──────────────────────────────────────────────────────────┐│
│  │         Manus Forge API (LLM Service)                    ││
│  │  • Chat completions with study-specific prompts          ││
│  │  • Streaming responses                                   ││
│  └──────────────────────────────────────────────────────────┘│
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **User initiates a chat** — Clicks "New Chat" or selects a session
2. **Frontend sends message** — tRPC client sends message + optional quick action
3. **Backend processes** — Express server receives tRPC call, validates user, stores message
4. **AI generates response** — Backend calls Manus Forge API with study-specific system prompt
5. **Response stored & streamed** — AI response saved to database, sent back to frontend
6. **Frontend renders** — React component displays message with Markdown formatting

### Authentication Flow

1. User clicks "Get Started" or "Open Chat"
2. Frontend redirects to Manus OAuth portal via `getLoginUrl()`
3. User authenticates with Manus credentials
4. OAuth callback redirected to `/api/oauth/callback`
5. Backend verifies token, creates/updates user in database
6. Session cookie set in response
7. Frontend redirected to `/chat` with authenticated session

---

## API Reference

### tRPC Procedures

All procedures are type-safe and accessible via the `trpc` client in React components.

#### `chat.createSession`

Create a new chat session.

**Input:**
```typescript
{ subject?: string }
```

**Output:**
```typescript
{ id: number; userId: number; title: string; subject: null; createdAt: Date; updatedAt: Date }
```

**Example:**
```typescript
const session = await trpc.chat.createSession.useMutation();
session.mutate({ subject: "Mathematics" });
```

---

#### `chat.getSessions`

Retrieve all chat sessions for the current user.

**Input:** None

**Output:**
```typescript
Array<{ id: number; userId: number; title: string; subject: null; createdAt: Date; updatedAt: Date }>
```

**Example:**
```typescript
const { data: sessions } = trpc.chat.getSessions.useQuery();
```

---

#### `chat.getMessages`

Retrieve all messages in a specific chat session.

**Input:**
```typescript
{ sessionId: number }
```

**Output:**
```typescript
Array<{ id: number; sessionId: number; role: "user" | "assistant"; content: string; createdAt: Date }>
```

**Example:**
```typescript
const { data: messages } = trpc.chat.getMessages.useQuery({ sessionId: 1 });
```

---

#### `chat.sendMessage`

Send a message and receive an AI response.

**Input:**
```typescript
{
  sessionId: number;
  content: string;
  quickAction?: "explain" | "summarize" | "quiz" | "cite" | "outline" | "simplify";
}
```

**Output:**
```typescript
{
  userMessage: { id: number; sessionId: number; role: "user"; content: string; createdAt: Date };
  aiMessage: { id: number; sessionId: number; role: "assistant"; content: string; createdAt: Date };
}
```

**Quick Action Prefixes:**
- `explain` — "Please explain this concept in simple terms with examples: "
- `summarize` — "Please summarize the following in bullet points, highlighting the key ideas: "
- `quiz` — "Create 5 multiple-choice practice questions based on the following topic, then provide the answers: "
- `cite` — "Help me format a citation for the following source. Please provide APA, MLA, and Chicago formats: "
- `outline` — "Create a detailed study outline for the following topic: "
- `simplify` — "Explain this as if I am a complete beginner, using simple analogies: "

**Example:**
```typescript
const sendMsg = trpc.chat.sendMessage.useMutation();
sendMsg.mutate({
  sessionId: 1,
  content: "Photosynthesis",
  quickAction: "explain"
});
```

---

#### `chat.renameSession`

Rename an existing chat session.

**Input:**
```typescript
{ sessionId: number; title: string }
```

**Output:**
```typescript
{ success: boolean }
```

**Example:**
```typescript
const rename = trpc.chat.renameSession.useMutation();
rename.mutate({ sessionId: 1, title: "Biology Notes" });
```

---

#### `chat.deleteSession`

Delete a chat session and all its messages.

**Input:**
```typescript
{ sessionId: number }
```

**Output:**
```typescript
{ success: boolean }
```

**Example:**
```typescript
const deleteSession = trpc.chat.deleteSession.useMutation();
deleteSession.mutate({ sessionId: 1 });
```

---

#### `auth.me`

Get the current authenticated user's information.

**Input:** None

**Output:**
```typescript
{
  id: number;
  openId: string;
  email: string;
  name: string;
  loginMethod: string;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
} | null
```

**Example:**
```typescript
const { user } = useAuth(); // Hook that calls auth.me internally
```

---

#### `auth.logout`

Log out the current user and clear the session cookie.

**Input:** None

**Output:**
```typescript
{ success: boolean }
```

**Example:**
```typescript
const logout = trpc.auth.logout.useMutation();
logout.mutate({});
```

---

## Database Schema

### `users` Table

Stores user account information and authentication details.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique user identifier |
| `openId` | VARCHAR(64) | UNIQUE, NOT NULL | Manus OAuth user ID |
| `name` | TEXT | | User's display name |
| `email` | VARCHAR(320) | | User's email address |
| `loginMethod` | VARCHAR(64) | | Authentication method (e.g., "manus") |
| `role` | ENUM('user', 'admin') | DEFAULT 'user' | User role for access control |
| `createdAt` | TIMESTAMP | DEFAULT NOW() | Account creation timestamp |
| `updatedAt` | TIMESTAMP | DEFAULT NOW(), ON UPDATE NOW() | Last update timestamp |
| `lastSignedIn` | TIMESTAMP | DEFAULT NOW() | Last login timestamp |

---

### `chat_sessions` Table

Stores chat session metadata for organizing conversations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique session identifier |
| `userId` | INT | FOREIGN KEY (users.id), NOT NULL | Owner of the session |
| `title` | VARCHAR(255) | NOT NULL | Session title (auto-generated from first message) |
| `subject` | VARCHAR(100) | | Academic subject or topic (optional) |
| `createdAt` | TIMESTAMP | DEFAULT NOW() | Session creation timestamp |
| `updatedAt` | TIMESTAMP | DEFAULT NOW(), ON UPDATE NOW() | Last update timestamp |

---

### `chat_messages` Table

Stores individual messages within chat sessions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique message identifier |
| `sessionId` | INT | FOREIGN KEY (chat_sessions.id), NOT NULL | Parent session |
| `role` | ENUM('user', 'assistant') | NOT NULL | Message sender (user or AI) |
| `content` | LONGTEXT | NOT NULL | Message content (supports Markdown) |
| `createdAt` | TIMESTAMP | DEFAULT NOW() | Message creation timestamp |

---

## Frontend Components

### Page Components

#### `LandingPage.tsx`

Public landing page showcasing StudyBot features. Displays hero section, feature cards, supported subjects, and CTA buttons.

**Key Props:** None (uses `useAuth()` hook internally)

**Key Features:**
- Responsive hero with animated gradient text
- 6-feature grid with icons and descriptions
- Subject tag cloud (12 academic disciplines)
- CTA banner with gradient background
- Navigation bar with login/open chat buttons

---

#### `ChatPage.tsx`

Main authenticated chat interface with sidebar and chat area.

**Key Props:** None (uses URL params for `sessionId`)

**Key Features:**
- Collapsible sidebar (responsive on mobile)
- Session list with rename/delete context menu
- Main chat area with message history
- Mobile-optimized layout with hamburger menu
- Welcome screen when no session is selected

---

### Component Components

#### `ChatArea.tsx`

Displays messages, handles input, and manages quick actions.

**Props:**
```typescript
interface ChatAreaProps {
  sessionId: number;
  onNewChat: () => void;
}
```

**Key Features:**
- Message list with user/AI bubbles
- Markdown rendering via Streamdown
- Quick action toolbar (6 study modes)
- Auto-scrolling to latest message
- Copy-to-clipboard for AI responses
- Typing indicator animation
- Responsive textarea with Shift+Enter support

---

#### `SessionList.tsx`

Displays user's chat history in the sidebar.

**Props:**
```typescript
interface SessionListProps {
  activeSessionId: number | null;
  onSelectSession: (id: number) => void;
  onSessionDeleted: (id: number) => void;
}
```

**Key Features:**
- Scrollable list of sessions
- Active session highlighting
- Rename/delete context menu
- Animated entry/exit transitions
- Empty state message

---

### Utility Hooks

#### `useAuth()`

Custom hook for authentication state management.

**Returns:**
```typescript
{
  user: User | null;
  loading: boolean;
  error: Error | null;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
}
```

**Example:**
```typescript
const { user, isAuthenticated, logout } = useAuth();
if (!isAuthenticated) redirect to login;
```

---

#### `useTheme()`

Custom hook for dark/light theme management.

**Returns:**
```typescript
{
  theme: "light" | "dark";
  toggleTheme: () => void;
}
```

**Example:**
```typescript
const { theme, toggleTheme } = useTheme();
```

---

## Development Workflow

### Adding a New Feature

1. **Update the database schema** (if needed)
   ```bash
   # Edit drizzle/schema.ts
   pnpm db:push
   ```

2. **Add query helpers** in `server/db.ts`
   ```typescript
   export async function getFeatureData(userId: number) {
     const db = await getDb();
     return db.select().from(featureTable).where(eq(featureTable.userId, userId));
   }
   ```

3. **Create tRPC procedure** in `server/routers.ts`
   ```typescript
   feature: router({
     getData: protectedProcedure.query(({ ctx }) =>
       getFeatureData(ctx.user.id)
     ),
   }),
   ```

4. **Build frontend component** in `client/src/pages/FeatureName.tsx`
   ```typescript
   export default function FeaturePage() {
     const { data } = trpc.feature.getData.useQuery();
     return <div>{/* render data */}</div>;
   }
   ```

5. **Add route** in `client/src/App.tsx`
   ```typescript
   <Route path="/feature" component={FeaturePage} />
   ```

6. **Write tests** in `server/feature.test.ts`
   ```typescript
   describe("feature.getData", () => {
     it("returns user's feature data", async () => {
       // test implementation
     });
   });
   ```

7. **Run tests**
   ```bash
   pnpm test
   ```

---

### Code Style

- **TypeScript** — Strict mode enabled; all types must be explicit
- **Formatting** — Prettier auto-formats on save; run `pnpm format` to manually format
- **Component naming** — PascalCase for components, camelCase for functions/hooks
- **File organization** — Group related files in directories (e.g., `components/ui/`)
- **Imports** — Use absolute imports via `@/` alias for cleaner paths

---

## Testing

### Running Tests

```bash
# Run all tests once
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run specific test file
pnpm test server/chat.test.ts

# Run with coverage
pnpm test --coverage
```

### Writing Tests

Tests use **Vitest** and follow this pattern:

```typescript
import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";

describe("feature.procedure", () => {
  it("does something specific", async () => {
    const ctx = createAuthContext(); // Helper function
    const caller = appRouter.createCaller(ctx);
    const result = await caller.feature.procedure({ input });
    expect(result).toEqual(expectedOutput);
  });
});
```

### Test Coverage

Current test suite includes:

- **Chat Router** (9 tests)
  - `chat.getSessions` — Returns user's sessions
  - `chat.createSession` — Creates new session with optional subject
  - `chat.getMessages` — Retrieves session messages
  - `chat.sendMessage` — Sends message and gets AI response
  - `chat.renameSession` — Renames session
  - `chat.deleteSession` — Deletes session
  - Authorization checks for non-owned sessions

- **Auth Router** (1 test)
  - `auth.logout` — Clears session cookie

**All tests pass:** ✅ 10/10

---

## Deployment

### Pre-Deployment Checklist

- [ ] All tests pass: `pnpm test`
- [ ] TypeScript compiles without errors: `pnpm check`
- [ ] Code is formatted: `pnpm format`
- [ ] Environment variables are configured in Manus platform
- [ ] Database migrations are applied: `pnpm db:push`
- [ ] Feature checkpoint is created

### Build for Production

```bash
# Build frontend and backend
pnpm build

# Output:
# - client/dist/     (React app)
# - dist/index.js    (Express server)
```

### Deployment via Manus Platform

1. **Create a checkpoint** in the Manus UI (Management Panel → Dashboard)
2. **Click "Publish"** button (only available after checkpoint creation)
3. **Configure custom domain** (optional) in Settings → Domains
4. **Monitor analytics** in Dashboard → Analytics

### Environment Configuration

All environment variables are managed through the Manus platform. No manual `.env` file editing is required.

---

## Troubleshooting

### Common Issues

#### **Dev server won't start**

```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm dev
```

#### **Database connection error**

```
Error: ECONNREFUSED - Cannot connect to MySQL
```

**Solution:** Ensure `DATABASE_URL` is correctly set in Manus platform settings. Restart dev server after updating.

#### **OAuth login redirects to wrong URL**

**Solution:** The `getLoginUrl()` function uses `window.location.origin` to determine the redirect URI. Ensure your domain is correctly configured in Manus OAuth settings.

#### **Messages not appearing**

1. Check browser console for errors (F12 → Console tab)
2. Check server logs: `pnpm dev` output
3. Verify database connection: `pnpm db:push`
4. Clear browser cache: Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)

#### **Tests failing**

```bash
# Run tests with verbose output
pnpm test -- --reporter=verbose

# Run specific test file
pnpm test server/chat.test.ts
```

#### **Styling issues (invisible text)**

**Problem:** Text is invisible due to theme/color mismatch.

**Solution:** Ensure `ThemeProvider` in `App.tsx` matches the theme CSS variables in `index.css`. Check that `defaultTheme="light"` corresponds to `.light {}` rules.

#### **Slow AI responses**

The Manus Forge API may take 5-20 seconds to generate responses. Ensure loading states are visible to users during this time. Check network tab (F12 → Network) to see actual response times.

---

## Performance Optimization

### Frontend

- **Code splitting** — Vite automatically code-splits by route
- **Image optimization** — Use CDN URLs via `manus-upload-file --webdev`
- **Lazy loading** — Components are lazy-loaded via React Router
- **Caching** — tRPC queries are cached; use `invalidate()` to refresh

### Backend

- **Query optimization** — Use database indexes on frequently queried columns
- **Connection pooling** — MySQL connection pool is configured in Drizzle ORM
- **Response caching** — Consider caching AI responses for identical queries

---

## Security Considerations

1. **Authentication** — All protected procedures require valid session cookie
2. **Authorization** — Users can only access their own sessions and messages
3. **Input validation** — All tRPC inputs are validated via Zod schemas
4. **HTTPS only** — All cookies are secure and HttpOnly
5. **CORS** — tRPC endpoints are same-origin only
6. **Rate limiting** — Consider implementing rate limiting on AI endpoints

---

## Contributing

### Code Review Checklist

- [ ] TypeScript types are explicit (no `any`)
- [ ] All new features have corresponding tests
- [ ] Tests pass: `pnpm test`
- [ ] Code is formatted: `pnpm format`
- [ ] No console errors or warnings
- [ ] Responsive design tested on mobile
- [ ] Dark/light theme tested
- [ ] Accessibility checked (keyboard navigation, screen readers)

---

## License

This project is built on the Manus platform and follows Manus terms of service.

---

## Support & Feedback

For issues, feature requests, or feedback:

1. **Check the troubleshooting section** above
2. **Review existing issues** in the project
3. **Submit feedback** via https://help.manus.im

---

## Changelog

### Version 1.0.0 (Initial Release)

**Features:**
- ✅ Full-stack AI chat application
- ✅ 6 study-specific quick actions
- ✅ Session management with rename/delete
- ✅ Dark/light theme switching
- ✅ Responsive mobile design
- ✅ Manus OAuth authentication
- ✅ MySQL database with Drizzle ORM
- ✅ tRPC end-to-end type safety
- ✅ Comprehensive test suite (10 tests)

**Known Limitations:**
- Subject tagging UI not yet implemented (backend support exists)
- PDF export not yet implemented
- Flashcard mode not yet implemented

---

**Last Updated:** April 9, 2026  
**Maintained By:** StudyBot Development Team
