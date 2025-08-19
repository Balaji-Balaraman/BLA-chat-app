import { ChatHistoryResponse } from "../api/getChatHistory";

export const mockChatHistory: ChatHistoryResponse = {
  status: "success",
  session_id: "mock-session-12345",
  session_name: "Mock Session",
  item_count: 3,
  messages: [
    {
      type: "message",
      message_id: "msg-1",
      conversation_id: "conv-1",
      role: "user",
      content: "Hi, can you help with the bid estimation?",
      created_on: new Date().toISOString(),
    },
    {
      type: "message",
      message_id: "msg-2",
      conversation_id: "conv-1",
      role: "assistant",
      content: JSON.stringify({
        response_type: "BID_SUMMARY_TABLE",
        response: '{"bid": "Mock bid data here"}',
      }),
      created_on: new Date().toISOString(),
    },
    {
      type: "message",
      message_id: "msg-3",
      conversation_id: "conv-1",
      role: "system",
      content: "System note: This is a mock chat history.",
      created_on: new Date().toISOString(),
    },
  ],
};
