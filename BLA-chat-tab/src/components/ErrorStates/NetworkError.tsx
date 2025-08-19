import React from "react";
import { NetworkErrorProps } from "./types";
import "./ErrorStates.css";

const NetworkError: React.FC<NetworkErrorProps> = ({
  onRetry,
  onOfflineMode,
}) => {
  return (
    <div className="error-state network-error">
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
              d="M24 8.98C20.93 5.9 16.69 4 12 4S3.07 5.9 0 8.98L12 21 24 8.98zM2.92 9.07C5.51 7.08 8.67 6 12 6s6.49 1.08 9.08 3.07l-9.08 9.08-9.08-9.08z"
              fill="#ff9800"
            />
          </svg>
        </div>

        <div className="error-state-text">
          <h2 className="error-state-title">Connection Lost</h2>
          <p className="error-state-message">
            Please check your internet connection and try again.
          </p>
        </div>

        <div className="error-state-actions">
          <button className="error-state-button primary" onClick={onRetry}>
            Try Again
          </button>

          {onOfflineMode && (
            <button
              className="error-state-button secondary"
              onClick={onOfflineMode}
            >
              Continue Offline
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NetworkError;

