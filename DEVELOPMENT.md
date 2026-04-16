# StudyBot Development Guide

This guide covers everything you need to know to develop, test, and deploy StudyBot.

## Table of Contents

- [Environment Setup](#environment-setup)
- [Project Architecture](#project-architecture)
- [Development Workflow](#development-workflow)
- [Code Organization](#code-organization)
- [Testing Strategy](#testing-strategy)
- [Debugging](#debugging)
- [Performance Profiling](#performance-profiling)
- [Common Tasks](#common-tasks)

---

## Environment Setup

### Prerequisites

- **Node.js** 22.13.0+ (check with `node --version`)
- **pnpm** 10.4.1+ (check with `pnpm --version`)
- **Git** (for version control)
- **VS Code** (recommended editor with TypeScript support)

### Initial Setup

```bash
# 1. Navigate to project
cd /home/ubuntu/study-ai-chatbot

# 2. Install dependencies
pnpm install

# 3. Set up database
pnpm db:push

# 4. Start dev server
pnpm dev

# 5. Open browser
# Navigate to http://localhost:3000
```

### VS Code Extensions (Recommended)

- **TypeScript Vue Plugin** — Better TypeScript support
- **Tailwind CSS IntelliSense** — CSS class autocomplete
- **Prettier** — Code formatter
- **ESLint** — Linting
- **Thunder Client** or **REST Client** — API testing

---

## Project Architecture

### Monorepo Structure

StudyBot is organized as a **monorepo** with shared code:

```
study-ai-chatbot/
├── client/              # React frontend (Vite)
├── server/              # Express backend (tRPC)
├── drizzle/             # Database schema & migrations
├── shared/              # Shared types & constants
└── package.json         # Root dependencies
```

### Key Technologies

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + Vite | UI rendering & bundling |
| **Styling** | TailwindCSS 4 | Utility-first CSS |
| **API** | tRPC 11 | Type-safe RPC |
| **Backend** | Express 4 | HTTP server |
| **Database** | MySQL + Drizzle | Data persistence |
| **Auth** | Manus OAuth | User authentication |
| **AI** | Manus Forge API | LLM service |

### Data Flow

```
User Action
    ↓
React Component
    ↓
tRPC Client Hook
    ↓
HTTP Request to /api/trpc
    ↓
Express Server
    ↓
tRPC Router
    ↓
Database Query / AI Service
    ↓
Response → React Component → UI Update
```

---

## Development Workflow

### Starting Development

```bash
# Terminal 1: Start dev server
pnpm dev

# Terminal 2: Run tests in watch mode (optional)
pnpm test --watch

# Terminal 3: Format code on save (optional)
pnpm format
```

### Making Changes

1. **Edit files** in `client/src/` or `server/`
2. **Save file** — Vite automatically hot-reloads
3. **Check browser** — Changes appear instantly
4. **Run tests** — `pnpm test` to verify

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/my-feature

# Create pull request on GitHub
# (if using GitHub)
```

---

## Code Organization

### Frontend Structure

```
client/src/
├── pages/               # Full-page components
│   ├── LandingPage.tsx
│   ├── ChatPage.tsx
│   ├── Home.tsx
│   └── NotFound.tsx
├── components/          # Reusable components
│   ├── ChatArea.tsx
│   ├── SessionList.tsx
│   ├── ui/              # shadcn/ui components
│   └── ...
├── contexts/            # React contexts
│   └── ThemeContext.tsx
├── _core/hooks/         # Custom hooks
│   └── useAuth.ts
├── lib/                 # Utilities
│   └── trpc.ts
├── const.ts             # Constants
├── App.tsx              # Route definitions
├── main.tsx             # Entry point
└── index.css            # Global styles
```

### Backend Structure

```
server/
├── routers.ts           # tRPC procedure definitions
├── db.ts                # Database query helpers
├── storage.ts           # S3 file storage
├── *.test.ts            # Test files
└── _core/
    ├── index.ts         # Express server
    ├── context.ts       # tRPC context
    ├── trpc.ts          # tRPC setup
    ├── llm.ts           # AI integration
    ├── oauth.ts         # OAuth handler
    ├── env.ts           # Environment variables
    ├── cookies.ts       # Session management
    └── ...
```

### Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| **Components** | PascalCase | `ChatArea.tsx` |
| **Functions** | camelCase | `getChatSessions()` |
| **Constants** | UPPER_SNAKE_CASE | `MAX_MESSAGE_LENGTH` |
| **Types** | PascalCase | `ChatMessage` |
| **Files** | kebab-case or PascalCase | `chat-area.tsx` or `ChatArea.tsx` |
| **Branches** | kebab-case | `feature/add-quiz-mode` |
| **Commits** | Conventional Commits | `feat: add quiz mode` |

---

## Testing Strategy

### Test Structure

```
server/
├── chat.test.ts         # Chat router tests (9 tests)
├── auth.logout.test.ts  # Auth tests (1 test)
└── ...
```

### Writing Tests

Use **Vitest** following this pattern:

```typescript
import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";

describe("feature.procedure", () => {
  it("does something specific", async () => {
    // Setup
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Act
    const result = await caller.feature.procedure({ input });

    // Assert
    expect(result).toEqual(expectedOutput);
  });

  it("handles error case", async () => {
    // Setup
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Act & Assert
    await expect(
      caller.feature.procedure({ invalidInput })
    ).rejects.toThrow("Error message");
  });
});
```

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

# Run with verbose output
pnpm test -- --reporter=verbose
```

### Test Coverage

Current coverage:
- **Chat Router:** 9 tests (createSession, getSessions, getMessages, sendMessage, renameSession, deleteSession, authorization)
- **Auth Router:** 1 test (logout)
- **Total:** 10 tests, 100% passing

### Mocking

Use `vi.mock()` to mock modules:

```typescript
vi.mock("./db", () => ({
  getChatSessions: vi.fn().mockResolvedValue([...]),
  createMessage: vi.fn().mockResolvedValue(...),
}));
```

---

## Debugging

### Browser DevTools

1. **Open DevTools** — F12 (or Cmd+Option+I on Mac)
2. **Console tab** — View errors and logs
3. **Network tab** — Inspect tRPC API calls
4. **Application tab** — View session cookies
5. **Sources tab** — Set breakpoints in code

### Server Logs

```bash
# View dev server output
pnpm dev

# Look for:
# - [OAuth] messages (authentication)
# - [Database] messages (DB errors)
# - [Error] messages (server errors)
```

### Debugging React Components

```typescript
// Add console logs
console.log("Component mounted", { sessionId, messages });

// Use React DevTools extension
// Inspect component props and state

// Add breakpoints in browser DevTools
// Sources tab → Set breakpoint → Reload page
```

### Debugging tRPC Calls

```typescript
// Add logging to mutation
const mutation = trpc.chat.sendMessage.useMutation({
  onMutate: (variables) => {
    console.log("Sending:", variables);
  },
  onSuccess: (data) => {
    console.log("Success:", data);
  },
  onError: (error) => {
    console.error("Error:", error);
  }
});
```

### Debugging Database Queries

```typescript
// Enable Drizzle logging
// In server/db.ts:
const db = drizzle(process.env.DATABASE_URL, {
  logger: true // Logs all SQL queries
});
```

---

## Performance Profiling

### Frontend Performance

1. **Open DevTools** → Performance tab
2. **Click Record** → Perform action → Click Stop
3. **Analyze** — Look for long tasks and bottlenecks

### Lighthouse Audit

1. **Open DevTools** → Lighthouse tab
2. **Click "Analyze page load"**
3. **Review** — Performance, Accessibility, Best Practices, SEO

### Bundle Size

```bash
# Analyze bundle size
pnpm build

# Check dist/ folder size
du -sh client/dist/
du -sh dist/

# Use tools like:
# - webpack-bundle-analyzer
# - source-map-explorer
```

### Database Query Performance

```typescript
// Enable query logging
const db = drizzle(process.env.DATABASE_URL, {
  logger: true
});

// Check query execution time in server logs
// Look for slow queries (>100ms)
```

---

## Common Tasks

### Adding a New Page

1. **Create component** in `client/src/pages/NewPage.tsx`
   ```typescript
   export default function NewPage() {
     return <div>New Page</div>;
   }
   ```

2. **Add route** in `client/src/App.tsx`
   ```typescript
   <Route path="/new-page" component={NewPage} />
   ```

3. **Add navigation** (if needed) in header/sidebar

### Adding a New API Endpoint

1. **Create DB helper** in `server/db.ts`
   ```typescript
   export async function getFeatureData(userId: number) {
     const db = await getDb();
     return db.select().from(featureTable).where(eq(featureTable.userId, userId));
   }
   ```

2. **Add tRPC procedure** in `server/routers.ts`
   ```typescript
   feature: router({
     getData: protectedProcedure.query(({ ctx }) =>
       getFeatureData(ctx.user.id)
     ),
   }),
   ```

3. **Use in component** in `client/src/pages/Feature.tsx`
   ```typescript
   const { data } = trpc.feature.getData.useQuery();
   ```

4. **Write tests** in `server/feature.test.ts`

### Updating the Database Schema

1. **Edit schema** in `drizzle/schema.ts`
   ```typescript
   export const newTable = mysqlTable("new_table", {
     id: int("id").autoincrement().primaryKey(),
     userId: int("user_id").notNull(),
     // ... columns
   });
   ```

2. **Push migration** 
   ```bash
   pnpm db:push
   ```

3. **Update DB helpers** in `server/db.ts`

4. **Update tRPC procedures** in `server/routers.ts`

5. **Update frontend** to use new data

### Styling a Component

1. **Use TailwindCSS classes** — Prefer utilities over custom CSS
   ```typescript
   <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground">
     Content
   </div>
   ```

2. **Use design tokens** from `index.css`
   ```typescript
   // Colors
   className="bg-primary text-primary-foreground"
   
   // Spacing
   className="gap-2 px-4 py-2"
   
   // Shadows
   className="shadow-md shadow-primary/20"
   ```

3. **Avoid custom CSS** — Use Tailwind utilities instead

### Deploying Changes

1. **Test locally**
   ```bash
   pnpm test
   pnpm build
   ```

2. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

3. **Create checkpoint** in Manus UI
   - Management Panel → Dashboard → Save Checkpoint

4. **Publish** (after checkpoint created)
   - Management Panel → Header → Publish button

---

## Troubleshooting Development

### Issue: Dev server won't start

```bash
# Solution 1: Clear cache
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm dev

# Solution 2: Check for port conflicts
lsof -i :3000
kill -9 <PID>

# Solution 3: Check environment
echo $DATABASE_URL
```

### Issue: TypeScript errors

```bash
# Solution 1: Rebuild
pnpm check

# Solution 2: Clear cache
rm -rf .next dist

# Solution 3: Restart editor
# Close and reopen VS Code
```

### Issue: Database connection fails

```bash
# Solution 1: Check connection string
echo $DATABASE_URL

# Solution 2: Test connection
mysql -u user -p -h host database_name

# Solution 3: Restart dev server
pnpm dev
```

### Issue: Tests failing

```bash
# Solution 1: Run with verbose output
pnpm test -- --reporter=verbose

# Solution 2: Run specific test
pnpm test server/chat.test.ts

# Solution 3: Clear cache
rm -rf node_modules/.vitest
pnpm test
```

### Issue: Hot reload not working

```bash
# Solution 1: Check Vite config
# vite.config.ts should have HMR configured

# Solution 2: Hard refresh browser
# Ctrl+Shift+R (or Cmd+Shift+R on Mac)

# Solution 3: Restart dev server
# Ctrl+C in terminal, then pnpm dev
```

---

## Best Practices

### Code Quality

- ✅ Use TypeScript — No `any` types
- ✅ Write tests — Aim for >80% coverage
- ✅ Format code — `pnpm format` before commit
- ✅ Use linting — ESLint catches common errors
- ✅ Document code — Add comments for complex logic

### Performance

- ✅ Lazy load components — Use React.lazy()
- ✅ Memoize expensive computations — useMemo()
- ✅ Optimize re-renders — useCallback(), React.memo()
- ✅ Minimize bundle size — Tree-shake unused code
- ✅ Cache API responses — tRPC caching built-in

### Security

- ✅ Validate inputs — Use Zod schemas
- ✅ Protect routes — Use protectedProcedure
- ✅ Sanitize output — Escape HTML in user content
- ✅ Use HTTPS — Always in production
- ✅ Rotate secrets — Regularly update API keys

### Accessibility

- ✅ Use semantic HTML — `<button>`, `<input>`, etc.
- ✅ Add ARIA labels — For screen readers
- ✅ Keyboard navigation — Tab through all elements
- ✅ Color contrast — Ensure readable text
- ✅ Test with screen readers — NVDA, JAWS, VoiceOver

---

## Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [TailwindCSS Documentation](https://tailwindcss.com)
- [tRPC Documentation](https://trpc.io)
- [Drizzle ORM Documentation](https://orm.drizzle.team)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Vitest Documentation](https://vitest.dev)

---

**Last Updated:** April 9, 2026
