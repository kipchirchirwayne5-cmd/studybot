# StudyBot API Documentation

Complete reference for all tRPC endpoints and their usage.

## Table of Contents

- [Authentication](#authentication)
- [Chat Endpoints](#chat-endpoints)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Examples](#examples)

---

## Authentication

All endpoints except `auth.me` (when unauthenticated) require a valid session cookie set during OAuth login.

### Session Cookie

- **Name:** `manus-session`
- **Secure:** ✅ HTTPS only
- **HttpOnly:** ✅ Not accessible from JavaScript
- **SameSite:** ✅ None (for cross-site requests)
- **Expiration:** 1 year

### Authentication Flow

1. User clicks login button
2. Frontend calls `getLoginUrl()` which redirects to Manus OAuth portal
3. User authenticates with Manus credentials
4. OAuth callback at `/api/oauth/callback` creates session cookie
5. All subsequent requests include session cookie automatically

---

## Chat Endpoints

### `chat.createSession`

Create a new chat session for the authenticated user.

**Type:** `Mutation`

**Access:** Protected (requires authentication)

**Input Schema:**
```typescript
{
  subject?: string; // Optional: academic subject or topic
}
```

**Output Schema:**
```typescript
{
  id: number;
  userId: number;
  title: string; // Defaults to "New Chat"
  subject: null; // Currently not used in frontend
  createdAt: Date;
  updatedAt: Date;
}
```

**Status Codes:**
- `200 OK` — Session created successfully
- `401 UNAUTHORIZED` — User not authenticated
- `400 BAD_REQUEST` — Invalid input

**Example Request (React):**
```typescript
const createSession = trpc.chat.createSession.useMutation();

await createSession.mutateAsync({
  subject: "Mathematics"
});
```

**Example Response:**
```json
{
  "id": 42,
  "userId": 1,
  "title": "New Chat",
  "subject": null,
  "createdAt": "2026-04-09T10:30:00Z",
  "updatedAt": "2026-04-09T10:30:00Z"
}
```

---

### `chat.getSessions`

Retrieve all chat sessions for the authenticated user.

**Type:** `Query`

**Access:** Protected (requires authentication)

**Input:** None

**Output Schema:**
```typescript
Array<{
  id: number;
  userId: number;
  title: string;
  subject: null;
  createdAt: Date;
  updatedAt: Date;
}>
```

**Status Codes:**
- `200 OK` — Sessions retrieved successfully
- `401 UNAUTHORIZED` — User not authenticated

**Example Request (React):**
```typescript
const { data: sessions, isLoading } = trpc.chat.getSessions.useQuery();

sessions?.forEach(session => {
  console.log(`${session.id}: ${session.title}`);
});
```

**Example Response:**
```json
[
  {
    "id": 1,
    "userId": 1,
    "title": "Biology: Photosynthesis",
    "subject": null,
    "createdAt": "2026-04-08T14:22:00Z",
    "updatedAt": "2026-04-08T14:22:00Z"
  },
  {
    "id": 2,
    "userId": 1,
    "title": "History: French Revolution",
    "subject": null,
    "createdAt": "2026-04-09T09:15:00Z",
    "updatedAt": "2026-04-09T09:15:00Z"
  }
]
```

---

### `chat.getMessages`

Retrieve all messages in a specific chat session.

**Type:** `Query`

**Access:** Protected (requires authentication + ownership of session)

**Input Schema:**
```typescript
{
  sessionId: number; // Required: ID of the session
}
```

**Output Schema:**
```typescript
Array<{
  id: number;
  sessionId: number;
  role: "user" | "assistant";
  content: string; // Markdown-formatted
  createdAt: Date;
}>
```

**Status Codes:**
- `200 OK` — Messages retrieved successfully
- `401 UNAUTHORIZED` — User not authenticated
- `404 NOT_FOUND` — Session not found or not owned by user
- `400 BAD_REQUEST` — Invalid session ID

**Example Request (React):**
```typescript
const { data: messages } = trpc.chat.getMessages.useQuery(
  { sessionId: 1 },
  { enabled: sessionId !== null } // Disable query if no session selected
);

messages?.forEach(msg => {
  console.log(`[${msg.role}] ${msg.content}`);
});
```

**Example Response:**
```json
[
  {
    "id": 1,
    "sessionId": 1,
    "role": "user",
    "content": "Please explain photosynthesis in simple terms with examples:",
    "createdAt": "2026-04-08T14:22:30Z"
  },
  {
    "id": 2,
    "sessionId": 1,
    "role": "assistant",
    "content": "# Photosynthesis Explained\n\n**Photosynthesis** is the process by which plants convert sunlight into chemical energy...",
    "createdAt": "2026-04-08T14:23:15Z"
  }
]
```

---

### `chat.sendMessage`

Send a message to a chat session and receive an AI response.

**Type:** `Mutation`

**Access:** Protected (requires authentication + ownership of session)

**Input Schema:**
```typescript
{
  sessionId: number;
  content: string; // User's message
  quickAction?: "explain" | "summarize" | "quiz" | "cite" | "outline" | "simplify";
}
```

**Output Schema:**
```typescript
{
  userMessage: {
    id: number;
    sessionId: number;
    role: "user";
    content: string;
    createdAt: Date;
  };
  aiMessage: {
    id: number;
    sessionId: number;
    role: "assistant";
    content: string;
    createdAt: Date;
  };
}
```

**Status Codes:**
- `200 OK` — Message sent and response received
- `401 UNAUTHORIZED` — User not authenticated
- `404 NOT_FOUND` — Session not found or not owned by user
- `400 BAD_REQUEST` — Invalid input
- `500 INTERNAL_SERVER_ERROR` — AI service error

**Quick Action Prefixes:**

| Action | Prefix |
|--------|--------|
| `explain` | "Please explain this concept in simple terms with examples: " |
| `summarize` | "Please summarize the following in bullet points, highlighting the key ideas: " |
| `quiz` | "Create 5 multiple-choice practice questions based on the following topic, then provide the answers: " |
| `cite` | "Help me format a citation for the following source. Please provide APA, MLA, and Chicago formats: " |
| `outline` | "Create a detailed study outline for the following topic: " |
| `simplify` | "Explain this as if I am a complete beginner, using simple analogies: " |

**Example Request (React):**
```typescript
const sendMessage = trpc.chat.sendMessage.useMutation({
  onMutate: (variables) => {
    // Optimistic update: show user message immediately
    console.log("Sending:", variables.content);
  },
  onSuccess: (data) => {
    // Invalidate messages query to refresh
    utils.chat.getMessages.invalidate({ sessionId: variables.sessionId });
  },
  onError: (error) => {
    toast.error("Failed to send message");
  }
});

await sendMessage.mutateAsync({
  sessionId: 1,
  content: "Photosynthesis",
  quickAction: "explain"
});
```

**Example Response:**
```json
{
  "userMessage": {
    "id": 3,
    "sessionId": 1,
    "role": "user",
    "content": "Please explain this concept in simple terms with examples: Photosynthesis",
    "createdAt": "2026-04-09T10:45:00Z"
  },
  "aiMessage": {
    "id": 4,
    "sessionId": 1,
    "role": "assistant",
    "content": "# Photosynthesis: A Simple Explanation\n\nImagine plants are like tiny solar panels...",
    "createdAt": "2026-04-09T10:45:08Z"
  }
}
```

---

### `chat.renameSession`

Rename an existing chat session.

**Type:** `Mutation`

**Access:** Protected (requires authentication + ownership of session)

**Input Schema:**
```typescript
{
  sessionId: number;
  title: string; // New title (1-255 characters)
}
```

**Output Schema:**
```typescript
{
  success: boolean;
}
```

**Status Codes:**
- `200 OK` — Session renamed successfully
- `401 UNAUTHORIZED` — User not authenticated
- `404 NOT_FOUND` — Session not found or not owned by user
- `400 BAD_REQUEST` — Invalid input (empty title, etc.)

**Example Request (React):**
```typescript
const renameSession = trpc.chat.renameSession.useMutation({
  onSuccess: () => {
    utils.chat.getSessions.invalidate();
    toast.success("Session renamed");
  }
});

await renameSession.mutateAsync({
  sessionId: 1,
  title: "Biology: Photosynthesis & Cellular Respiration"
});
```

**Example Response:**
```json
{
  "success": true
}
```

---

### `chat.deleteSession`

Delete a chat session and all its messages.

**Type:** `Mutation`

**Access:** Protected (requires authentication + ownership of session)

**Input Schema:**
```typescript
{
  sessionId: number;
}
```

**Output Schema:**
```typescript
{
  success: boolean;
}
```

**Status Codes:**
- `200 OK` — Session deleted successfully
- `401 UNAUTHORIZED` — User not authenticated
- `404 NOT_FOUND` — Session not found or not owned by user
- `400 BAD_REQUEST` — Invalid session ID

**Example Request (React):**
```typescript
const deleteSession = trpc.chat.deleteSession.useMutation({
  onSuccess: (_, variables) => {
    utils.chat.getSessions.invalidate();
    if (activeSessionId === variables.sessionId) {
      navigate("/chat"); // Redirect if deleted session was active
    }
    toast.success("Chat deleted");
  }
});

await deleteSession.mutateAsync({ sessionId: 1 });
```

**Example Response:**
```json
{
  "success": true
}
```

---

## Auth Endpoints

### `auth.me`

Get the current authenticated user's information.

**Type:** `Query`

**Access:** Public (works for both authenticated and unauthenticated users)

**Input:** None

**Output Schema:**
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
} | null // null if not authenticated
```

**Status Codes:**
- `200 OK` — User info retrieved (or null if not authenticated)

**Example Request (React):**
```typescript
const { user, isLoading } = useAuth(); // Uses auth.me internally

if (isLoading) return <Spinner />;
if (!user) return <LoginButton />;

return <p>Welcome, {user.name}!</p>;
```

**Example Response (Authenticated):**
```json
{
  "id": 1,
  "openId": "user-abc123",
  "email": "student@example.com",
  "name": "Alice Johnson",
  "loginMethod": "manus",
  "role": "user",
  "createdAt": "2026-04-01T08:00:00Z",
  "updatedAt": "2026-04-09T10:30:00Z",
  "lastSignedIn": "2026-04-09T10:30:00Z"
}
```

**Example Response (Unauthenticated):**
```json
null
```

---

### `auth.logout`

Log out the current user and clear the session cookie.

**Type:** `Mutation`

**Access:** Public (works for both authenticated and unauthenticated users)

**Input:** None

**Output Schema:**
```typescript
{
  success: boolean;
}
```

**Status Codes:**
- `200 OK` — Logout successful (cookie cleared)

**Example Request (React):**
```typescript
const logout = trpc.auth.logout.useMutation({
  onSuccess: () => {
    navigate("/");
    toast.success("Logged out");
  }
});

await logout.mutateAsync({});
```

**Example Response:**
```json
{
  "success": true
}
```

---

## Error Handling

### Error Response Format

All errors follow this format:

```json
{
  "error": {
    "message": "Human-readable error message",
    "code": "ERROR_CODE",
    "data": {
      "code": "ERROR_CODE",
      "httpStatus": 400
    }
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | User not authenticated |
| `FORBIDDEN` | 403 | User lacks permission (e.g., accessing another user's session) |
| `NOT_FOUND` | 404 | Resource not found |
| `BAD_REQUEST` | 400 | Invalid input parameters |
| `INTERNAL_SERVER_ERROR` | 500 | Server error (AI service down, database error, etc.) |
| `PARSE_ERROR` | 400 | Invalid JSON in request |

### Handling Errors in React

```typescript
const mutation = trpc.chat.sendMessage.useMutation({
  onError: (error) => {
    if (error.data?.code === "UNAUTHORIZED") {
      // Redirect to login
      window.location.href = getLoginUrl();
    } else if (error.data?.code === "NOT_FOUND") {
      toast.error("Session not found");
    } else {
      toast.error(error.message);
    }
  }
});
```

---

## Rate Limiting

Currently, no explicit rate limiting is enforced. However, the following best practices are recommended:

1. **Debounce message input** — Prevent users from sending multiple messages rapidly
2. **Disable send button during request** — Show loading state to prevent double-sends
3. **Implement client-side throttling** — Limit API calls to 1 per second

### Example: Debounced Send

```typescript
const [input, setInput] = useState("");
const [isDebouncing, setIsDebouncing] = useState(false);

const handleSend = useCallback(
  debounce(() => {
    sendMessage.mutate({ sessionId, content: input });
    setInput("");
  }, 500),
  [input, sessionId]
);
```

---

## Examples

### Complete Chat Flow

```typescript
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

export function ChatExample() {
  const { user } = useAuth();
  const utils = trpc.useUtils();

  // Create session
  const createSession = trpc.chat.createSession.useMutation({
    onSuccess: (session) => {
      console.log("Session created:", session.id);
      setActiveSessionId(session.id);
    }
  });

  // Get sessions
  const { data: sessions } = trpc.chat.getSessions.useQuery();

  // Get messages
  const { data: messages } = trpc.chat.getMessages.useQuery(
    { sessionId: activeSessionId! },
    { enabled: activeSessionId !== null }
  );

  // Send message
  const sendMessage = trpc.chat.sendMessage.useMutation({
    onSuccess: (data) => {
      // Refresh messages
      utils.chat.getMessages.invalidate({ sessionId: activeSessionId! });
    }
  });

  return (
    <div>
      <button onClick={() => createSession.mutate({})}>
        New Chat
      </button>

      <ul>
        {sessions?.map(session => (
          <li key={session.id}>{session.title}</li>
        ))}
      </ul>

      <div>
        {messages?.map(msg => (
          <p key={msg.id}>[{msg.role}] {msg.content}</p>
        ))}
      </div>

      <textarea
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask anything..."
      />
      <button
        onClick={() => sendMessage.mutate({
          sessionId: activeSessionId!,
          content: input,
          quickAction: "explain"
        })}
      >
        Send
      </button>
    </div>
  );
}
```

### Using Quick Actions

```typescript
// Explain a concept
await sendMessage.mutateAsync({
  sessionId: 1,
  content: "Quantum entanglement",
  quickAction: "explain"
});

// Summarize an article
await sendMessage.mutateAsync({
  sessionId: 1,
  content: "The entire Wikipedia article on photosynthesis...",
  quickAction: "summarize"
});

// Generate quiz questions
await sendMessage.mutateAsync({
  sessionId: 1,
  content: "Calculus derivatives",
  quickAction: "quiz"
});

// Format a citation
await sendMessage.mutateAsync({
  sessionId: 1,
  content: "Smith, J. (2020). The Future of AI. Academic Press.",
  quickAction: "cite"
});

// Create a study outline
await sendMessage.mutateAsync({
  sessionId: 1,
  content: "The American Civil War",
  quickAction: "outline"
});

// Simplify complex material
await sendMessage.mutateAsync({
  sessionId: 1,
  content: "Heisenberg's uncertainty principle states that...",
  quickAction: "simplify"
});
```

---

## Pagination & Filtering

Currently, the API does not support pagination or filtering. All sessions and messages are returned in full. For large datasets, consider implementing:

1. **Limit/offset pagination** — Return 20 messages per page
2. **Cursor-based pagination** — More efficient for real-time data
3. **Search/filter** — Filter sessions by subject or date range

---

## Versioning

The API follows semantic versioning. Current version: **1.0.0**

Breaking changes will increment the major version (e.g., 2.0.0).

---

**Last Updated:** April 9, 2026
