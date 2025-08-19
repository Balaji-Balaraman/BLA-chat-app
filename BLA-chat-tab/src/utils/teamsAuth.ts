import { TeamsUserCredential } from "@microsoft/teamsfx";

/**
 * Teams Authentication Token Utility
 * Provides functions to get and manage Teams authentication tokens
 */

/**
 * Decode a JWT token to extract claims
 * @param token - The JWT token string
 * @returns The decoded claims object
 */
function decodeJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

export interface TeamsTokenInfo {
  token: string;
  expiresOn: Date;
  scopes: string[];
  claims?: any;
}

export interface TeamsUserInfo {
  displayName: string;
  email: string;
  objectId: string;
  tenantId: string;
}

/**
 * Get the current Teams authentication token
 * @param teamsUserCredential - The Teams user credential from context
 * @param scopes - Array of permission scopes (default: ["User.Read"])
 * @returns Promise<TeamsTokenInfo> - Token information including the token string
 */
export async function getTeamsAuthToken(
  teamsUserCredential: TeamsUserCredential,
  scopes: string[] = ["User.Read"]
): Promise<TeamsTokenInfo> {
  try {
    // Get the access token for the specified scopes
    const tokenResponse = await teamsUserCredential.getToken(scopes);

    if (!tokenResponse) {
      throw new Error("Failed to get authentication token");
    }

    return {
      token: tokenResponse.token,
      expiresOn: new Date(tokenResponse.expiresOn),
      scopes: scopes,
      claims: decodeJWT(tokenResponse.token),
    };
  } catch (error) {
    console.error("Error getting Teams auth token:", error);
    throw new Error(
      `Authentication failed: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

/**
 * Get the current user information from Teams
 * @param teamsUserCredential - The Teams user credential from context
 * @returns Promise<TeamsUserInfo> - User information
 */
export async function getTeamsUserInfo(
  teamsUserCredential: TeamsUserCredential
): Promise<TeamsUserInfo> {
  try {
    const userInfo = await teamsUserCredential.getUserInfo();

    if (!userInfo) {
      throw new Error("Failed to get user information");
    }

    return {
      displayName: userInfo.displayName || "Unknown User",
      email: userInfo.email || "",
      objectId: userInfo.objectId || "",
      tenantId: userInfo.tenantId || "",
    };
  } catch (error) {
    console.error("Error getting Teams user info:", error);
    throw new Error(
      `Failed to get user info: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

/**
 * Check if the current user is authenticated
 * @param teamsUserCredential - The Teams user credential from context
 * @returns Promise<boolean> - True if authenticated, false otherwise
 */
export async function isAuthenticated(
  teamsUserCredential: TeamsUserCredential
): Promise<boolean> {
  try {
    const tokenResponse = await teamsUserCredential.getToken(["User.Read"]);
    return !!tokenResponse && !!tokenResponse.token;
  } catch (error) {
    return false;
  }
}

/**
 * Get a token for Microsoft Graph API
 * @param teamsUserCredential - The Teams user credential from context
 * @returns Promise<string> - The access token for Microsoft Graph
 */
export async function getGraphToken(
  teamsUserCredential: TeamsUserCredential
): Promise<string> {
  try {
    const tokenResponse = await teamsUserCredential.getToken([
      "User.Read",
      "Mail.Read",
      "Files.Read",
    ]);

    if (!tokenResponse) {
      throw new Error("Failed to get Microsoft Graph token");
    }

    return tokenResponse.token;
  } catch (error) {
    console.error("Error getting Graph token:", error);
    throw new Error(
      `Failed to get Graph token: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

/**
 * Get a token for a specific resource/API
 * @param teamsUserCredential - The Teams user credential from context
 * @param resource - The resource identifier (e.g., "https://graph.microsoft.com")
 * @param scopes - Array of permission scopes
 * @returns Promise<string> - The access token
 */
export async function getResourceToken(
  teamsUserCredential: TeamsUserCredential,
  resource: string,
  scopes: string[] = []
): Promise<string> {
  try {
    // For resource-specific tokens, we might need to use different scopes
    const tokenScopes = scopes.length > 0 ? scopes : ["User.Read"];
    const tokenResponse = await teamsUserCredential.getToken(tokenScopes);

    if (!tokenResponse) {
      throw new Error(`Failed to get token for resource: ${resource}`);
    }

    return tokenResponse.token;
  } catch (error) {
    console.error(`Error getting token for resource ${resource}:`, error);
    throw new Error(
      `Failed to get resource token: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}
