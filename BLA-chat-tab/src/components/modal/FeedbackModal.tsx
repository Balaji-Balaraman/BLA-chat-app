// FeedbackModal.tsx
import React, { useState } from "react";
import "./FeedbackModal.css";
import { sendFeedback } from "../../api/FeedbackApi";
import { showToast } from "../toast/toast";

interface FeedbackModalProps {
  title?: string;
  isOpen: boolean;
  onClose: () => void;
  chatId: string;
  userId: string;
  messageIndex: number;
  onFeedbackSubmitted: (messageIndex: number, reason: string) => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({
  title,
  isOpen,
  onClose,
  chatId,
  userId,
  messageIndex,
  onFeedbackSubmitted,
}) => {
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!feedback.trim()) return;

    setLoading(true);

    try {
      const isMockMode = false; // ✅ Toggle to false for real API call

      if (isMockMode) {
        // Simulate delay
        await new Promise((res) => setTimeout(res, 500));
        console.log("✅ Mock feedback submitted:", feedback);
      } else {
        await sendFeedback(
          chatId ?? "1234",
          userId ?? "BA-001",
          "dislike",
          feedback
        );
      }

      // Trigger success state/UI updates
      onFeedbackSubmitted(messageIndex, feedback);
      showToast("Feedback submitted successfully.", "success"); // ✅ Success toast
      setFeedback("");
      onClose();
    } catch (error) {
      console.error("Failed to send feedback:", error);
      showToast("Failed to submit feedback. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="feedback-modal-overlay">
      <div className="feedback-modal">
        <span className="model-header">
          {title ?? "Help us improve this response"}
        </span>
        <textarea
          className="feedback-textarea"
          placeholder="Type in your comments"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />

        <div className="modal-actions">
          <button onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={feedback.trim().length === 0 || loading}
            className={feedback.trim() ? "active" : "disabled"}
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
