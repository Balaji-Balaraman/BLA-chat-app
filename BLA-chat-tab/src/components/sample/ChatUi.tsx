import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import "./ChatUI.css";
import BidCardMessage from "./Cards/BidCardMessage";
import ClarificationCard from "./Cards/ClarificationCard";
import CancelReasonModal from "./Cards/CancelReasonModal";

type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  senderName?: string;
};

function ChatUI() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const getFormattedTime = () => {
    const now = new Date();
    const day = now.toLocaleDateString("en-US", { weekday: "long" });
    const time = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    return `${day} ${time}`;
  };

  const handleMessageSend = async () => {
    const trimmed = inputMessage.trim();
    if (!trimmed) return;

    const userMessage: Message = {
      role: "user",
      content: trimmed,
      timestamp: getFormattedTime(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");

    // If the user typed "card", append a special assistant message to trigger the BidCard
    if (trimmed.toLowerCase() === "card") {
      const bidCardMessage: Message = {
        role: "assistant",
        content: "BID_CARD",
        timestamp: getFormattedTime(),
      };
      setMessages((prev) => [...prev, bidCardMessage]);
    }
  };

  if (inputMessage.trim().toLowerCase() === "confused") {
    const specialMessage: Message = {
      role: "assistant",
      content: "CLARIFICATION_CARD",
      timestamp: getFormattedTime(),
    };
    setMessages((prev) => [...prev, specialMessage]);
    setInputMessage("");
    setIsLoading(false);
    return;
  }

  useEffect(() => {
    chatRef.current?.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="ChatUI">
      <div className="chat-wrapper">
        <div className="chat-container" ref={chatRef} id="chat-container">
          {messages.map((message, index) => (
            <div key={index} className={`message-wrapper ${message.role}`}>
              <div className="message-header">
                <span className="message-time">{message.timestamp}</span>
              </div>

              <div className={`message-bubble ${message.role}`}>
                {message.role === "assistant" &&
                message.content === "BID_CARD" ? (
                  <BidCardMessage />
                ) : (
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                )}
                {message.content === "CLARIFICATION_CARD" ? (
                  <>
                    <ClarificationCard
                      onSubmit={({ market, targetProfessionals }) => {
                        setMessages((prev) => [
                          ...prev,
                          {
                            role: "assistant",
                            content: `Received: Market - ${market}, Target - ${targetProfessionals}`,
                            timestamp: getFormattedTime(),
                          },
                        ]);
                      }}
                      onCancelClick={() => setShowCancelModal(true)}
                    />
                    {showCancelModal && (
                      <CancelReasonModal
                        onClose={() => setShowCancelModal(false)}
                        onSubmit={(reason) => {
                          setShowCancelModal(false);
                          setMessages((prev) => [
                            ...prev,
                            {
                              role: "assistant",
                              content: `Estimation has been cancelled for the following reason: "${reason}"`,
                              timestamp: getFormattedTime(),
                            },
                          ]);
                        }}
                      />
                    )}
                  </>
                ) : (
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="spinner-bar">
              <div className="spinner chat"></div>
            </div>
          )}
        </div>
      </div>

      <div className="input-container">
        <textarea
          rows={2}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleMessageSend();
            }
          }}
          placeholder="Type your message"
          disabled={isLoading}
        />
        <button onClick={handleMessageSend} disabled={isLoading}>
          Send
        </button>
        {/* <ChatInput onSend={handleMessageSend} /> */}
      </div>
    </div>
  );
}

export default ChatUI;
