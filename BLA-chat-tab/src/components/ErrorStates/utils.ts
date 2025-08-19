/**
 * Error and Empty State Utilities
 */

import { ErrorState, ErrorType, ErrorSeverity } from "./types";

/**
 * Create an error state object
 */
export function createErrorState(
  type: ErrorType,
  message: string,
  options: {
    code?: string;
    severity?: ErrorSeverity;
    retryable?: boolean;
    details?: Record<string, any>;
  } = {}
): ErrorState {
  return {
    type,
    message,
    code: options.code,
    severity: options.severity || "medium",
    timestamp: new Date().toISOString(),
    retryable: options.retryable ?? true,
    details: options.details,
  };
}

/**
 * Determine error type from error object
 */
export function getErrorType(error: any): ErrorType {
  if (
    error?.message?.includes("Network Error") ||
    error?.code === "NETWORK_ERROR"
  ) {
    return "network";
  }

  if (error?.response?.status >= 500) {
    return "server";
  }

  if (error?.response?.status >= 400 && error?.response?.status < 500) {
    return "api";
  }

  if (
    error?.message?.includes("unauthorized") ||
    error?.response?.status === 401
  ) {
    return "auth";
  }

  if (error?.message?.includes("file") || error?.message?.includes("upload")) {
    return "file_upload";
  }

  return "unknown";
}

/**
 * Get error severity based on error type and context
 */
export function getErrorSeverity(error: any): ErrorSeverity {
  const type = getErrorType(error);

  switch (type) {
    case "network":
      return "medium";
    case "server":
      return "high";
    case "auth":
      return "high";
    case "api":
      return "medium";
    case "file_upload":
      return "low";
    default:
      return "medium";
  }
}

/**
 * Format error message for display
 */
export function formatErrorMessage(error: any): string {
  if (typeof error === "string") {
    return error;
  }

  if (error?.message) {
    return error.message;
  }

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  return "An unexpected error occurred. Please try again.";
}

/**
 * Check if error is retryable
 */
export function isRetryableError(error: any): boolean {
  const type = getErrorType(error);

  // Network errors are usually retryable
  if (type === "network") {
    return true;
  }

  // Server errors (5xx) are usually retryable
  if (type === "server") {
    return true;
  }

  // Auth errors are not retryable without user action
  if (type === "auth") {
    return false;
  }

  // API errors (4xx) are usually not retryable
  if (type === "api") {
    return false;
  }

  return false;
}

/**
 * Log error for debugging
 */
export function logError(error: any, context?: string): void {
  const errorInfo = {
    message: formatErrorMessage(error),
    type: getErrorType(error),
    severity: getErrorSeverity(error),
    context,
    timestamp: new Date().toISOString(),
    stack: error?.stack,
    details: error?.response?.data || error?.details,
  };

  console.error("Application Error:", errorInfo);

  // In production, you might want to send this to an error tracking service
  // like Sentry, LogRocket, etc.
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyMessage(error: any): string {
  const type = getErrorType(error);

  switch (type) {
    case "network":
      return "Connection lost. Please check your internet connection and try again.";
    case "server":
      return "Server is temporarily unavailable. Please try again in a few moments.";
    case "auth":
      return "Your session has expired. Please log in again.";
    case "api":
      return "Unable to complete your request. Please try again.";
    case "file_upload":
      return "Unable to upload file. Please check the file format and size.";
    default:
      return "Something went wrong. Please try again.";
  }
}

/**
 * Get retry delay based on error type and attempt count
 */
export function getRetryDelay(
  errorType: ErrorType,
  attemptCount: number
): number {
  const baseDelay = 1000; // 1 second

  switch (errorType) {
    case "network":
      return baseDelay * Math.pow(2, Math.min(attemptCount, 3)); // Exponential backoff, max 8 seconds
    case "server":
      return baseDelay * Math.pow(2, Math.min(attemptCount, 2)); // Exponential backoff, max 4 seconds
    default:
      return baseDelay;
  }
}

