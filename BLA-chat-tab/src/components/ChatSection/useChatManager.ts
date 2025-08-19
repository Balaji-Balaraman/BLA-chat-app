// src/components/Chat/useChatManager.ts

import { useContext, useEffect, useRef, useState } from "react";
import { TeamsFxContext } from "../Context";
import { Message } from "./utils/types";
import { sendFeedback } from "../../api/FeedbackApi";
import { sendEmailToBidEstimation } from "../../api/BidEstimationApi";
import { sendSessionId, getAllSessions } from "../../api/SessionApi";
import { ChatHistoryResponse, getChatHistory } from "../../api/getChatHistory";
import {
  SecureStorage,
  ApiResponseValidator,
  RateLimiter,
  secureLog,
} from "../../utils/security";

export const useChatManager = () => {
  const [chats, setChats] = useState<{ [chatId: string]: Message[] }>({});
  const [activeChat, setActiveChatState] = useState<string>("");
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSwitchingChat, setIsSwitchingChat] = useState(false);
  const [chatNames, setChatNames] = useState<{ [chatId: string]: string }>({});
  const [input, setInput] = useState("");
  const [feedbackReasonsByChat, setFeedbackReasonsByChat] = useState<{
    [chatId: string]: { [index: number]: string };
  }>({});
  const [likedIndexesByChat, setLikedIndexesByChat] = useState<{
    [chatId: string]: number[];
  }>({});
  const [dislikedIndexesByChat, setDislikedIndexesByChat] = useState<{
    [chatId: string]: number[];
  }>({});
  const [dislikedMessageIndex, setDislikedMessageIndex] = useState<
    number | null
  >(null);
  const [emlFile, setEmlFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [, setApiUrl] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const { teamsUserCredential } = useContext(TeamsFxContext);
  const userId = "BA-001";
  const LOCAL_STORAGE_KEY = "activeSessionId";
  const rateLimiter = new RateLimiter(10, 60000); // 10 requests per minute

  const loadAllChats = (sessions: any[]) => {
    // Sort sessions by created_on date, most recent first
    const sortedSessions = [...sessions].sort((a, b) => {
      const dateA = new Date(a.created_on || 0);
      const dateB = new Date(b.created_on || 0);
      return dateB.getTime() - dateA.getTime(); // descending order
    });

    const nameMap: { [chatId: string]: string } = {};
    sortedSessions.forEach((s, i) => {
      nameMap[s.session_id] = s.name || `Chat ${i + 1}`;
    });

    setChatNames(nameMap);
  };

  useEffect(() => {
    if (teamsUserCredential) {
      const apiEndpoint = import.meta.env.VITE_API_ENDPOINT;
      setApiUrl(apiEndpoint);
    }
  }, [teamsUserCredential]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats[activeChat]]);

  useEffect(() => {
    const initSession = async () => {
      try {
        const res = await getAllSessions(userId);
        if (res?.status === "success") {
          const sessions = res.sessions;

          // Sort sessions by created_on date, most recent first
          const sortedSessions = [...sessions].sort((a, b) => {
            const dateA = new Date(a.created_on || 0);
            const dateB = new Date(b.created_on || 0);
            return dateB.getTime() - dateA.getTime(); // descending order
          });

          const nameMap: { [chatId: string]: string } = {};
          sortedSessions.forEach((s, i) => {
            nameMap[s.session_id] = s.name || `Chat ${i + 1}`;
          });
          setChatNames(nameMap);

          const savedSessionId = SecureStorage.getItem(LOCAL_STORAGE_KEY);
          const validSession = sortedSessions.find(
            (s) => s.session_id === savedSessionId
          );
          const activeId =
            validSession?.session_id || sortedSessions[0]?.session_id || "";

          if (activeId) {
            await loadChatHistory(activeId);
            setActiveChat(activeId);
          }
        } else {
          secureLog.error("Failed to load sessions");
        }
      } catch (err) {
        secureLog.error("Error fetching sessions:", err);
      }
    };

    initSession();
  }, []);
  const loadChatHistory = async (sessionId: string) => {
    if (!sessionId) return;

    // Rate limiting check
    if (!rateLimiter.canMakeRequest(`loadChatHistory_${userId}`)) {
      secureLog.warn("Rate limit exceeded for loadChatHistory");
      return;
    }

    setIsLoadingHistory(true);

    try {
      const historyRes: ChatHistoryResponse = await getChatHistory(sessionId);

      const timelineItems = historyRes?.messages || [];

      const messages: Message[] = timelineItems
        .filter((item) => item.role !== "system")
        .map((item) => {
          const role: Message["role"] =
            item.role === "assistant" ? "agent" : "user";

          const baseMessage: Message = {
            role,
            created_on: item.created_on,
            type: "text",
            text: "",
            // Extract new fields from API response
            message_id: item.message_id,
            conversation_id: item.conversation_id,
            response_type: item.response_type,
            content: item.content,
          };

          if (role === "agent") {
            return {
              ...baseMessage,
              // surface response_type for easier checks if needed
              data: { response_type: item.response_type },
            };
          }

          // ✅ For user message — content is already set in baseMessage
          return {
            ...baseMessage,
          };
        });

      console.log("[loadChatHistory] Final messages:", messages);

      setChats((prev) => ({
        ...prev,
        [sessionId]: messages,
      }));
    } catch (err) {
      secureLog.error("[loadChatHistory] Error:", err);
    } finally {
      setIsLoadingHistory(false);
      secureLog.info("[loadChatHistory] Done loading history.");
    }
  };

  const setActiveChat = async (sessionId: string) => {
    // Don't reload if clicking the same session
    if (sessionId === activeChat) {
      return;
    }

    setActiveChatState(sessionId);
    SecureStorage.setItem(LOCAL_STORAGE_KEY, sessionId);
    setIsSwitchingChat(true);

    try {
      // Always load chat history when switching to a session
      // This ensures fresh data every time a session is clicked
      await loadChatHistory(sessionId);
    } finally {
      setIsSwitchingChat(false);
    }
  };

  const addNewChat = async () => {
    try {
      const sessionId = await sendSessionId(userId, "New Chat Session");
      SecureStorage.setItem(LOCAL_STORAGE_KEY, sessionId);

      setChats((prev) => ({
        ...prev,
        [sessionId]: [],
      }));

      // Refresh the entire chat list to ensure proper ordering
      // This will fetch all sessions again and sort them properly
      const res = await getAllSessions(userId);
      if (res?.status === "success") {
        const sessions = res.sessions;

        // Sort sessions by created_on date, most recent first
        const sortedSessions = [...sessions].sort((a, b) => {
          const dateA = new Date(a.created_on || 0);
          const dateB = new Date(b.created_on || 0);
          return dateB.getTime() - dateA.getTime();
        });

        const nameMap: { [chatId: string]: string } = {};
        sortedSessions.forEach((s, i) => {
          nameMap[s.session_id] = s.name || `Chat ${i + 1}`;
        });

        setChatNames(nameMap);
      }

      setActiveChat(sessionId);
    } catch (err) {
      secureLog.error("Failed to create new session:", err);
    }
  };

  const handleSend = async (text: string, files: File[]) => {
    if (!text && files.length === 0) return;

    const fileObjects = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
      type: file.type,
    }));

    const userMessage: Message = {
      role: "user",
      content: text || "",
      files: fileObjects.length ? fileObjects : undefined,
      created_on: new Date().toISOString(), // Add current timestamp
    };

    setChats((prev) => ({
      ...prev,
      [activeChat]: [...(prev[activeChat] || []), userMessage],
    }));

    setIsTyping(true);

    try {
      const responseData = await sendEmailToBidEstimation(files, activeChat);
      secureLog.info("Response data:", responseData);
      setChats((prev) => ({
        ...prev,
        [activeChat]: [
          ...(prev[activeChat] || []),
          {
            role: "agent",
            type: "card",
            content: "",
            data: responseData,
            created_on: new Date().toISOString(), // Add current timestamp
          },
        ],
      }));
    } catch (error) {
      secureLog.error("API Error:", error);
      setChats((prev) => ({
        ...prev,
        [activeChat]: [
          ...(prev[activeChat] || []),
          {
            role: "agent",
            content:
              "Sorry, something went wrong while processing the message.",
            created_on: new Date().toISOString(), // Add current timestamp
          },
        ],
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const handleFeedback = (index: number, type: "like" | "dislike") => {
    if (type === "like") {
      setDislikedIndexesByChat((prev) => ({
        ...prev,
        [activeChat]: (prev[activeChat] || []).filter((i) => i !== index),
      }));
      setLikedIndexesByChat((prev) => ({
        ...prev,
        [activeChat]: [...new Set([...(prev[activeChat] || []), index])],
      }));
      sendFeedbackToApi("like", "", index);
    } else {
      setLikedIndexesByChat((prev) => ({
        ...prev,
        [activeChat]: (prev[activeChat] || []).filter((i) => i !== index),
      }));
      setDislikedMessageIndex(index);
    }
  };

  const closeModal = () => setDislikedMessageIndex(null);

  const submitFeedback = (index: number, reason: string) => {
    setDislikedIndexesByChat((prev) => ({
      ...prev,
      [activeChat]: [...new Set([...(prev[activeChat] || []), index])],
    }));

    setFeedbackReasonsByChat((prev) => ({
      ...prev,
      [activeChat]: {
        ...(prev[activeChat] || {}),
        [index]: reason,
      },
    }));

    closeModal();
    sendFeedbackToApi("dislike", reason, index);
  };

  const sendFeedbackToApi = async (
    feedback_type: "like" | "dislike",
    feedback: string,
    index: number
  ) => {
    try {
      // Get the conversation_id from the specific message
      const messages = chats[activeChat] || [];
      const message = messages[index];

      if (!message?.conversation_id) {
        secureLog.error(
          "No conversation_id found for message at index:",
          index
        );
        return;
      }

      await sendFeedback(
        message.conversation_id,
        userId,
        feedback_type,
        feedback
      );
    } catch (err) {
      secureLog.error("Feedback API error:", err);
    }
  };

  return {
    chats,
    activeChat,
    setActiveChat,
    chatNames,
    input,
    setInput,
    bottomRef,
    handleSend,
    handleFeedback,
    dislikedMessageIndex,
    closeModal,
    submitFeedback,
    addNewChat,
    isTyping,
    loadChatHistory,
    isLoadingHistory,
    isSwitchingChat,
    likedIndexes: likedIndexesByChat[activeChat] || [],
    dislikedIndexes: dislikedIndexesByChat[activeChat] || [],
    feedbackReasons: feedbackReasonsByChat[activeChat] || {},
    emlFile,
    pdfFile,
    setEmlFile,
    setPdfFile,
    loadAllChats,
  };
};
