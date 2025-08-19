export const BASE_URL =
  "https://ba-containerapptest.wittyforest-5fea1062.eastus.azurecontainerapps.io";

export const API_ENDPOINTS = {
  EMAIL_TO_BID_ESTIMATION: (sessionId: string) =>
    `${BASE_URL}/bid_estimation/bid-estimate-from-mail?user_id=BA-001&session_id=${sessionId}`,
  FEEDBACK: `${BASE_URL}/chat/feedback`,
  SEND_SESSION_ID: `${BASE_URL}/chat/create_session`,
  GET_ALL_SESSIONS: `${BASE_URL}/chat/list_session`,
  GET_CHAT_HISTORY: (sessionId: string) =>
    `${BASE_URL}/chat/sessions/${sessionId}/messages`,
};
