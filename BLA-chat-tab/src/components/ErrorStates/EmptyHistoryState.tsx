import React from "react";
import { EmptyStateProps } from "./types";
import "./ErrorStates.css";

const EmptyHistoryState: React.FC<EmptyStateProps> = ({
  title = "No chat history",
  description = "Your conversation history will appear here once you start chatting.",
  icon = "chat-hostory.svg",
  action,
}) => {
  return (
    <div className="empty-state empty-history-state">
      <div className="empty-state-content">
        <div className="empty-state-icon">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"
              fill="#9ca3af"
            />
          </svg>
        </div>

        <div className="empty-state-text">
          <h2 className="empty-state-title">{title}</h2>
          {description && (
            <p className="empty-state-description">{description}</p>
          )}
        </div>

        {action && (
          <div className="empty-state-action">
            <button className="empty-state-button" onClick={action.onClick}>
              {action.label}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmptyHistoryState;

