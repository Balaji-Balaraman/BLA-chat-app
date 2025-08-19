import React, { useState } from "react";
import { useTeamsAuth } from "../hooks/useTeamsAuth";
import { Button, Text, Card } from "@fluentui/react-components";

/**
 * Simple example showing how to use Teams authentication in your components
 */
const TeamsAuthExample: React.FC = () => {
  const {
    getAuthToken,
    getUserInfo,
    getResourceAuthToken,
    isAuthenticated,
    isLoading,
    error,
    clearError,
  } = useTeamsAuth();
  const [token, setToken] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [tokenClaims, setTokenClaims] = useState<any>(null);
  const [debugInfo, setDebugInfo] = useState<string>("");
  const [copyStatus, setCopyStatus] = useState<string>("");
  const [copyClientIdStatus, setCopyClientIdStatus] = useState<string>("");

  // Get client ID from environment variables
  const clientId = import.meta.env.VITE_CLIENT_ID || "Not configured";

  // Example: Get token for API calls
  const handleGetTokenForAPI = async () => {
    try {
      clearError();
      setDebugInfo("Attempting to get auth token...");

      const tokenInfo = await getAuthToken(["User.Read"]);
      if (tokenInfo) {
        setToken(tokenInfo.token);
        setTokenClaims(tokenInfo.claims);
        setDebugInfo(
          `Token obtained successfully! Expires: ${tokenInfo.expiresOn.toLocaleString()}`
        );
        console.log(
          "Token obtained for API calls:",
          tokenInfo.token.substring(0, 50) + "..."
        );
        console.log("Token claims:", tokenInfo.claims);
      }
    } catch (err) {
      console.error("Failed to get token:", err);
      setDebugInfo(
        `Failed to get token: ${
          err instanceof Error ? err.message : "Unknown error"
        }`
      );
    }
  };

  // Example: Get user info for personalization
  const handleGetUserInfo = async () => {
    try {
      clearError();
      setDebugInfo("Getting user info...");

      const userInfo = await getUserInfo();
      if (userInfo) {
        setUserEmail(userInfo.email);
        setDebugInfo(
          `User info obtained: ${userInfo.displayName} (${userInfo.email})`
        );
        console.log("User info obtained:", userInfo);
      }
    } catch (err) {
      console.error("Failed to get user info:", err);
      setDebugInfo(
        `Failed to get user info: ${
          err instanceof Error ? err.message : "Unknown error"
        }`
      );
    }
  };

  // Copy bearer token to clipboard
  const handleCopyBearerToken = async () => {
    if (!token) {
      setCopyStatus("No token available to copy");
      setTimeout(() => setCopyStatus(""), 3000);
      return;
    }

    try {
      const bearerToken = `Bearer ${token}`;
      await navigator.clipboard.writeText(bearerToken);
      setCopyStatus("Bearer token copied to clipboard!");
      console.log("Bearer token copied:", bearerToken.substring(0, 50) + "...");

      // Clear status after 3 seconds
      setTimeout(() => setCopyStatus(""), 3000);
    } catch (err) {
      console.error("Failed to copy token:", err);
      setCopyStatus("Failed to copy token to clipboard");
      setTimeout(() => setCopyStatus(""), 3000);
    }
  };

  // Copy client ID to clipboard
  const handleCopyClientId = async () => {
    if (!clientId || clientId === "Not configured") {
      setCopyClientIdStatus("Client ID not configured");
      setTimeout(() => setCopyClientIdStatus(""), 3000);
      return;
    }

    try {
      await navigator.clipboard.writeText(clientId);
      setCopyClientIdStatus("Client ID copied to clipboard!");
      console.log("Client ID copied:", clientId);

      // Clear status after 3 seconds
      setTimeout(() => setCopyClientIdStatus(""), 3000);
    } catch (err) {
      console.error("Failed to copy client ID:", err);
      setCopyClientIdStatus("Failed to copy client ID to clipboard");
      setTimeout(() => setCopyClientIdStatus(""), 3000);
    }
  };

  // Get token for app's client ID as audience (not Graph API)
  const handleGetTokenForApp = async () => {
    try {
      clearError();
      setDebugInfo("Getting token for app's client ID as audience...");

      // Use the app's client ID as the resource/audience
      const appToken = await getResourceAuthToken(clientId, ["User.Read"]);
      if (appToken) {
        setToken(appToken);
        setDebugInfo(
          `Token for app's client ID obtained successfully! This token has 'aud': '${clientId}'`
        );
        console.log(
          "Token for app's client ID obtained:",
          appToken.substring(0, 50) + "..."
        );
        
        // Decode and display claims
        const claims = decodeJWT(appToken);
        setTokenClaims(claims);
        console.log("Token claims:", claims);
      }
    } catch (err) {
      console.error("Failed to get token for app's client ID:", err);
      setDebugInfo(
        `Failed to get token for app's client ID: ${
          err instanceof Error ? err.message : "Unknown error"
        }`
      );
    }
  };

  // Helper function to decode JWT
  const decodeJWT = (token: string): any => {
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
  };

  // Clear debug info
  const handleClearDebug = () => {
    setDebugInfo("");
    clearError();
    setCopyStatus("");
    setCopyClientIdStatus("");
  };

  // Example: Use token in API call
  const handleCallAPIWithToken = async () => {
    if (!token) {
      alert("Please get a token first!");
      return;
    }

    try {
      setDebugInfo("Calling Microsoft Graph API...");

      // Example API call using the token
      const response = await fetch("https://graph.microsoft.com/v1.0/me", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("API call successful:", data);
        setDebugInfo(`API call successful! User: ${data.displayName}`);
        alert("API call successful! Check console for details.");
      } else {
        console.error("API call failed:", response.status, response.statusText);
        setDebugInfo(
          `API call failed: ${response.status} ${response.statusText}`
        );
        alert("API call failed! Check console for details.");
      }
    } catch (err) {
      console.error("API call error:", err);
      setDebugInfo(
        `API call error: ${
          err instanceof Error ? err.message : "Unknown error"
        }`
      );
      alert("API call error! Check console for details.");
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <Card>
        <div style={{ padding: "20px" }}>
          <Text size={600} weight="semibold">
            Teams Auth Integration Example
          </Text>

          <div style={{ marginTop: "16px" }}>
            <Text weight="semibold">Status: </Text>
            <Text style={{ color: isAuthenticated ? "green" : "red" }}>
              {isAuthenticated ? "✅ Authenticated" : "❌ Not Authenticated"}
            </Text>
          </div>

          {error && (
            <div
              style={{
                padding: "12px",
                backgroundColor: "#f8d7da",
                borderRadius: "4px",
                marginTop: "16px",
              }}
            >
              <Text style={{ color: "#721c24" }}>
                <strong>Error:</strong> {error}
              </Text>
            </div>
          )}

          {debugInfo && (
            <div
              style={{
                padding: "12px",
                backgroundColor: "#d1ecf1",
                borderRadius: "4px",
                marginTop: "16px",
              }}
            >
              <Text style={{ color: "#0c5460" }}>
                <strong>Debug:</strong> {debugInfo}
              </Text>
            </div>
          )}

          {copyStatus && (
            <div
              style={{
                padding: "12px",
                backgroundColor: copyStatus.includes("Failed")
                  ? "#f8d7da"
                  : "#d4edda",
                borderRadius: "4px",
                marginTop: "16px",
              }}
            >
              <Text
                style={{
                  color: copyStatus.includes("Failed") ? "#721c24" : "#155724",
                }}
              >
                <strong>Copy Status:</strong> {copyStatus}
              </Text>
            </div>
          )}

          {copyClientIdStatus && (
            <div
              style={{
                padding: "12px",
                backgroundColor: copyClientIdStatus.includes("Failed")
                  ? "#f8d7da"
                  : "#d4edda",
                borderRadius: "4px",
                marginTop: "16px",
              }}
            >
              <Text
                style={{
                  color: copyClientIdStatus.includes("Failed")
                    ? "#721c24"
                    : "#155724",
                }}
              >
                <strong>Copy Client ID Status:</strong> {copyClientIdStatus}
              </Text>
            </div>
          )}

          <div style={{ marginTop: "16px" }}>
            <Text size={200} style={{ color: "#6c757d" }}>
              <strong>Note:</strong> Use "Get Token for App's Client ID" to get a token with your app's client ID as the audience (aud) instead of Microsoft Graph API. This is the token your backend team needs.
            </Text>
          </div>

          <div
            style={{
              marginTop: "20px",
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <Button
              appearance="primary"
              onClick={handleGetTokenForAPI}
              disabled={isLoading || !isAuthenticated}
            >
              Get Auth Token
            </Button>

            <Button
              appearance="primary"
              onClick={handleGetTokenForApp}
              disabled={isLoading || !isAuthenticated}
            >
              Get Token for App's Client ID
            </Button>

            <Button
              appearance="primary"
              onClick={handleGetUserInfo}
              disabled={isLoading || !isAuthenticated}
            >
              Get User Info
            </Button>

            <Button
              appearance="primary"
              onClick={handleCallAPIWithToken}
              disabled={isLoading || !token}
            >
              Call API with Token
            </Button>

            <Button
              appearance="outline"
              onClick={handleCopyBearerToken}
              disabled={!token}
            >
              📋 Copy Bearer Token
            </Button>

            <Button
              appearance="outline"
              onClick={handleCopyClientId}
              disabled={clientId === "Not configured"}
            >
              📋 Copy Client ID
            </Button>

            <Button appearance="outline" onClick={handleClearDebug}>
              Clear Debug
            </Button>
          </div>

          {isLoading && (
            <div style={{ marginTop: "16px", textAlign: "center" }}>
              <Text>Loading...</Text>
            </div>
          )}

          {token && (
            <div style={{ marginTop: "16px" }}>
              <Text weight="semibold">Token (first 50 chars): </Text>
              <Text style={{ fontFamily: "monospace", fontSize: "12px" }}>
                {token.substring(0, 50)}...
              </Text>

              <div style={{ marginTop: "8px" }}>
                <Text weight="semibold">Bearer Token (first 60 chars): </Text>
                <Text style={{ fontFamily: "monospace", fontSize: "12px" }}>
                  Bearer {token.substring(0, 50)}...
                </Text>
              </div>

              {tokenClaims && tokenClaims.aud && (
                <div style={{ marginTop: "8px" }}>
                  <Text weight="semibold">Token Audience (aud): </Text>
                  <Text 
                    style={{ 
                      fontFamily: "monospace", 
                      fontSize: "12px",
                      color: tokenClaims.aud === clientId ? "#28a745" : "#dc3545"
                    }}
                  >
                    {tokenClaims.aud}
                    {tokenClaims.aud === clientId && " ✅ (Your App's Client ID)"}
                    {tokenClaims.aud === "00000003-0000-0000-c000-000000000000" && " ❌ (Microsoft Graph API)"}
                  </Text>
                </div>
              )}
            </div>
          )}

          {userEmail && (
            <div style={{ marginTop: "16px" }}>
              <Text weight="semibold">User Email: </Text>
              <Text>{userEmail}</Text>
            </div>
          )}

          {/* Client ID Section for Backend Team */}
          <div style={{ marginTop: "16px" }}>
            <Text weight="semibold">Client ID (for Backend Team): </Text>
            <div
              style={{
                backgroundColor: "#f8f9fa",
                padding: "8px",
                borderRadius: "4px",
                fontFamily: "monospace",
                fontSize: "12px",
                marginTop: "4px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span style={{ flex: 1, wordBreak: "break-all" }}>
                {clientId}
              </span>
              {clientId !== "Not configured" && (
                <Button
                  size="small"
                  appearance="subtle"
                  onClick={handleCopyClientId}
                  style={{ minWidth: "auto", padding: "4px 8px" }}
                >
                  📋
                </Button>
              )}
            </div>
            <Text size={200} style={{ color: "#6c757d", marginTop: "4px" }}>
              Share this Client ID with your backend team for notification
              implementation
            </Text>
          </div>

          {tokenClaims && (
            <div style={{ marginTop: "16px" }}>
              <Text weight="semibold">Token Claims: </Text>
              <div
                style={{
                  backgroundColor: "#f8f9fa",
                  padding: "8px",
                  borderRadius: "4px",
                  fontFamily: "monospace",
                  fontSize: "12px",
                  maxHeight: "200px",
                  overflow: "auto",
                }}
              >
                <pre>{JSON.stringify(tokenClaims, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default TeamsAuthExample;
