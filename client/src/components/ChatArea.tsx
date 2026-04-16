import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  Check,
  ClipboardList,
  Copy,
  FileText,
  HelpCircle,
  Lightbulb,
  Quote,
  Send,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

interface ChatAreaProps {
  sessionId: number;
  onNewChat: () => void;
}

const QUICK_ACTIONS = [
  { key: "explain", label: "Explain", icon: Lightbulb, color: "text-amber-600 bg-amber-50 border-amber-200 hover:bg-amber-100" },
  { key: "summarize", label: "Summarize", icon: ClipboardList, color: "text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100" },
  { key: "quiz", label: "Quiz Me", icon: HelpCircle, color: "text-blue-600 bg-blue-50 border-blue-200 hover:bg-blue-100" },
  { key: "cite", label: "Cite", icon: Quote, color: "text-purple-600 bg-purple-50 border-purple-200 hover:bg-purple-100" },
  { key: "outline", label: "Outline", icon: FileText, color: "text-rose-600 bg-rose-50 border-rose-200 hover:bg-rose-100" },
  { key: "simplify", label: "Simplify", icon: Brain, color: "text-indigo-600 bg-indigo-50 border-indigo-200 hover:bg-indigo-100" },
];

export default function ChatArea({ sessionId, onNewChat }: ChatAreaProps) {
  const [input, setInput] = useState("");
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [optimisticMessages, setOptimisticMessages] = useState<
    { id: string; role: "user" | "assistant"; content: string; pending?: boolean }[]
  >([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const utils = trpc.useUtils();

  const { data: messages, isLoading } = trpc.chat.getMessages.useQuery(
    { sessionId },
    { refetchOnWindowFocus: false }
  );

  const sendMessage = trpc.chat.sendMessage.useMutation({
    onMutate: variables => {
      setIsTyping(true);
      const actionPrefix = variables.quickAction
        ? {
            explain: "Please explain this concept in simple terms with examples: ",
            summarize: "Please summarize the following in bullet points, highlighting the key ideas: ",
            quiz: "Create 5 multiple-choice practice questions based on the following topic, then provide the answers: ",
            cite: "Help me format a citation for the following source. Please provide APA, MLA, and Chicago formats: ",
            outline: "Create a detailed study outline for the following topic: ",
            simplify: "Explain this as if I am a complete beginner, using simple analogies: ",
          }[variables.quickAction] ?? ""
        : "";
      setOptimisticMessages(prev => [
        ...prev,
        {
          id: `opt-user-${Date.now()}`,
          role: "user",
          content: actionPrefix + variables.content,
        },
        {
          id: `opt-ai-${Date.now()}`,
          role: "assistant",
          content: "",
          pending: true,
        },
      ]);
    },
    onSuccess: data => {
      setIsTyping(false);
      setOptimisticMessages([]);
      utils.chat.getMessages.invalidate({ sessionId });
      utils.chat.getSessions.invalidate();
    },
    onError: () => {
      setIsTyping(false);
      setOptimisticMessages([]);
      toast.error("Failed to send message. Please try again.");
    },
  });

  // Combine real messages with optimistic ones
  const allMessages: { id: string; role: "user" | "assistant"; content: string; pending?: boolean }[] = [
    ...(messages ?? []).map(m => ({
      id: String(m.id),
      role: m.role,
      content: m.content,
    })),
    ...optimisticMessages,
  ];

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [allMessages.length, scrollToBottom]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || sendMessage.isPending) return;
    setInput("");
    setSelectedAction(null);
    sendMessage.mutate({
      sessionId,
      content: trimmed,
      quickAction: selectedAction ?? undefined,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickAction = (key: string) => {
    setSelectedAction(prev => (prev === key ? null : key));
    inputRef.current?.focus();
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center animate-pulse">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <p className="text-muted-foreground text-sm">Loading conversation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
        {allMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <BookOpen className="w-7 h-7 text-primary" />
            </div>
            <h3
              className="text-xl font-normal text-foreground mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Start the Conversation
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Ask anything about your studies. Use the quick actions below for common tasks.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {allMessages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} mb-4`}
            >
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center flex-shrink-0 mr-2.5 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-3"
                    : "bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm"
                }`}
              >
                {msg.pending ? (
                  <div className="flex items-center gap-1 py-1">
                    <span className="typing-dot w-2 h-2 rounded-full bg-primary inline-block" />
                    <span className="typing-dot w-2 h-2 rounded-full bg-primary inline-block" />
                    <span className="typing-dot w-2 h-2 rounded-full bg-primary inline-block" />
                  </div>
                ) : msg.role === "assistant" ? (
                  <div className="prose-study text-sm">
                    <Streamdown>{msg.content}</Streamdown>
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                )}

                {/* Copy button for AI messages */}
                {msg.role === "assistant" && !msg.pending && msg.content && (
                  <div className="flex justify-end mt-2 pt-2 border-t border-border/50">
                    <button
                      onClick={() => copyToClipboard(msg.content)}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                )}
              </div>

              {msg.role === "user" && (
                <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 ml-2.5 mt-0.5">
                  <span className="text-xs font-semibold text-secondary-foreground">U</span>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 border-t border-border bg-card/50 backdrop-blur-sm px-4 py-3">
        {/* Quick actions */}
        <div className="flex gap-1.5 flex-wrap mb-3">
          {QUICK_ACTIONS.map(action => (
            <button
              key={action.key}
              onClick={() => handleQuickAction(action.key)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-all ${
                selectedAction === action.key
                  ? action.color + " ring-1 ring-current"
                  : "text-muted-foreground bg-background border-border hover:border-primary/30 hover:text-foreground"
              }`}
            >
              <action.icon className="w-3 h-3" />
              {action.label}
              {selectedAction === action.key && <Check className="w-3 h-3" />}
            </button>
          ))}
        </div>

        {/* Selected action indicator */}
        {selectedAction && (
          <div className="mb-2 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/20 text-xs text-primary">
            <span className="font-medium">
              {QUICK_ACTIONS.find(a => a.key === selectedAction)?.label} mode active
            </span>
            {" — "}type your topic below
          </div>
        )}

        {/* Text input */}
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                selectedAction
                  ? `Enter topic to ${QUICK_ACTIONS.find(a => a.key === selectedAction)?.label.toLowerCase()}...`
                  : "Ask anything about your studies... (Enter to send, Shift+Enter for new line)"
              }
              rows={1}
              className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all max-h-32 overflow-y-auto"
              style={{ minHeight: "44px" }}
              onInput={e => {
                const el = e.currentTarget;
                el.style.height = "auto";
                el.style.height = Math.min(el.scrollHeight, 128) + "px";
              }}
              disabled={sendMessage.isPending}
            />
          </div>
          <Button
            onClick={handleSend}
            disabled={!input.trim() || sendMessage.isPending}
            size="icon"
            className="h-11 w-11 rounded-xl flex-shrink-0 shadow-md shadow-primary/20"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-2 text-center">
          StudyBot can make mistakes. Always verify important information.
        </p>
      </div>
    </div>
  );
}
