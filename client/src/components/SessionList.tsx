import { trpc } from "@/lib/trpc";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface SessionListProps {
  activeSessionId: number | null;
  onSelectSession: (id: number) => void;
  onSessionDeleted: (id: number) => void;
}

const SUBJECT_COLORS: Record<string, string> = {
  Mathematics: "bg-blue-100 text-blue-700",
  Physics: "bg-purple-100 text-purple-700",
  Chemistry: "bg-green-100 text-green-700",
  Biology: "bg-emerald-100 text-emerald-700",
  History: "bg-amber-100 text-amber-700",
  Literature: "bg-rose-100 text-rose-700",
  "Computer Science": "bg-indigo-100 text-indigo-700",
  Economics: "bg-teal-100 text-teal-700",
};

export default function SessionList({
  activeSessionId,
  onSelectSession,
  onSessionDeleted,
}: SessionListProps) {
  const { data: sessions, isLoading } = trpc.chat.getSessions.useQuery();
  const utils = trpc.useUtils();

  const deleteSession = trpc.chat.deleteSession.useMutation({
    onSuccess: (_, variables) => {
      utils.chat.getSessions.invalidate();
      onSessionDeleted(variables.sessionId);
      toast.success("Chat deleted");
    },
    onError: () => toast.error("Failed to delete chat"),
  });

  const renameSession = trpc.chat.renameSession.useMutation({
    onSuccess: () => {
      utils.chat.getSessions.invalidate();
    },
    onError: () => toast.error("Failed to rename chat"),
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);

  const startEdit = (id: number, currentTitle: string) => {
    setEditingId(id);
    setEditTitle(currentTitle);
    setMenuOpenId(null);
  };

  const commitEdit = (id: number) => {
    if (editTitle.trim()) {
      renameSession.mutate({ sessionId: id, title: editTitle.trim() });
    }
    setEditingId(null);
  };

  if (isLoading) {
    return (
      <div className="px-3 py-4 space-y-2">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-9 rounded-lg bg-white/10 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!sessions || sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-4 py-8 text-center">
        <MessageSquare className="w-8 h-8 text-white/30 mb-2" />
        <p className="text-white/50 text-xs">No chats yet. Start a new one!</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto h-full px-2 py-2 space-y-0.5">
      <p className="px-2 py-1 text-white/40 text-xs font-medium uppercase tracking-wider">
        Recent Chats
      </p>
      <AnimatePresence initial={false}>
        {sessions.map(session => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.15 }}
            className="relative group"
          >
            {editingId === session.id ? (
              <input
                autoFocus
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                onBlur={() => commitEdit(session.id)}
                onKeyDown={e => {
                  if (e.key === "Enter") commitEdit(session.id);
                  if (e.key === "Escape") setEditingId(null);
                }}
                className="w-full px-3 py-2 rounded-lg bg-white/20 text-white text-sm outline-none border border-white/30"
              />
            ) : (
              <button
                onClick={() => onSelectSession(session.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all ${
                  activeSessionId === session.id
                    ? "bg-white/20 text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 opacity-70" />
                <span className="flex-1 text-sm truncate">{session.title}</span>

                {/* Context menu trigger */}
                <button
                  onClick={e => {
                    e.stopPropagation();
                    setMenuOpenId(menuOpenId === session.id ? null : session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-white/20 transition-all flex-shrink-0"
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </button>
            )}

            {/* Dropdown menu */}
            {menuOpenId === session.id && (
              <div
                className="absolute right-0 top-full mt-1 z-50 bg-white rounded-xl shadow-xl border border-border overflow-hidden min-w-[140px]"
                onMouseLeave={() => setMenuOpenId(null)}
              >
                <button
                  onClick={() => startEdit(session.id, session.title)}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                  Rename
                </button>
                <button
                  onClick={() => {
                    setMenuOpenId(null);
                    deleteSession.mutate({ sessionId: session.id });
                  }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
