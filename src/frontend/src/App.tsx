import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  Eye,
  Loader2,
  MessageSquare,
  PenLine,
  Send,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  type Message,
  useClearMessages,
  useGetAllMessages,
  usePostMessage,
} from "./hooks/useQueries";

// Relative timestamp helper
function relativeTime(nanoTimestamp: bigint): string {
  const ms = Number(nanoTimestamp / 1_000_000n);
  const diffMs = Date.now() - ms;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 5) return "just now";
  if (diffSec < 60) return `${diffSec} seconds ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60)
    return diffMin === 1 ? "1 minute ago" : `${diffMin} minutes ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return diffHr === 1 ? "1 hour ago" : `${diffHr} hours ago`;
  const diffDay = Math.floor(diffHr / 24);
  return diffDay === 1 ? "yesterday" : `${diffDay} days ago`;
}

const NOTE_COLORS = [
  { bg: "bg-note-yellow", rotate: "note-rotate-1" },
  { bg: "bg-note-pink", rotate: "note-rotate-2" },
  { bg: "bg-note-mint", rotate: "note-rotate-3" },
  { bg: "bg-note-lavender", rotate: "note-rotate-4" },
  { bg: "bg-note-peach", rotate: "note-rotate-5" },
];

function MessageCard({ msg, index }: { msg: Message; index: number }) {
  const color = NOTE_COLORS[index % NOTE_COLORS.length];
  const markerIndex = index + 1;

  return (
    <motion.div
      data-ocid={`board.item.${markerIndex}`}
      className="relative"
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: "easeOut" }}
    >
      <div
        className={`${color.bg} ${color.rotate} rounded-sm note-shadow p-4 pt-6 transition-transform duration-200 hover:scale-[1.02] hover:rotate-0 cursor-default`}
      >
        <div className="pin" />
        <p
          className="font-body text-[0.95rem] leading-relaxed text-foreground whitespace-pre-wrap break-words"
          style={{ fontFamily: "Figtree, system-ui, sans-serif" }}
        >
          {msg.content}
        </p>
        <p className="mt-3 text-xs text-foreground/50 font-body font-medium">
          {relativeTime(msg.timestamp)}
        </p>
      </div>
    </motion.div>
  );
}

