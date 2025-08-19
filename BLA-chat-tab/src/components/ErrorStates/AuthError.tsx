import React from "react";
import { AuthErrorProps } from "./types";
import "./ErrorStates.css";

const AuthError: React.FC<AuthErrorProps> = ({ onLogin, onRefresh }) => {
  return (
    <div className="error-state auth-error">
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
              d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
              fill="#f44336"
            />
          </svg>
        </div>

        <div className="error-state-text">
          <h2 className="error-state-title">Authentication Required</h2>
          <p className="error-state-message">
            Your session has expired. Please log in again to continue.
          </p>
        </div>

        <div className="error-state-actions">
          {onLogin && (
            <button className="error-state-button primary" onClick={onLogin}>
              Log In
            </button>
          )}

          {onRefresh && (
            <button
              className="error-state-button secondary"
              onClick={onRefresh}
            >
              Refresh Session
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthError;

