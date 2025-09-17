import { MessageSquare, Send } from "lucide-react";
import { useState } from "react";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: {
    name: string; // Changed from 'title' to 'name' to match backend schema
  };
}

export default function FeedbackModal({
  isOpen,
  onClose,
  project,
}: FeedbackModalProps) {
  const [feedback, setFeedback] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Feedback submitted:", feedback);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h3
              className="text-white text-lg mb-1"
              style={{
                fontFamily:
                  "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
                fontWeight: "700",
              }}
            >
              Project Feedback
            </h3>
            <p
              className="text-white/60 text-sm"
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: "400",
              }}
            >
              Share your thoughts about "{project.name}"
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Type your feedback here..."
              className="w-full h-32 bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/40 focus:outline-none focus:border-purple-500/50 transition-colors resize-none"
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: "400",
              }}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-white/10 hover:bg-white/15 text-white border border-white/20 rounded-xl h-10 backdrop-blur-md flex items-center justify-center transition-all"
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: "500",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 rounded-xl h-10 backdrop-blur-md flex items-center justify-center gap-2 transition-all"
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: "500",
              }}
            >
              <Send size={16} />
              Send Feedback
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}