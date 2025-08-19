import { useContext, useState, useCallback } from "react";
import { TeamsFxContext } from "../components/Context";
import {
  getTeamsAuthToken,
  getTeamsUserInfo,
  isAuthenticated,
  getGraphToken,
  getResourceToken,
  TeamsTokenInfo,
  TeamsUserInfo,
} from "../utils/teamsAuth";

/**
 * Custom hook for Teams authentication
 * Provides easy access to Teams auth functionality
 */
export function useTeamsAuth() {
  const { teamsUserCredential } = useContext(TeamsFxContext);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Get the current authentication token
   */
  const getAuthToken = useCallback(
    async (
      scopes: string[] = ["User.Read"]
    ): Promise<TeamsTokenInfo | null> => {
      if (!teamsUserCredential) {
        setError("Teams authentication not available");
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const tokenInfo = await getTeamsAuthToken(teamsUserCredential, scopes);
        return tokenInfo;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to get auth token";
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [teamsUserCredential]
  );

  /**
   * Get the current user information
   */
  const getUserInfo = useCallback(async (): Promise<TeamsUserInfo | null> => {
    if (!teamsUserCredential) {
      setError("Teams authentication not available");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const userInfo = await getTeamsUserInfo(teamsUserCredential);
      return userInfo;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to get user info";
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [teamsUserCredential]);

  /**
   * Check if the user is authenticated
   */
  const checkAuth = useCallback(async (): Promise<boolean> => {
    if (!teamsUserCredential) {
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const authenticated = await isAuthenticated(teamsUserCredential);
      return authenticated;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to check authentication";
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [teamsUserCredential]);

  /**
   * Get a Microsoft Graph token
   */
  const getGraphAuthToken = useCallback(async (): Promise<string | null> => {
    if (!teamsUserCredential) {
      setError("Teams authentication not available");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const token = await getGraphToken(teamsUserCredential);
      return token;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to get Graph token";
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [teamsUserCredential]);

  /**
   * Get a token for a specific resource
   */
  const getResourceAuthToken = useCallback(
    async (resource: string, scopes: string[] = []): Promise<string | null> => {
      if (!teamsUserCredential) {
        setError("Teams authentication not available");
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const token = await getResourceToken(
          teamsUserCredential,
          resource,
          scopes
        );
        return token;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to get resource token";
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [teamsUserCredential]
  );

  /**
   * Clear any error state
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    isLoading,
    error,
    isAuthenticated: !!teamsUserCredential,

    // Functions
    getAuthToken,
    getUserInfo,
    checkAuth,
    getGraphAuthToken,
    getResourceAuthToken,
    clearError,

    // Raw credential (for advanced usage)
    teamsUserCredential,
  };
}
