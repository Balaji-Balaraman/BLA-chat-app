import React from "react";
import { FileUploadErrorProps } from "./types";
import "./ErrorStates.css";

const FileUploadError: React.FC<FileUploadErrorProps> = ({
  fileName,
  errorType,
  onRetry,
  onRemove,
  customMessage,
}) => {
  const getErrorMessage = () => {
    // If custom message is provided, use it instead of predefined messages
    if (customMessage) {
      return customMessage;
    }

    switch (errorType) {
      case "size":
        return "File size exceeds the maximum limit.";
      case "format":
        return "File format is not supported. Please use .eml or .pdf files.";
      case "network":
        return "Network error occurred while uploading.";
      case "server":
        return "Server error occurred while uploading.";
      default:
        return "An error occurred while uploading the file.";
    }
  };

  const getErrorIcon = () => {
    switch (errorType) {
      case "size":
        return (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
              fill="#ff9800"
            />
          </svg>
        );
      case "format":
        return (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"
              fill="#f44336"
            />
          </svg>
        );
      default:
        return (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
              fill="#f44336"
            />
          </svg>
        );
    }
  };

  return (
    <div className="file-upload-error">
      <div className="file-upload-error-content">
        <div className="file-upload-error-icon">{getErrorIcon()}</div>

        <div className="file-upload-error-text">
          {fileName && <p className="file-upload-error-filename">{fileName}</p>}
          <p className="file-upload-error-message">{getErrorMessage()}</p>
        </div>

        <div className="file-upload-error-actions">
          {onRetry && (
            <button
              className="file-upload-error-button retry"
              onClick={onRetry}
            >
              Retry
            </button>
          )}

          {onRemove && (
            <button
              className="file-upload-error-button remove"
              onClick={onRemove}
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUploadError;
