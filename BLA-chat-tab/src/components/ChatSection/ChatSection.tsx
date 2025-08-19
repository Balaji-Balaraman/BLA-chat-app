// src/components/Chat/ChatSection.tsx
import React, { useEffect, useState } from "react";
import ChatSidebar from "../ChatSidebar/ChatSidebar";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { useChatManager } from "./useChatManager";
import { getAllSessions } from "../../api/SessionApi";

const ChatSection: React.FC = () => {
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);

  const {
    chats,
    chatNames,
    activeChat,
    setActiveChat,
    addNewChat,
    loadAllChats,
    loadChatHistory, // Added loadChatHistory to the useChatManager hook
    isSwitchingChat,
    ...chatProps
  } = useChatManager();

  const fetchSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const response = await getAllSessions("BA-001"); // Replace with dynamic user ID if needed
      if (response?.status === "success") {
        const sessions = response.sessions;
        loadAllChats(sessions); // <-- load into chat manager

        // After refresh, if we have an active session, reload its conversation history
        if (activeChat && sessions.some((s) => s.session_id === activeChat)) {
          // Reload the active session's conversation history
          await loadChatHistory(activeChat);
        }
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return (
    <div className="chat-wrapper">
      <ChatSidebar
        chats={chats}
        chatNames={chatNames}
        activeChat={activeChat}
        setActiveChat={setActiveChat}
        addNewChat={addNewChat}
        onRefresh={fetchSessions}
        isLoading={isLoadingSessions}
        isSwitchingChat={isSwitchingChat}
      />
      <div className="chat-main">
        <ChatMessages
          chats={chats}
          activeChat={activeChat}
          isSwitchingChat={isSwitchingChat}
          {...chatProps}
        />
        <ChatInput {...chatProps} />
      </div>
    </div>
  );
};

export default ChatSection;
