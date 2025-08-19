// Mock data for session-related APIs

import { SessionListResponse } from "../api/SessionApi";

export const mockSessionId = "mock-session-12345";

export const mockSessionList: SessionListResponse = {
  status: "success",
  count: 2,
  sessions: [
    {
      session_id: "mock-session-12345",
      name: "Test Session 1",
      user_id: "user-001",
      created_on: new Date().toISOString(),
    },
    {
      session_id: "mock-session-67890",
      name: "Test Session 2",
      user_id: "user-001",
      created_on: new Date().toISOString(),
    },
  ],
};
