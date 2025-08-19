import React from "react";
import { ApiErrorProps } from "./types";
import { getUserFriendlyMessage } from "./utils";
import "./ErrorStates.css";

const ApiError: React.FC<ApiErrorProps> = ({
  statusCode,
  message,
  onRetry,
  onContactSupport,
}) => {
  const getStatusMessage = (code?: number) => {
    switch (code) {
      case 400:
        return "Bad Request";
      case 401:
        return "Unauthorized";
      case 403:
        return "Forbidden";
      case 404:
        return "Not Found";
      case 429:
        return "Too Many Requests";
      case 500:
        return "Internal Server Error";
      case 502:
        return "Bad Gateway";
      case 503:
        return "Service Unavailable";
      default:
        return "API Error";
    }
  };

  const displayMessage = message || getUserFriendlyMessage({ type: "api" });

  return (
    <div className="error-state api-error">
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
              fill="#f44336"
            />
          </svg>
        </div>

        <div className="error-state-text">
          <h2 className="error-state-title">{getStatusMessage(statusCode)}</h2>
          <p className="error-state-message">{displayMessage}</p>

          {statusCode && (
            <p className="error-state-code">Status Code: {statusCode}</p>
          )}
        </div>

        <div className="error-state-actions">
          {onRetry && (
            <button className="error-state-button primary" onClick={onRetry}>
              Try Again
            </button>
          )}

          {onContactSupport && (
            <button
              className="error-state-button secondary"
              onClick={onContactSupport}
            >
              Contact Support
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApiError;

