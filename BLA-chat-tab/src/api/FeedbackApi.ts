import { API_ENDPOINTS } from "./constants/api";

export const sendFeedback = async (
  conversationId: string,
  userId: string,
  type: "like" | "dislike",
  feedback: string
) => {
  const payload = {
    conversation_id: conversationId,
    feedback_type: type === "like" ? "positive" : "negative",
    feedback,
    user_id: userId,
  };

  try {
    const response = await fetch(API_ENDPOINTS.FEEDBACK, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Feedback API failed: ${response.status} - ${errorText}`);
    }

    return {
      status: "success",
      message: "Feedback recorded successfully.",
    };
  } catch (err) {
    console.error("Feedback API error:", err);
    throw err;
  }
};
