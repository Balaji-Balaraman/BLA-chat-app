import React from "react";
import "./ErrorStates.css";

interface SkeletonLoaderProps {
  variant?: "chat_history" | "message" | "bid_card";
  count?: number;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  variant = "chat_history",
  count = 3,
}) => {
  const renderChatHistorySkeleton = () => (
    <div className="chat-history-skeleton">
      {/* User message skeleton */}
      <div className="skeleton-message user-message">
        <div className="skeleton-timestamp"></div>
        <div className="skeleton-content user-content">
          <div className="skeleton-text-container user-text">
            <div className="skeleton-text skeleton-text-medium"></div>
            <div className="skeleton-text skeleton-text-short"></div>
          </div>
        </div>
      </div>

      {/* Agent message skeleton */}
      <div className="skeleton-message agent-message">
        <div className="skeleton-timestamp"></div>
        <div className="skeleton-content agent-content">
          <div className="skeleton-avatar"></div>
          <div className="skeleton-text-container agent-text">
            <div className="skeleton-text skeleton-text-long"></div>
            <div className="skeleton-text skeleton-text-medium"></div>
            <div className="skeleton-text skeleton-text-short"></div>
          </div>
        </div>
      </div>

      {/* Second agent message skeleton */}
      <div className="skeleton-message agent-message">
        <div className="skeleton-timestamp"></div>
        <div className="skeleton-content agent-content">
          <div className="skeleton-avatar"></div>
          <div className="skeleton-text-container agent-text">
            <div className="skeleton-text skeleton-text-long"></div>
            <div className="skeleton-text skeleton-text-medium"></div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMessageSkeleton = () => (
    <div className="message-skeleton">
      <div className="skeleton-avatar"></div>
      <div className="skeleton-text-container">
        <div className="skeleton-text skeleton-text-long"></div>
        <div className="skeleton-text skeleton-text-medium"></div>
      </div>
    </div>
  );

  const renderBidCardSkeleton = () => (
    <div className="bid-card-skeleton">
      <div className="skeleton-header">
        <div className="skeleton-title"></div>
        <div className="skeleton-subtitle"></div>
      </div>
      <div className="skeleton-table">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="skeleton-row">
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSkeleton = () => {
    switch (variant) {
      case "chat_history":
        return renderChatHistorySkeleton();
      case "message":
        return renderMessageSkeleton();
      case "bid_card":
        return renderBidCardSkeleton();
      default:
        return renderChatHistorySkeleton();
    }
  };

  return <div className="skeleton-loader">{renderSkeleton()}</div>;
};

export default SkeletonLoader;
