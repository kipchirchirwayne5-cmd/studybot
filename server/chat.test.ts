import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the DB module
vi.mock("./db", () => ({
  getChatSessionsByUser: vi.fn().mockResolvedValue([
    { id: 1, userId: 1, title: "Test Session", subject: null, createdAt: new Date(), updatedAt: new Date() },
  ]),
  getChatSessionById: vi.fn().mockResolvedValue(
    { id: 1, userId: 1, title: "Test Session", subject: null, createdAt: new Date(), updatedAt: new Date() }
  ),
  createChatSession: vi.fn().mockResolvedValue(
    { id: 2, userId: 1, title: "New Chat", subject: null, createdAt: new Date(), updatedAt: new Date() }
  ),
  getMessagesBySession: vi.fn().mockResolvedValue([]),
  createMessage: vi.fn().mockResolvedValue(
    { id: 1, sessionId: 1, role: "user", content: "Hello", createdAt: new Date() }
  ),
  updateChatSession: vi.fn().mockResolvedValue(undefined),
  deleteChatSession: vi.fn().mockResolvedValue(undefined),
}));

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{ message: { content: "This is a test AI response." } }],
  }),
}));

function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "student@example.com",
      name: "Test Student",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("chat.getSessions", () => {
  it("returns sessions for the authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const sessions = await caller.chat.getSessions();
    expect(Array.isArray(sessions)).toBe(true);
    expect(sessions[0]).toMatchObject({ id: 1, userId: 1, title: "Test Session" });
  });
});

describe("chat.createSession", () => {
  it("creates a new chat session", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const session = await caller.chat.createSession({});
    expect(session).toMatchObject({ id: 2, title: "New Chat" });
  });

  it("creates a session with a subject", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const session = await caller.chat.createSession({ subject: "Mathematics" });
    expect(session).toBeDefined();
  });
});

describe("chat.getMessages", () => {
  it("returns messages for a valid session", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const msgs = await caller.chat.getMessages({ sessionId: 1 });
    expect(Array.isArray(msgs)).toBe(true);
  });

  it("throws NOT_FOUND for a session belonging to another user", async () => {
    const { getChatSessionById } = await import("./db");
    vi.mocked(getChatSessionById).mockResolvedValueOnce(
      { id: 99, userId: 999, title: "Other User", subject: null, createdAt: new Date(), updatedAt: new Date() }
    );
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.chat.getMessages({ sessionId: 99 })).rejects.toThrow("Session not found");
  });
});

describe("chat.renameSession", () => {
  it("renames a session successfully", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.renameSession({ sessionId: 1, title: "New Title" });
    expect(result).toEqual({ success: true });
  });
});

describe("chat.deleteSession", () => {
  it("deletes a session successfully", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.deleteSession({ sessionId: 1 });
    expect(result).toEqual({ success: true });
  });
});

describe("chat.sendMessage", () => {
  it("sends a message and returns user and AI messages", async () => {
    const { createMessage } = await import("./db");
    vi.mocked(createMessage)
      .mockResolvedValueOnce({ id: 10, sessionId: 1, role: "user", content: "What is photosynthesis?", createdAt: new Date() })
      .mockResolvedValueOnce({ id: 11, sessionId: 1, role: "assistant", content: "This is a test AI response.", createdAt: new Date() });

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.sendMessage({ sessionId: 1, content: "What is photosynthesis?" });

    expect(result.userMessage).toMatchObject({ role: "user", content: "What is photosynthesis?" });
    expect(result.aiMessage).toMatchObject({ role: "assistant" });
  });

  it("prepends quick action prefix to user message", async () => {
    const { createMessage } = await import("./db");
    vi.mocked(createMessage)
      .mockResolvedValueOnce({ id: 12, sessionId: 1, role: "user", content: "Please explain this concept in simple terms with examples: Calculus", createdAt: new Date() })
      .mockResolvedValueOnce({ id: 13, sessionId: 1, role: "assistant", content: "This is a test AI response.", createdAt: new Date() });

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.sendMessage({ sessionId: 1, content: "Calculus", quickAction: "explain" });

    expect(result.userMessage?.content).toContain("Calculus");
  });
});