function WriteTab() {
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  const { mutateAsync: postMessage, isPending: isPosting } = usePostMessage();
  const { mutateAsync: clearMessages, isPending: isClearing } =
    useClearMessages();

  const handlePost = useCallback(async () => {
    const content = message.trim();
    if (!content) {
      toast.error("Write something first!");
      return;
    }
    try {
      await postMessage(content);
      setMessage("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
      toast.success("Message posted to the board! ✨");
    } catch {
      toast.error("Couldn't post message. Try again!");
    }
  }, [message, postMessage]);

  const handleClear = useCallback(async () => {
    try {
      await clearMessages();
      setClearOpen(false);
      toast.success("Board cleared!");
    } catch {
      toast.error("Couldn't clear the board. Try again!");
    }
  }, [clearMessages]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold text-foreground">
          Leave a note ✏️
        </h2>
        <p className="text-sm text-muted-foreground mt-1 font-body">
          Your friend will see it on their phone
        </p>
      </div>

      {/* Textarea */}
      <div className="relative">
        <Textarea
          data-ocid="board.textarea"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write something fun here... 🎉"
          className="min-h-[180px] resize-none text-base font-body rounded-xl border-2 border-border focus-visible:border-primary focus-visible:ring-0 bg-note-yellow/60 placeholder:text-muted-foreground/60 transition-colors"
          style={{ fontSize: "16px" }} /* prevent iOS zoom */
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              handlePost();
            }
          }}
        />
        <span className="absolute bottom-3 right-3 text-xs text-muted-foreground font-body">
          {message.length > 0 && `${message.length} chars`}
        </span>
      </div>

      {/* Success state */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-2 justify-center py-2 px-4 bg-primary/10 rounded-lg text-primary font-body font-semibold text-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            Posted to the board!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Post button */}
      <Button
        data-ocid="board.submit_button"
        onClick={handlePost}
        disabled={isPosting || !message.trim()}
        className="w-full h-12 text-base font-display font-bold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground transition-all active:scale-[0.98]"
      >
        {isPosting ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Send className="mr-2 h-5 w-5" />
        )}
        {isPosting ? "Posting..." : "Post to Board"}
      </Button>

      {/* Hint */}
      <p className="text-center text-xs text-muted-foreground font-body">
        Tip: Press Cmd+Enter to post quickly
      </p>

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Clear board */}
      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogTrigger asChild>
          <Button
            data-ocid="board.delete_button"
            variant="outline"
            className="w-full h-10 font-body text-destructive border-destructive/30 hover:bg-destructive/10 hover:border-destructive rounded-xl transition-all"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Clear Board
          </Button>
        </DialogTrigger>
        <DialogContent
          data-ocid="board.dialog"
          className="rounded-2xl mx-4 max-w-sm"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Clear the board? 🗑️
            </DialogTitle>
            <DialogDescription className="font-body text-base">
              This will remove all messages from the board. Your friends won't
              be able to see them anymore.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 flex-row justify-end">
            <Button
              data-ocid="board.cancel_button"
              variant="outline"
              onClick={() => setClearOpen(false)}
              className="font-body rounded-lg"
            >
              Cancel
            </Button>
            <Button
              data-ocid="board.confirm_button"
              variant="destructive"
              onClick={handleClear}
              disabled={isClearing}
              className="font-body rounded-lg"
            >
              {isClearing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isClearing ? "Clearing..." : "Yes, Clear All"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ViewTab() {
  const { data: messages, isLoading, isError } = useGetAllMessages();

  const sorted = messages
    ? [...messages].sort((a, b) => {
        const diff = b.timestamp - a.timestamp;
        return diff > 0n ? 1 : diff < 0n ? -1 : 0;
      })
    : [];

  if (isLoading) {
    return (
      <div
        data-ocid="board.loading_state"
        className="flex flex-col items-center justify-center py-20 gap-4 text-muted-foreground"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        >
          <Loader2 className="w-8 h-8 text-primary" />
        </motion.div>
        <p className="font-body text-sm">Loading messages...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        data-ocid="board.error_state"
        className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground"
      >
        <p className="text-3xl">😕</p>
        <p className="font-body font-medium text-base">
          Couldn't load messages
        </p>
        <p className="font-body text-sm">Check your connection and try again</p>
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <motion.div
        data-ocid="board.empty_state"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-20 gap-4 text-muted-foreground"
      >
        <div className="text-6xl">📝</div>
        <p className="font-display text-xl font-bold text-foreground/70">
          The board is empty
        </p>
        <p className="font-body text-sm text-center max-w-xs">
          Ask your friend to write something! Switch to the Write tab to leave a
          note.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-foreground">
          Board Messages
        </h2>
        <span className="text-xs font-body text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
          {sorted.length} {sorted.length === 1 ? "note" : "notes"}
        </span>
      </div>

      <div className="flex flex-col gap-5 pb-4">
        {sorted.map((msg, index) => (
          <MessageCard
            key={`${msg.timestamp}-${index}`}
            msg={msg}
            index={index}
          />
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground font-body pb-2">
        Auto-refreshes every 3 seconds 🔄
      </p>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<"write" | "view">("write");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-sm border-b border-border">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm">
              <MessageSquare className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold leading-none text-foreground">
                FriendBoard
              </h1>
              <p className="text-xs text-muted-foreground font-body mt-0.5">
                Share notes with friends
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Tab switcher */}
      <div className="max-w-lg mx-auto w-full px-4 pt-4">
        <div className="flex gap-2 bg-muted p-1.5 rounded-xl">
          <button
            type="button"
            data-ocid="board.write_tab"
            onClick={() => setActiveTab("write")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-display font-bold text-sm transition-all duration-200 ${
              activeTab === "write"
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <PenLine className="w-4 h-4" />
            Write
          </button>
          <button
            type="button"
            data-ocid="board.view_tab"
            onClick={() => setActiveTab("view")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-display font-bold text-sm transition-all duration-200 ${
              activeTab === "view"
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Eye className="w-4 h-4" />
            View
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-5">
        <AnimatePresence mode="wait">
          {activeTab === "write" ? (
            <motion.div
              key="write"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <WriteTab />
            </motion.div>
          ) : (
            <motion.div
              key="view"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <ViewTab />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4 text-center">
        <p className="text-xs text-muted-foreground font-body">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster position="top-center" richColors />
    </div>
  );
}
