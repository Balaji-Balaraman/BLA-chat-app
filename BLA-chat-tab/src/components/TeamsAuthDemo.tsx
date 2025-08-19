import React, { useState } from "react";
import { useTeamsAuth } from "../hooks/useTeamsAuth";
import {
  Button,
  Card,
  Text,
  Spinner,
  Divider,
} from "@fluentui/react-components";

/**
 * Demo component showing how to use Teams authentication
 */
const TeamsAuthDemo: React.FC = () => {
  const {
    isLoading,
    error,
    isAuthenticated,
    getAuthToken,
    getUserInfo,
    checkAuth,
    getGraphAuthToken,
    clearError,
  } = useTeamsAuth();

  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [authStatus, setAuthStatus] = useState<boolean | null>(null);

  // Get basic auth token
  const handleGetToken = async () => {
    const token = await getAuthToken();
    if (token) {
      setTokenInfo({
        token: token.token.substring(0, 50) + "...",
        expiresOn: token.expiresOn.toISOString(),
        scopes: token.scopes,
      });
    }
  };

  // Get user info
  const handleGetUserInfo = async () => {
    const user = await getUserInfo();
    if (user) {
      setUserInfo(user);
    }
  };

  // Check authentication status
  const handleCheckAuth = async () => {
    const status = await checkAuth();
    setAuthStatus(status);
  };

  // Get Microsoft Graph token
  const handleGetGraphToken = async () => {
    const token = await getGraphAuthToken();
    if (token) {
      setTokenInfo({
        token: token.substring(0, 50) + "...",
        type: "Microsoft Graph Token",
        scopes: ["User.Read", "Mail.Read", "Files.Read"],
      });
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <Card>
        <div style={{ padding: "20px" }}>
          <Text size={600} weight="semibold">
            Teams Authentication Demo
          </Text>

          <Divider style={{ margin: "16px 0" }} />

          {/* Authentication Status */}
          <div style={{ marginBottom: "20px" }}>
            <Text weight="semibold">Authentication Status:</Text>
            <div
              style={{
                padding: "8px 12px",
                backgroundColor: isAuthenticated ? "#d4edda" : "#f8d7da",
                borderRadius: "4px",
                marginTop: "8px",
              }}
            >
              <Text>
                {isAuthenticated ? "✅ Authenticated" : "❌ Not Authenticated"}
              </Text>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div
              style={{
                padding: "12px",
                backgroundColor: "#f8d7da",
                borderRadius: "4px",
                marginBottom: "20px",
              }}
            >
              <Text style={{ color: "#721c24" }}>
                <strong>Error:</strong> {error}
              </Text>
              <Button
                appearance="subtle"
                size="small"
                onClick={clearError}
                style={{ marginLeft: "12px" }}
              >
                Clear Error
              </Button>
            </div>
          )}

          {/* Action Buttons */}
          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "20px",
            }}
          >
            <Button
              appearance="primary"
              onClick={handleGetToken}
              disabled={isLoading || !isAuthenticated}
            >
              Get Auth Token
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
              onClick={handleCheckAuth}
              disabled={isLoading}
            >
              Check Auth Status
            </Button>

            <Button
              appearance="primary"
              onClick={handleGetGraphToken}
              disabled={isLoading || !isAuthenticated}
            >
              Get Graph Token
            </Button>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div style={{ textAlign: "center", margin: "20px 0" }}>
              <Spinner size="medium" />
              <Text>Loading...</Text>
            </div>
          )}

          {/* Token Information Display */}
          {tokenInfo && (
            <Card style={{ marginTop: "16px" }}>
              <div style={{ padding: "16px" }}>
                <Text weight="semibold">Token Information:</Text>
                <pre
                  style={{
                    backgroundColor: "#f8f9fa",
                    padding: "12px",
                    borderRadius: "4px",
                    fontSize: "12px",
                    overflow: "auto",
                  }}
                >
                  {JSON.stringify(tokenInfo, null, 2)}
                </pre>
              </div>
            </Card>
          )}

          {/* User Information Display */}
          {userInfo && (
            <Card style={{ marginTop: "16px" }}>
              <div style={{ padding: "16px" }}>
                <Text weight="semibold">User Information:</Text>
                <div style={{ marginTop: "8px" }}>
                  <Text>
                    <strong>Name:</strong> {userInfo.displayName}
                  </Text>
                  <br />
                  <Text>
                    <strong>Email:</strong> {userInfo.email}
                  </Text>
                  <br />
                  <Text>
                    <strong>Object ID:</strong> {userInfo.objectId}
                  </Text>
                  <br />
                  <Text>
                    <strong>Tenant ID:</strong> {userInfo.tenantId}
                  </Text>
                </div>
              </div>
            </Card>
          )}

          {/* Authentication Status Display */}
          {authStatus !== null && (
            <Card style={{ marginTop: "16px" }}>
              <div style={{ padding: "16px" }}>
                <Text weight="semibold">Authentication Check Result:</Text>
                <div
                  style={{
                    padding: "8px 12px",
                    backgroundColor: authStatus ? "#d4edda" : "#f8d7da",
                    borderRadius: "4px",
                    marginTop: "8px",
                  }}
                >
                  <Text>
                    {authStatus
                      ? "✅ User is authenticated"
                      : "❌ User is not authenticated"}
                  </Text>
                </div>
              </div>
            </Card>
          )}
        </div>
      </Card>
    </div>
  );
};

export default TeamsAuthDemo;

