/**
 * Error and Empty State Types
 */

export type ErrorType =
  | "network"
  | "server"
  | "api"
  | "auth"
  | "file_upload"
  | "validation"
  | "unknown";

export type ErrorSeverity = "low" | "medium" | "high" | "critical";

export interface ErrorState {
  type: ErrorType;
  message: string;
  code?: string;
  severity: ErrorSeverity;
  timestamp: string;
  retryable: boolean;
  details?: Record<string, any>;
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  variant?:
    | "default"
    | "welcome"
    | "search"
    | "history"
    | "no_messages"
    | "no_chats";
}

export interface LoadingStateProps {
  message?: string;
  size?: "small" | "medium" | "large";
  variant?: "spinner" | "skeleton" | "dots";
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error?: Error; resetError: () => void }>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export interface ServerErrorProps {
  error: ErrorState;
  onRetry?: () => void;
  onReport?: () => void;
}

export interface NetworkErrorProps {
  onRetry: () => void;
  onOfflineMode?: () => void;
}

export interface ApiErrorProps {
  statusCode?: number;
  message?: string;
  onRetry?: () => void;
  onContactSupport?: () => void;
}

export interface AuthErrorProps {
  onLogin?: () => void;
  onRefresh?: () => void;
}

export interface FileUploadErrorProps {
  fileName?: string;
  errorType: "size" | "format" | "network" | "server";
  onRetry?: () => void;
  onRemove?: () => void;
  customMessage?: string;
}
