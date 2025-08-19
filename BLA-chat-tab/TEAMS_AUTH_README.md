# Teams Authentication Guide

This guide explains how to use Microsoft Teams authentication in your BLA chat tab application.

## 🏗️ Architecture Overview

Your project already has Teams authentication set up using:

- **Microsoft Teams Toolkit** - For app configuration and deployment
- **TeamsFX SDK** - For authentication and Teams integration
- **React Context** - For sharing authentication state across components

## 📁 Files Created

### 1. `src/utils/teamsAuth.ts`

Core utility functions for Teams authentication:

- `getTeamsAuthToken()` - Get authentication token
- `getTeamsUserInfo()` - Get user information
- `isAuthenticated()` - Check authentication status
- `getGraphToken()` - Get Microsoft Graph token
- `getResourceToken()` - Get token for specific resources

### 2. `src/hooks/useTeamsAuth.ts`

React hook for easy authentication usage:

- Provides loading states, error handling, and authentication status
- Wraps utility functions with React state management
- Easy to use in any component

### 3. `src/components/TeamsAuthDemo.tsx`

Full-featured demo component showing all authentication capabilities.

### 4. `src/components/TeamsAuthExample.tsx`

Simple example showing basic authentication usage.

## 🚀 How to Use

### Basic Usage in Components

```tsx
import { useTeamsAuth } from "../hooks/useTeamsAuth";

const MyComponent = () => {
  const { getAuthToken, getUserInfo, isAuthenticated, isLoading, error } =
    useTeamsAuth();

  const handleGetToken = async () => {
    const tokenInfo = await getAuthToken(["User.Read"]);
    if (tokenInfo) {
      console.log("Token:", tokenInfo.token);
      console.log("Expires:", tokenInfo.expiresOn);
      console.log("Scopes:", tokenInfo.scopes);
    }
  };

  return (
    <div>
      <p>Authenticated: {isAuthenticated ? "Yes" : "No"}</p>
      <button onClick={handleGetToken} disabled={!isAuthenticated}>
        Get Token
      </button>
      {isLoading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
    </div>
  );
};
```

### Getting Different Types of Tokens

#### 1. Basic Authentication Token

```tsx
const tokenInfo = await getAuthToken(["User.Read"]);
// Use tokenInfo.token for API calls
```

#### 2. Microsoft Graph Token

```tsx
const graphToken = await getGraphAuthToken();
// Use for Microsoft Graph API calls
```

#### 3. Custom Resource Token

```tsx
const resourceToken = await getResourceAuthToken("https://your-api.com", [
  "custom.scope",
]);
```

### Using Token in API Calls

```tsx
const handleApiCall = async () => {
  const tokenInfo = await getAuthToken(["User.Read"]);

  if (tokenInfo) {
    const response = await fetch("https://your-api.com/endpoint", {
      headers: {
        Authorization: `Bearer ${tokenInfo.token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    console.log("API Response:", data);
  }
};
```

## 🔐 Available Scopes

Common Microsoft Graph scopes:

- `User.Read` - Read user profile
- `Mail.Read` - Read user's email
- `Files.Read` - Read user's files
- `Calendars.Read` - Read user's calendar
- `Chat.Read` - Read Teams chats
- `Channel.ReadBasic.All` - Read basic channel info

## 📱 Integration Examples

### 1. Add to Your Tab Component

```tsx
// In src/components/Tab.tsx
import TeamsAuthDemo from "./TeamsAuthDemo";

// Add to your routes or main content
<TeamsAuthDemo />;
```

### 2. Use in ChatInput for Authenticated API Calls

```tsx
// In src/components/ChatSection/ChatInput.tsx
import { useTeamsAuth } from "../../hooks/useTeamsAuth";

const ChatInput = () => {
  const { getAuthToken, isAuthenticated } = useTeamsAuth();

  const handleSendWithAuth = async () => {
    if (isAuthenticated) {
      const tokenInfo = await getAuthToken(["User.Read"]);
      // Use token for authenticated API calls
    }
  };

  // ... rest of component
};
```

### 3. Personalize UI Based on User

```tsx
const { getUserInfo, isAuthenticated } = useTeamsAuth();
const [userName, setUserName] = useState("");

useEffect(() => {
  if (isAuthenticated) {
    getUserInfo().then((user) => {
      if (user) {
        setUserName(user.displayName);
      }
    });
  }
}, [isAuthenticated, getUserInfo]);

// Use userName in your UI
<h1>Welcome, {userName}!</h1>;
```

## 🛠️ Configuration

### Environment Variables

Make sure these are set in your `.env` file:

```env
VITE_CLIENT_ID=your_azure_app_client_id
VITE_START_LOGIN_PAGE_URL=your_login_page_url
```

### Azure App Registration

Your app needs these permissions in Azure AD:

- **Delegated permissions** for Microsoft Graph
- **User.Read** (minimum)
- **Additional scopes** as needed for your app

## 🔍 Troubleshooting

### Common Issues

1. **"Teams authentication not available"**

   - Check if `teamsUserCredential` is properly initialized
   - Verify Teams app is running in Teams environment

2. **Token acquisition fails**

   - Check Azure app permissions
   - Verify scopes are correctly configured
   - Check network connectivity

3. **User info not loading**
   - Ensure user has consented to permissions
   - Check if running in Teams context

### Debug Mode

Enable debug logging in development:

```tsx
if (process.env.NODE_ENV === "development") {
  console.log("Auth Debug:", { isAuthenticated, teamsUserCredential });
}
```

## 📚 Additional Resources

- [Microsoft Teams Toolkit Documentation](https://aka.ms/teamsfx-docs)
- [TeamsFX SDK Reference](https://aka.ms/teamsfx-sdk)
- [Microsoft Graph API Reference](https://docs.microsoft.com/en-us/graph/overview)
- [Azure AD App Registration](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)

## 🎯 Next Steps

1. **Test the demo components** to understand authentication flow
2. **Integrate authentication** into your existing components
3. **Add token-based API calls** to your backend services
4. **Implement user personalization** based on Teams user info
5. **Add proper error handling** for authentication failures

## 💡 Best Practices

- **Always check `isAuthenticated`** before making authenticated calls
- **Handle loading states** to provide good user experience
- **Implement proper error handling** for authentication failures
- **Use appropriate scopes** - don't request more permissions than needed
- **Cache tokens appropriately** to avoid unnecessary API calls
- **Secure token storage** - never store tokens in localStorage or expose them in logs

Your Teams authentication is now ready to use! 🚀
