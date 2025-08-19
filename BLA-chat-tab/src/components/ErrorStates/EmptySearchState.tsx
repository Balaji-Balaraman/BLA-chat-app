import React from "react";
import { EmptyStateProps } from "./types";
import "./ErrorStates.css";

const EmptySearchState: React.FC<EmptyStateProps> = ({
  title = "No results found",
  description = "Try adjusting your search terms or filters.",
  icon = "search-icon.svg",
  action,
}) => {
  return (
    <div className="empty-state empty-search-state">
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
              d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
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

export default EmptySearchState;

