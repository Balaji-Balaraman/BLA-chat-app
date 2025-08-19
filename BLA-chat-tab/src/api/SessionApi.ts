// src/api/sendSessionId.ts
import { API_ENDPOINTS } from "./constants/api";

export const sendSessionId = async (userId: string, name?: string) => {
  const payload = {
    user_id: userId,
    ...(name ? { name } : {}),
  };

  try {
    const response = await fetch(API_ENDPOINTS.SEND_SESSION_ID, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok || data.status !== "success") {
      throw new Error(`Session API failed: ${data.message || "Unknown error"}`);
    }

    return data.session_id;
  } catch (err) {
    console.error("Session API error:", err);
    throw err;
  }
};

export interface SessionItem {
  session_id: string;
  name: string | null;
  user_id: string;
  created_on: string;
}

export interface SessionListResponse {
  status: "success" | "error";
  sessions: SessionItem[];
  count: number;
}

export const getAllSessions = async (
  userId: string,
  useMock = false
): Promise<SessionListResponse> => {
  // ✅ Inline mock response
  if (useMock) {
    // Using mock response for development
    return {
      status: "success",
      count: 2,
      sessions: [
        {
          session_id: "mock-session-12345",
          name: "Test Session 1",
          user_id: userId,
          created_on: new Date().toISOString(),
        },
        {
          session_id: "mock-session-67890",
          name: "Test Session 2",
          user_id: userId,
          created_on: new Date().toISOString(),
        },
      ],
    };
  }

  try {
    const response = await fetch(
      `${API_ENDPOINTS.GET_ALL_SESSIONS}?user_id=${userId}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok || data.status !== "success") {
      throw new Error(
        `Session list API failed: ${data.message || "Unknown error"}`
      );
    }

    return data as SessionListResponse;
  } catch (err) {
    console.error("❌ Session list API error:", err);
    throw err;
  }
};
