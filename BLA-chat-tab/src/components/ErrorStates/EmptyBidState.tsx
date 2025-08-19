import React from "react";
import { EmptyStateProps } from "./types";
import "./ErrorStates.css";

const EmptyBidState: React.FC<EmptyStateProps> = ({
  title = "No bid estimations yet",
  description = "Start by uploading client documents to generate your first bid estimation.",
  icon = "Bid_Esitmation_Ai_logo.svg",
  action,
}) => {
  return (
    <div className="empty-state empty-bid-state">
      <div className="empty-state-content">
        <div className="empty-state-icon">
          <img src={icon} alt="Bid Estimation" className="empty-state-image" />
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

export default EmptyBidState;

