/**
 * Security utilities for input validation, sanitization, and security checks
 */

// Input validation patterns
const VALIDATION_PATTERNS = {
  SESSION_ID: /^[a-zA-Z0-9-_]{1,50}$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  ALPHANUMERIC: /^[a-zA-Z0-9\s-_]+$/,
  NUMERIC: /^[0-9]+$/,
  ALPHA: /^[a-zA-Z\s]+$/,
};

// File security configurations
const FILE_SECURITY = {
  ALLOWED_MIME_TYPES: {
    "message/rfc822": [".eml"],
    "application/pdf": [".pdf"],
    "text/plain": [".eml"], // Allow .eml files with text/plain MIME type
    "application/octet-stream": [".eml"], // Allow .eml files with generic MIME type
    "text/html": [".eml"], // Allow .eml files with HTML MIME type
  },
  MAX_FILE_SIZE: 2 * 1024 * 1024, // 2MB
  ALLOWED_EXTENSIONS: [".eml", ".pdf"], // Remove .txt since it's not used in business logic
};

/**
 * Sanitize input string to prevent XSS and injection attacks
 */
export const sanitizeInput = (
  input: string,
  maxLength: number = 1000
): string => {
  if (typeof input !== "string") return "";

  return input
    .replace(/[<>\"'&]/g, "") // Remove dangerous characters
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+=/gi, "") // Remove event handlers
    .trim()
    .substring(0, maxLength); // Limit length
};

/**
 * Validate session ID format and security
 */
export const validateSessionId = (sessionId: string): boolean => {
  if (!sessionId || typeof sessionId !== "string") return false;
  return VALIDATION_PATTERNS.SESSION_ID.test(sessionId);
};

/**
 * Validate UUID format
 */
export const validateUUID = (uuid: string): boolean => {
  if (!uuid || typeof uuid !== "string") return false;
  return VALIDATION_PATTERNS.UUID.test(uuid);
};

/**
 * Validate email format
 */
export const validateEmail = (email: string): boolean => {
  if (!email || typeof email !== "string") return false;
  return VALIDATION_PATTERNS.EMAIL.test(email);
};

/**
 * Validate alphanumeric input
 */
export const validateAlphanumeric = (input: string): boolean => {
  if (!input || typeof input !== "string") return false;
  return VALIDATION_PATTERNS.ALPHANUMERIC.test(input);
};

/**
 * Validate numeric input
 */
export const validateNumeric = (input: string): boolean => {
  if (!input || typeof input !== "string") return false;
  return VALIDATION_PATTERNS.NUMERIC.test(input);
};

/**
 * Validate alpha input
 */
export const validateAlpha = (input: string): boolean => {
  if (!input || typeof input !== "string") return false;
  return VALIDATION_PATTERNS.ALPHA.test(input);
};

/**
 * Secure localStorage operations with validation
 */
export class SecureStorage {
  private static validateKey(key: string): string | boolean {
    return key && typeof key === "string" && key.length <= 100;
  }

  static setItem(key: string, value: string): boolean {
    try {
      if (!this.validateKey(key)) {
        console.warn("Invalid localStorage key:", key);
        return false;
      }

      const sanitizedValue = sanitizeInput(value, 6000);
      localStorage.setItem(key, sanitizedValue);
      return true;
    } catch (error) {
      console.error("localStorage setItem failed:", error);
      return false;
    }
  }

  static getItem(key: string): string | null {
    try {
      if (!this.validateKey(key)) {
        return null;
      }

      const value = localStorage.getItem(key);
      return value ? sanitizeInput(value) : null;
    } catch (error) {
      console.error("localStorage getItem failed:", error);
      return null;
    }
  }

  static removeItem(key: string): boolean {
    try {
      if (!this.validateKey(key)) {
        return false;
      }

      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error("localStorage removeItem failed:", error);
      return false;
    }
  }
}

/**
 * File upload security validation
 */
export class FileSecurityValidator {
  /**
   * Validate file type, size, and security
   */
  static validateFile(file: File): { isValid: boolean; error?: string } {
    try {
      // Check file size
      if (file.size > FILE_SECURITY.MAX_FILE_SIZE) {
        return {
          isValid: false,
          error: `File size exceeds maximum limit of ${
            FILE_SECURITY.MAX_FILE_SIZE / (1024 * 1024)
          }MB`,
        };
      }

      // Check file extension
      const extension = file.name.toLowerCase().split(".").pop();
      if (
        !extension ||
        !FILE_SECURITY.ALLOWED_EXTENSIONS.includes(`.${extension}`)
      ) {
        return {
          isValid: false,
          error: `File type not allowed. Allowed types: ${FILE_SECURITY.ALLOWED_EXTENSIONS.join(
            ", "
          )}. Detected extension: .${extension}`,
        };
      }

      // Check MIME type - be more flexible for EML files
      const allowedMimeTypes = Object.keys(FILE_SECURITY.ALLOWED_MIME_TYPES);
      const isEMLFile = file.name.toLowerCase().endsWith(".eml");

      // For EML files, be more permissive with MIME types
      if (isEMLFile) {
        // Allow common MIME types for EML files
        const allowedEMLMimeTypes = [
          "message/rfc822",
          "text/plain",
          "application/octet-stream",
          "text/html",
          "application/eml",
        ];

        if (!allowedEMLMimeTypes.includes(file.type) && file.type !== "") {
          // Log the MIME type for debugging but don't block EML files
          console.warn(
            `EML file has unexpected MIME type: ${file.type} for file: ${file.name}`
          );
        }
      } else if (!allowedMimeTypes.includes(file.type)) {
        // For non-EML files, maintain strict MIME type validation
        return {
          isValid: false,
          error: `MIME type not allowed. Allowed types: ${allowedMimeTypes.join(
            ", "
          )}`,
        };
      }

      // Validate file name
      if (!validateAlphanumeric(file.name.replace(/\.[^/.]+$/, ""))) {
        return {
          isValid: false,
          error: "File name contains invalid characters",
        };
      }

      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: "File validation failed",
      };
    }
  }

  /**
   * Get file extension from MIME type
   */
  static getExtensionFromMimeType(mimeType: string): string | null {
    const extensions =
      FILE_SECURITY.ALLOWED_MIME_TYPES[
        mimeType as keyof typeof FILE_SECURITY.ALLOWED_MIME_TYPES
      ];
    return extensions ? extensions[0] : null;
  }

  /**
   * Validate EML file specifically with more permissive MIME type checking
   */
  static validateEMLFile(file: File): { isValid: boolean; error?: string } {
    try {
      // Check file size
      if (file.size > FILE_SECURITY.MAX_FILE_SIZE) {
        return {
          isValid: false,
          error: `File size exceeds maximum limit of ${
            FILE_SECURITY.MAX_FILE_SIZE / (1024 * 1024)
          }MB`,
        };
      }

      // Check if it's actually an EML file
      if (!file.name.toLowerCase().endsWith(".eml")) {
        return {
          isValid: false,
          error: "File must have .eml extension",
        };
      }

      // Validate file name (without extension)
      if (!validateAlphanumeric(file.name.replace(/\.eml$/i, ""))) {
        return {
          isValid: false,
          error: "File name contains invalid characters",
        };
      }

      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: "EML file validation failed",
      };
    }
  }
}

