import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createChatSession,
  createMessage,
  deleteChatSession,
  getChatSessionById,
  getChatSessionsByUser,
  getMessagesBySession,
  updateChatSession,
} from "./db";

const STUDY_SYSTEM_PROMPT = `You are StudyBot, an expert AI research assistant designed specifically for students. Your role is to help students learn, understand, and excel in their academic studies.

Your capabilities include:
- **Explaining concepts**: Break down complex topics into clear, understandable explanations with examples
- **Summarizing content**: Condense long texts, chapters, or topics into key points
- **Answering questions**: Provide accurate, well-researched answers to academic questions
- **Creating quizzes**: Generate practice questions to test understanding
- **Citation assistance**: Help format citations in APA, MLA, Chicago, and Harvard styles
- **Study planning**: Suggest effective study strategies and schedules
- **Problem solving**: Walk through math, science, and logic problems step by step

Guidelines:
- Always be encouraging and supportive
- Use clear, accessible language appropriate for students
- Provide examples and analogies to illustrate complex ideas
- When explaining formulas or code, use proper formatting
- Encourage critical thinking rather than just giving answers
- Break long explanations into digestible sections with headers

Format your responses with proper Markdown: use **bold** for key terms, headers for sections, bullet points for lists, and code blocks for code or formulas.`;

const QUICK_ACTION_PROMPTS: Record<string, string> = {
  explain: "Please explain this concept in simple terms with examples: ",
  summarize: "Please summarize the following in bullet points, highlighting the key ideas: ",
  quiz: "Create 5 multiple-choice practice questions based on the following topic, then provide the answers: ",
  cite: "Help me format a citation for the following source. Please provide APA, MLA, and Chicago formats: ",
  outline: "Create a detailed study outline for the following topic: ",
  simplify: "Explain this as if I am a complete beginner, using simple analogies: ",
};

async function generateSessionTitle(userMessage: string): Promise<string> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "Generate a concise 4-6 word title for a study chat session based on the user's first message. Return ONLY the title, no punctuation at the end, no quotes.",
        },
        { role: "user", content: userMessage.slice(0, 500) },
      ],
    });
    const rawTitle = response.choices?.[0]?.message?.content;
    const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
    return title || "Study Session";
  } catch {
    return "Study Session";
  }
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  chat: router({
    getSessions: protectedProcedure.query(async ({ ctx }) => {
      return getChatSessionsByUser(ctx.user.id);
    }),

    getMessages: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ ctx, input }) => {
        const session = await getChatSessionById(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" });
        }
        return getMessagesBySession(input.sessionId);
      }),

    createSession: protectedProcedure
      .input(z.object({ subject: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        return createChatSession({
          userId: ctx.user.id,
          title: "New Chat",
          subject: input.subject,
        });
      }),

    renameSession: protectedProcedure
      .input(z.object({ sessionId: z.number(), title: z.string().min(1).max(255) }))
      .mutation(async ({ ctx, input }) => {
        const session = await getChatSessionById(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" });
        }
        await updateChatSession(input.sessionId, { title: input.title });
        return { success: true };
      }),

    updateSubject: protectedProcedure
      .input(z.object({ sessionId: z.number(), subject: z.string().max(100).nullable() }))
      .mutation(async ({ ctx, input }) => {
        const session = await getChatSessionById(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" });
        }
        await updateChatSession(input.sessionId, { subject: input.subject ?? undefined });
        return { success: true };
      }),

    deleteSession: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const session = await getChatSessionById(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" });
        }
        await deleteChatSession(input.sessionId);
        return { success: true };
      }),

    sendMessage: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
          content: z.string().min(1).max(10000),
          quickAction: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const session = await getChatSessionById(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" });
        }

        const actionPrefix = input.quickAction ? QUICK_ACTION_PROMPTS[input.quickAction] ?? "" : "";
        const userContent = actionPrefix + input.content;

        const userMessage = await createMessage({
          sessionId: input.sessionId,
          role: "user",
          content: userContent,
        });

        const history = await getMessagesBySession(input.sessionId);
        const conversationMessages = history
          .filter(m => m.id !== userMessage!.id)
          .map(m => ({ role: m.role as "user" | "assistant", content: m.content }));

        let aiContent = "";
        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: STUDY_SYSTEM_PROMPT },
              ...conversationMessages,
              { role: "user", content: userContent },
            ],
          });
          const rawContent = response.choices?.[0]?.message?.content;
          aiContent = typeof rawContent === "string" ? rawContent : "I could not generate a response. Please try again.";
        } catch (err) {
          console.error("[LLM] Error:", err);
          aiContent = "I encountered an error while processing your request. Please try again in a moment.";
        }

        const aiMessage = await createMessage({
          sessionId: input.sessionId,
          role: "assistant",
          content: aiContent,
        });

        if (history.length === 0 && session.title === "New Chat") {
          const title = await generateSessionTitle(input.content);
          await updateChatSession(input.sessionId, { title });
        }

        return { userMessage, aiMessage };
      }),
  }),
});

export type AppRouter = typeof appRouter;
