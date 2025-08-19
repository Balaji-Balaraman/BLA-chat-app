import React from "react";
import { Message } from "./utils/types";
import "./ChatSection.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BidCard } from "../BidCard";
import { formatTimestamp } from "./utils/dateUtils";
import { EmptyChatState, SkeletonLoader } from "../ErrorStates";
import { sanitizeInput, secureLog } from "../../utils/security";

interface ChatMessagesProps {
  chats: { [chatId: string]: Message[] };
  activeChat: string;
  bottomRef: React.RefObject<HTMLDivElement>;
  handleFeedback: (index: number, type: "like" | "dislike") => void;
  isTyping: boolean;
  likedIndexes: number[];
  dislikedIndexes: number[];
  feedbackReasons: { [index: number]: string };
  isLoadingHistory: boolean;
  isSwitchingChat?: boolean;
}

const TypingIndicator = () => (
  <div className="chat-message-wrapper agent">
    <div className="chat-message typing-indicator">
      <span className="dot" />
      <span className="dot" />
      <span className="dot" />
    </div>
  </div>
);

const ChatHistorySkeleton = () => (
  <div className="chat-history-skeleton">
    {/* Agent message skeleton */}
    <div className="chat-message-wrapper agent skeleton-message">
      <div className="chat-message">
        <div className="message-timestamp skeleton-timestamp"></div>
        <div className="agent-message skeleton-content">
          <div className="skeleton-avatar"></div>
          <div className="skeleton-text-container">
            <div className="skeleton-text skeleton-text-long"></div>
            <div className="skeleton-text skeleton-text-medium"></div>
            <div className="skeleton-text skeleton-text-short"></div>
          </div>
        </div>
      </div>
    </div>

    {/* User message skeleton */}
    <div className="chat-message-wrapper user skeleton-message">
      <div className="chat-message">
        <div className="message-timestamp skeleton-timestamp"></div>
        <div className="user-message skeleton-content">
          <div className="skeleton-text-container">
            <div className="skeleton-text skeleton-text-medium"></div>
            <div className="skeleton-text skeleton-text-short"></div>
          </div>
        </div>
      </div>
    </div>

    {/* Another agent message skeleton */}
    <div className="chat-message-wrapper agent skeleton-message">
      <div className="chat-message">
        <div className="message-timestamp skeleton-timestamp"></div>
        <div className="agent-message skeleton-content">
          <div className="skeleton-avatar"></div>
          <div className="skeleton-text-container">
            <div className="skeleton-text skeleton-text-long"></div>
            <div className="skeleton-text skeleton-text-medium"></div>
          </div>
        </div>
      </div>
    </div>

    {/* Another user message skeleton */}
    <div className="chat-message-wrapper user skeleton-message">
      <div className="chat-message">
        <div className="message-timestamp skeleton-timestamp"></div>
        <div className="user-message skeleton-content">
          <div className="skeleton-text-container">
            <div className="skeleton-text skeleton-text-long"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ChatMessages: React.FC<ChatMessagesProps> = ({
  chats,
  activeChat,
  bottomRef,
  handleFeedback,
  isTyping,
  likedIndexes,
  dislikedIndexes,
  feedbackReasons,
  isLoadingHistory,
  isSwitchingChat = false,
}) => {
  const messages = chats[activeChat] || [];

  const handleFileDownload = (file: { name: string; url?: string }) => {
    if (file.url) {
      const link = document.createElement("a");
      link.href = file.url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  function parseBidEstimation(text: any) {
    if (!text) return null;

    try {
      let cleaned = text;

      // If this looks like an outer JSON object containing an inner JSON that isn't escaped
      const match = cleaned.match(/"response"\s*:\s*"\s*{[\s\S]*}"/);
      if (match) {
        // Extract the raw response value without the outer quotes
        const rawInner = match[0]
          .replace(/^"response"\s*:\s*"/, "")
          .replace(/"$/, "");

        // Escape quotes inside and convert raw newlines to \n
        const escapedInner = rawInner
          .replace(/\\/g, "\\\\") // escape backslashes first
          .replace(/"/g, '\\"') // escape double quotes
          .replace(/\n/g, "\\n"); // escape newlines

        // Replace the original malformed part with the escaped version
        cleaned = cleaned.replace(
          /"response"\s*:\s*"\s*{[\s\S]*}"/,
          `"response": "${escapedInner}"`
        );
      }

      const outer = JSON.parse(cleaned); // First parse

      if (outer?.response && typeof outer.response === "string") {
        try {
          return JSON.parse(outer.response); // Second parse
        } catch {
          // If second parse fails, just return the string
          return outer.response;
        }
      }

      return outer;
    } catch (err) {
      secureLog.error("Failed to parse bid estimation:", err);
      return null;
    }
  }

  return (
    <div className="chat-messages" id="chat-scrollable">
      {isLoadingHistory || isSwitchingChat ? (
        <SkeletonLoader variant="chat_history" />
      ) : messages.length === 0 ? (
        <EmptyChatState variant="welcome" />
      ) : (
        messages.map((msg: Message, idx: number) => {
          secureLog.info("Rendering message:", msg);
          if (
            msg.role === "agent" &&
            (msg?.response_type === "bid_estimation" ||
              msg?.response_type === "BID_SUMMARY_TABLE")
          ) {
            secureLog.info("Parsed bid estimation:", msg || "");
          }

          return (
            <div key={idx} className={`chat-message-wrapper ${msg.role}`}>
              <div
                className="chat-message"
                ref={idx === messages.length - 1 ? bottomRef : null}
              >
                {msg.role === "agent" &&
                (msg?.response_type === "bid_estimation" ||
                  msg?.type === "card" ||
                  msg?.response_type === "BID_SUMMARY_TABLE") ? (
                  <BidCard
                    {...(() => {
                      secureLog.info(
                        "msg.data?.summary_table:",
                        msg.data?.summary_table
                      );

                      if (
                        msg.role === "agent" &&
                        msg?.response_type === "bid_estimation"
                      ) {
                        const rawResponse = msg.content?.response;
                        const parsed = rawResponse;

                        return {
                          title: "New Bid estimated for review",
                          timestamp: msg.created_on || "",
                          subtitle: `${parsed?.client_name ?? "Unknown"} - ${
                            parsed?.industry_type ?? "Unknown"
                          } - ${parsed?.field_of_study ?? "Unknown"}`,
                          rows: parsed?.summary_table || [],
                          businessNote: parsed?.business_note || [],
                          conversation_id: msg.conversation_id || "",
                        };
                      }

                      // legacy fallback
                      return {
                        title: "New Bid estimated for review",
                        timestamp: msg.created_on || "",
                        subtitle: `${msg.data?.client_name ?? "Unknown"} - ${
                          msg.data?.industry_type ?? "Unknown"
                        } - ${msg.data?.field_of_study ?? "Unknown"}`,
                        rows: msg.data?.summary_table || [],
                        businessNote: msg.data?.business_note || [],
                        conversation_id: msg.conversation_id || "",
                      };
                    })()}
                  />
                ) : (
                  <div
                    className={
                      msg.role === "agent" ? "agent-message" : "user-message"
                    }
                  >
                    {msg.created_on && msg.role === "user" && (
                      <div className="message-timestamp">
                        {formatTimestamp(msg.created_on)}
                      </div>
                    )}

                    {msg.role === "agent" && (
                      <div className="agent-message-header">
                        <div className="agent-logo">
                          <img
                            src="Bid_Esitmation_Ai_logo.svg"
                            alt="Agent Icon"
                            className="agent-icon"
                          />
                        </div>
                        <div
                          className="agent-info"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "row",
                              gap: "12px",
                            }}
                          >
                            <div>Bid Estimation Agent</div>
                            <div className="agent-timestamp">
                              {msg.created_on
                                ? formatTimestamp(msg.created_on)
                                : "Today " +
                                  new Date().toLocaleTimeString("en-US", {
                                    hour: "numeric",
                                    minute: "2-digit",
                                    hour12: true,
                                  })}
                            </div>
                          </div>

                          {msg.content && msg.role === "agent" && (
                            <div
                              className="prose prose-sm max-w-none"
                              style={{
                                backgroundColor: "rgb(243 244 246)",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                                overflowX: "auto",
                                maxHeight: "none",
                                borderRadius: "6px",
                                fontSize: "0.9rem",
                                color: "black",
                                borderBottomRightRadius: "0",
                                padding: "0rem 0.6rem",
                                fontWeight: "300",
                                width: "fit-content",
                              }}
                            >
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {typeof msg.content === "string"
                                  ? msg.content
                                  : JSON.stringify(msg.content)}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    {msg.content && msg.role === "user" && (
                      <pre className="plain-text-output">
                        {typeof msg.content === "string"
                          ? msg.content
                          : JSON.stringify(msg.content)}
                      </pre>
                    )}
                    {Array.isArray(msg.files) && msg.files.length > 0 && (
                      <div className="chat-file-chips">
                        {msg.files.map((file, i) => {
                          const fileExtension = file.name
                            .split(".")
                            .pop()
                            ?.toLowerCase();
                          const isPDF = fileExtension === "pdf";
                          const isEML = fileExtension === "eml";

                          return (
                            <div key={i} className="chat-file-chip">
                              <div className="file-chip-icon">
                                {isPDF && (
                                  <div className="file-type-icon pdf-icon">
                                    <span>PDF</span>
                                  </div>
                                )}
                                {isEML && (
                                  <div className="file-type-icon eml-icon">
                                    <span>EML</span>
                                  </div>
                                )}
                                {!isPDF && !isEML && (
                                  <div className="file-type-icon generic-icon">
                                    <span>FILE</span>
                                  </div>
                                )}
                              </div>
                              <div className="file-chip-name">{file.name}</div>
                              <div className="file-chip-menu">
                                <button
                                  className="file-menu-button"
                                  onClick={() => handleFileDownload(file)}
                                  title="Download file"
                                >
                                  ⋮
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {msg.role === "agent" && msg.type !== "card" && (
                <div className="chat-feedback-buttons">
                  {/* Feedback buttons */}
                </div>
              )}
            </div>
          );
        })
      )}

      {isTyping && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
};

export default ChatMessages;