/**
 * API response validation and sanitization
 */
export class ApiResponseValidator {
  /**
   * Validate API response structure
   */
  static validateResponse(response: any): { isValid: boolean; error?: string } {
    try {
      if (!response || typeof response !== "object") {
        return { isValid: false, error: "Invalid response format" };
      }

      if (response.status && response.status !== "success") {
        return { isValid: false, error: `API error: ${response.status}` };
      }

      return { isValid: true };
    } catch (error) {
      return { isValid: false, error: "Response validation failed" };
    }
  }

  /**
   * Sanitize API response data
   */
  static sanitizeResponse(data: any): any {
    if (typeof data === "string") {
      return sanitizeInput(data);
    }

    if (Array.isArray(data)) {
      return data.map((item) => this.sanitizeResponse(item));
    }

    if (data && typeof data === "object") {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(data)) {
        const sanitizedKey = sanitizeInput(key, 100);
        sanitized[sanitizedKey] = this.sanitizeResponse(value);
      }
      return sanitized;
    }

    return data;
  }
}

/**
 * Rate limiting utility
 */
export class RateLimiter {
  private attempts = new Map<string, number[]>();
  private maxAttempts: number;
  private timeWindow: number; // milliseconds

  constructor(maxAttempts: number = 10, timeWindow: number = 60000) {
    this.maxAttempts = maxAttempts;
    this.timeWindow = timeWindow;
  }

  /**
   * Check if request is allowed
   */
  canMakeRequest(identifier: string): boolean {
    try {
      const now = Date.now();
      const userAttempts = this.attempts.get(identifier) || [];
      const recentAttempts = userAttempts.filter(
        (time) => now - time < this.timeWindow
      );

      if (recentAttempts.length >= this.maxAttempts) {
        return false;
      }

      this.attempts.set(identifier, [...recentAttempts, now]);
      return true;
    } catch (error) {
      console.error("Rate limiting check failed:", error);
      return false; // Fail closed for security
    }
  }

  /**
   * Reset attempts for an identifier
   */
  resetAttempts(identifier: string): void {
    this.attempts.delete(identifier);
  }

  /**
   * Get remaining attempts
   */
  getRemainingAttempts(identifier: string): number {
    const now = Date.now();
    const userAttempts = this.attempts.get(identifier) || [];
    const recentAttempts = userAttempts.filter(
      (time) => now - time < this.timeWindow
    );
    return Math.max(0, this.maxAttempts - recentAttempts.length);
  }
}

/**
 * Secure logging utility (development only)
 */
export const secureLog = {
  info: (message: string, data?: any) => {
    if (process.env.NODE_ENV === "development") {
      console.log(`[INFO] ${message}`, data);
    }
  },

  warn: (message: string, data?: any) => {
    if (process.env.NODE_ENV === "development") {
      console.warn(`[WARN] ${message}`, data);
    }
  },

  error: (message: string, error?: any) => {
    if (process.env.NODE_ENV === "development") {
      console.error(`[ERROR] ${message}`, error);
    }
  },
};

/**
 * Sanitize error messages and stack traces
 */
export const sanitizeError = (
  error: Error
): { message: string; stack?: string } => {
  const sanitizedMessage = sanitizeInput(error.message, 500);

  let sanitizedStack: string | undefined;
  if (process.env.NODE_ENV === "development" && error.stack) {
    // Remove sensitive file paths and user information
    sanitizedStack = error.stack
      .split("\n")
      .map((line) => {
        // Remove file paths that might contain user information
        return line.replace(/at\s+.*?\(.*?\)/g, "at [REDACTED]");
      })
      .join("\n");
  }

  return {
    message: sanitizedMessage,
    stack: sanitizedStack,
  };
};
