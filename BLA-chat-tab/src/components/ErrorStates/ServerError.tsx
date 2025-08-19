import React from "react";
import { ServerErrorProps } from "./types";
import { getUserFriendlyMessage } from "./utils";
import "./ErrorStates.css";

const ServerError: React.FC<ServerErrorProps> = ({
  error,
  onRetry,
  onReport,
}) => {
  const message = getUserFriendlyMessage(error);

  return (
    <div className="error-state server-error">
      <div className="error-state-content">
        <div className="error-state-icon">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
              fill="#dc3545"
            />
          </svg>
        </div>

        <div className="error-state-text">
          <h2 className="error-state-title">Server Error</h2>
          <p className="error-state-message">{message}</p>

          {error.code && (
            <p className="error-state-code">Error Code: {error.code}</p>
          )}
        </div>

        <div className="error-state-actions">
          {error.retryable && onRetry && (
            <button className="error-state-button primary" onClick={onRetry}>
              Try Again
            </button>
          )}

          {onReport && (
            <button className="error-state-button secondary" onClick={onReport}>
              Report Issue
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServerError;

