import React from "react";
import { LoadingStateProps } from "./types";
import "./ErrorStates.css";

const LoadingState: React.FC<LoadingStateProps> = ({
  message = "Loading...",
  size = "medium",
  variant = "spinner",
}) => {
  const renderSpinner = () => (
    <div className={`loading-spinner ${size}`}>
      <div className="spinner-ring"></div>
    </div>
  );

  const renderDots = () => (
    <div className={`loading-dots ${size}`}>
      <div className="dot"></div>
      <div className="dot"></div>
      <div className="dot"></div>
    </div>
  );

  const renderSkeleton = () => (
    <div className={`loading-skeleton ${size}`}>
      <div className="skeleton-line"></div>
      <div className="skeleton-line"></div>
      <div className="skeleton-line"></div>
    </div>
  );

  const renderLoader = () => {
    switch (variant) {
      case "spinner":
        return renderSpinner();
      case "dots":
        return renderDots();
      case "skeleton":
        return renderSkeleton();
      default:
        return renderSpinner();
    }
  };

  return (
    <div className="loading-state">
      <div className="loading-content">
        {renderLoader()}
        {message && <p className="loading-message">{message}</p>}
      </div>
    </div>
  );
};

export default LoadingState;

