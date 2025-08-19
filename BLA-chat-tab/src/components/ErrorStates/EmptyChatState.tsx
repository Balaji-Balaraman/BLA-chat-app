import React from "react";
import { EmptyStateProps } from "./types";
import "./ErrorStates.css";

interface EmptyChatStateProps extends EmptyStateProps {
  variant?: "welcome" | "no_messages" | "no_chats";
}

const EmptyChatState: React.FC<EmptyChatStateProps> = ({
  title = "Let's estimate your next bid!",
  description = "Attach client inputs – I'll extract key data and get your pricing ready.",
  icon = "Bid_Esitmation_Ai_logo.svg",
  action,
  variant = "welcome",
}) => {
  const getDefaultContent = () => {
    switch (variant) {
      case "welcome":
        return {
          title: "Let's estimate your next bid!",
          description:
            "Attach client inputs – I'll extract key data and get your pricing ready.",
          icon: "Bid_Esitmation_Ai_logo.svg",
        };
      case "no_messages":
        return {
          title: "No messages yet",
          description:
            "Start a conversation by sending a message or uploading files.",
          icon: "chat-hostory.svg",
        };
      case "no_chats":
        return {
          title: "No chat history",
          description:
            "Create your first chat to get started with bid estimation.",
          icon: "new-chat.svg",
        };
      default:
        return { title, description, icon };
    }
  };

  const content = getDefaultContent();

  return (
    <div className={`empty-state empty-chat-state ${variant}`}>
      <div className="empty-state-content">
        <div className="empty-state-icon">
          <img
            src={content.icon}
            alt="Empty State"
            className="empty-state-image"
          />
        </div>

        <div className="empty-state-text">
          <h2 className="empty-state-title">{content.title}</h2>
          {content.description && (
            <p className="empty-state-description">{content.description}</p>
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

export default EmptyChatState;

