import { useState } from "react";
import { Paperclip, Smile, Plus, SendHorizonal, Pencil } from "lucide-react";

export default function ChatInput({
  onSend,
}: {
  onSend: (text: string) => void;
}) {
  const [message, setMessage] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    const trimmed = message.trim();
    if (trimmed) {
      onSend(trimmed);
      setMessage("");
    }
  };

  return (
    <div className="w-full border rounded-lg p-2 flex items-center gap-2 bg-white dark:bg-[#1c1c1c]">
      <textarea
        className="flex-1 resize-none border-none outline-none bg-transparent text-sm text-black dark:text-white placeholder-gray-400"
        placeholder="Type a message"
        rows={1}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="flex items-center gap-2 text-gray-500">
        <span title="Emoji">
          <Smile size={18} className="cursor-pointer" />
        </span>

        <span title="Attach file">
          <Paperclip size={18} className="cursor-pointer" />
        </span>

        <span title="More options">
          <Plus size={18} className="cursor-pointer" />
        </span>

        <span title="Send">
          <SendHorizonal
            size={20}
            className={`cursor-pointer text-blue-600 ${
              !message.trim() && "opacity-30 pointer-events-none"
            }`}
            onClick={handleSend}
          />
        </span>
      </div>
    </div>
  );
}
