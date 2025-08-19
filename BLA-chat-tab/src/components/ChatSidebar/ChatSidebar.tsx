// components/Chat/ChatSidebar.tsx
import React, { useState, useEffect, useRef } from "react";
import { Message } from "../ChatSection/utils/types";
import "./ChatSidebar.css";

interface ChatSidebarProps {
  chats: { [chatId: string]: Message[] };
  chatNames: { [chatId: string]: string }; // ✅ Contains all session names
  activeChat: string;
  setActiveChat: (chatId: string) => void;
  addNewChat: () => void;
  onRefresh: () => Promise<void>;
  isLoading: boolean;
  isSwitchingChat?: boolean;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  chats,
  chatNames,
  activeChat,
  setActiveChat,
  addNewChat,
  onRefresh,
  isLoading,
  isSwitchingChat = false,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const chatListRef = useRef<HTMLUListElement>(null);
  const activeChatRef = useRef<HTMLLIElement>(null);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Auto-scroll to active session after refresh
  useEffect(() => {
    if (!isLoading && !isRefreshing && activeChat && activeChatRef.current) {
      // Small delay to ensure DOM is updated
      setTimeout(() => {
        activeChatRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "nearest",
        });
      }, 100);
    }
  }, [isLoading, isRefreshing, activeChat]);

  return (
    <div className="chat-sidebar">
      <span className="add-chat-btn" onClick={addNewChat}>
        <img src="new-chat.svg" alt="New chat" className="new-chat-icon" />
        <span>New Chat</span>
      </span>

      <div className="add-chat-btn">
        <img
          src="chat-hostory.svg"
          alt="New chat"
          className="chat-history-icon"
        />
        <span className="chat-sidebar-title">Chats</span>
      </div>

      <div className="refresh-section">
        <button
          className="refresh-button"
          onClick={handleRefresh}
          disabled={isRefreshing || isLoading}
          title="Refresh chat history"
        >
          <img
            src="refresh-icon.svg"
            alt="New chat"
            className="new-chat-icon"
            width={20}
            height={20}
          />
          <span className="refresh-text">Refresh</span>
        </button>
      </div>

      <ul className="chat-tab-list" ref={chatListRef}>
        {isLoading
          ? // Skeleton loader for chat history
            Array.from({ length: 5 }).map((_, index) => (
              <li key={`skeleton-${index}`} className="chat-tab-skeleton">
                <div className="skeleton-line"></div>
              </li>
            ))
          : Object.entries(chatNames).map(([chatId, name]) => (
              <li
                key={chatId}
                ref={activeChat === chatId ? activeChatRef : null}
                className={`chat-tab ${activeChat === chatId ? "active" : ""} ${
                  isSwitchingChat && activeChat === chatId ? "switching" : ""
                }`}
                onClick={() => setActiveChat(chatId)}
                title={name}
                style={{
                  opacity: isSwitchingChat && activeChat === chatId ? 0.7 : 1,
                  pointerEvents: isSwitchingChat ? "none" : "auto",
                }}
              >
                {name}
                {/* Note: this is to show the loading indicator, will be added after get the requirement and UX */}
                {/* {isSwitchingChat && activeChat === chatId && (
                  <span className="switching-indicator">
                    <img
                      src="refresh-icon.svg"
                      alt="New chat"
                      className="new-chat-icon"
                      width={20}
                      height={20}
                    />
                  </span>
                )} */}
              </li>
            ))}
      </ul>
    </div>
  );
};

export default ChatSidebar;
