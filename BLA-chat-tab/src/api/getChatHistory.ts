import { API_ENDPOINTS } from "./constants/api";

export type TimelineItem = {
  type?: "message" | "event";
  message_id?: string;
  conversation_id?: string;
  role: "user" | "assistant" | "system";
  content: any;
  response_type?: string;
  created_on: string;
  metadata_in?: string;
};

export interface ChatHistoryResponse {
  status: "success" | "error";
  session_id: string;
  session_name?: string;
  item_count?: number;
  messages: TimelineItem[];
}

export const getChatHistory = async (
  sessionId: string
): Promise<ChatHistoryResponse> => {
  // Normalize assistant messages from BID_SUMMARY_TABLE envelope to bid_estimation format
  const normalizeMessages = (msgs: TimelineItem[]): TimelineItem[] =>
    msgs.map((m) => {
      if (m.role !== "assistant" || !m.content) return m;

      try {
        const outer =
          typeof m.content === "string" ? JSON.parse(m.content) : m.content;

        if (
          outer &&
          typeof outer === "object" &&
          outer.response_type === "BID_SUMMARY_TABLE" &&
          typeof outer.response === "string"
        ) {
          return {
            ...m,
            content: outer.response,
            response_type: "bid_estimation",
          };
        }

        return m;
      } catch {
        // Handle Python-style dict strings
        try {
          const fixedJson = (m.content as string)
            .replace(/'/g, '"')
            .replace(/\bFalse\b/g, "false")
            .replace(/\bTrue\b/g, "true");

          const outer = JSON.parse(fixedJson);

          if (
            outer &&
            typeof outer === "object" &&
            outer.response_type === "BID_SUMMARY_TABLE" &&
            typeof outer.response === "string"
          ) {
            return {
              ...m,
              content: outer.response,
              response_type: "bid_estimation",
            };
          }
        } catch {
          return m;
        }

        return m;
      }
    });

  try {
    const res = await fetch(API_ENDPOINTS.GET_CHAT_HISTORY(sessionId), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        // Optionally: "Authorization": `Bearer ${token}`
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch chat history: ${res.status}`);
    }

    const data = (await res.json()) as ChatHistoryResponse;
    return {
      ...data,
      messages: normalizeMessages(data.messages),
    };
  } catch (err) {
    console.error("❌ Error fetching chat history:", err);
    throw err;
  }
};
