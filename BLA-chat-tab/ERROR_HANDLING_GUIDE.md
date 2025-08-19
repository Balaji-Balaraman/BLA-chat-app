# Error Handling and Empty States Guide

## Overview

This guide documents the comprehensive error handling and empty state system implemented for the BLA Chat Tab application. All error scenarios and empty states are now centralized in the `src/components/ErrorStates/` folder for better maintainability and consistency.

## 📁 Folder Structure

```
src/components/ErrorStates/
├── index.ts                 # Main export file
├── types.ts                 # TypeScript types and interfaces
├── utils.ts                 # Error handling utilities
├── ErrorStates.css          # Comprehensive styling
├── ErrorBoundary.tsx        # React error boundary
├── ServerError.tsx          # Server error component
├── NetworkError.tsx         # Network error component
├── ApiError.tsx             # API error component
├── AuthError.tsx            # Authentication error component
├── FileUploadError.tsx      # File upload error component
├── EmptyChatState.tsx       # Empty chat state component
├── EmptySearchState.tsx     # Empty search state component
├── EmptyBidState.tsx        # Empty bid state component
├── EmptyHistoryState.tsx    # Empty history state component
├── LoadingState.tsx         # Loading state component
└── SkeletonLoader.tsx       # Skeleton loading component
```

## 🚨 Error Types

### 1. **Network Errors**

- Connection lost
- Timeout issues
- Offline scenarios

### 2. **Server Errors**

- 5xx HTTP status codes
- Service unavailable
- Internal server errors

### 3. **API Errors**

- 4xx HTTP status codes
- Bad requests
- Validation errors

### 4. **Authentication Errors**

- Session expired
- Unauthorized access
- Token issues

### 5. **File Upload Errors**

- File size limits
- Format restrictions
- Upload failures

## 📭 Empty State Types

### 1. **Empty Chat State**

- Welcome message for new users
- No messages in conversation
- No chat history

### 2. **Empty Search State**

- No search results
- Filtered results empty

### 3. **Empty Bid State**

- No bid estimations
- No completed bids

### 4. **Empty History State**

- No conversation history
- No previous sessions

## 🔧 Usage Examples

### Error Boundary Implementation

```tsx
import { ErrorBoundary } from "../ErrorStates";

function App() {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        console.error("App Error:", error, errorInfo);
      }}
    >
      <YourAppComponent />
    </ErrorBoundary>
  );
}
```

### Server Error Handling

```tsx
import { ServerError, createErrorState } from "../ErrorStates";

function ChatComponent() {
  const [error, setError] = useState(null);

  const handleError = (err) => {
    const errorState = createErrorState("server", err.message, {
      code: err.code,
      severity: "high",
      retryable: true,
    });
    setError(errorState);
  };

  if (error) {
    return (
      <ServerError
        error={error}
        onRetry={() => handleRetry()}
        onReport={() => reportError(error)}
      />
    );
  }

  return <ChatContent />;
}
```

### Empty State Implementation

```tsx
import { EmptyChatState } from "../ErrorStates";

function ChatMessages({ messages }) {
  if (messages.length === 0) {
    return (
      <EmptyChatState
        variant="welcome"
        action={{
          label: "Start New Chat",
          onClick: () => createNewChat(),
        }}
      />
    );
  }

  return <MessageList messages={messages} />;
}
```

### Loading State Implementation

```tsx
import { LoadingState, SkeletonLoader } from "../ErrorStates";

function ChatSection({ isLoading, messages }) {
  if (isLoading) {
    return <SkeletonLoader variant="chat_history" count={5} />;
  }

  return <ChatMessages messages={messages} />;
}
```

## 🎨 Component Variants

### EmptyChatState Variants

- `welcome` - Welcome message for new users
- `no_messages` - No messages in current chat
- `no_chats` - No chat history available

### LoadingState Variants

- `spinner` - Circular loading spinner
- `dots` - Animated dots
- `skeleton` - Skeleton loading animation

### SkeletonLoader Variants

- `chat_history` - Chat history skeleton
- `message` - Single message skeleton
- `bid_card` - Bid card skeleton

## 🛠️ Error Utilities

### createErrorState()

Creates a standardized error state object:

```typescript
const errorState = createErrorState("network", "Connection lost", {
  code: "NETWORK_ERROR",
  severity: "medium",
  retryable: true,
});
```

### getErrorType()

Automatically determines error type from error object:

```typescript
const errorType = getErrorType(error); // 'network' | 'server' | 'api' | 'auth' | 'file_upload'
```

### getUserFriendlyMessage()

Converts technical errors to user-friendly messages:

```typescript
const message = getUserFriendlyMessage(error);
// "Connection lost. Please check your internet connection and try again."
```

### logError()

Logs errors with context for debugging:

```typescript
logError(error, "ChatComponent");
```

## 📱 Responsive Design

All error and empty state components are fully responsive:

- **Desktop**: Full layout with icons and detailed messages
- **Tablet**: Adjusted spacing and font sizes
- **Mobile**: Stacked layout with touch-friendly buttons

## 🎯 Best Practices

### 1. **Error Handling**

- Always wrap components in ErrorBoundary
- Use appropriate error types for different scenarios
- Provide retry mechanisms when possible
- Log errors for debugging

### 2. **Empty States**

- Use descriptive titles and helpful descriptions
- Provide clear call-to-action buttons
- Use appropriate icons and imagery
- Consider user context and intent

### 3. **Loading States**

- Show loading indicators for async operations
- Use skeleton loaders for content-heavy areas
- Provide loading messages for clarity
- Consider loading duration and user patience

### 4. **Accessibility**

- Include proper ARIA labels
- Ensure keyboard navigation
- Provide screen reader support
- Use sufficient color contrast

## 🔄 Migration from Inline Error Handling

### Before (Inline Error Handling)

```tsx
// Old way - inline error handling
{
  isLoadingHistory ? (
    <div className="chat-loading-spinner">Loading...</div>
  ) : messages.length === 0 ? (
    <div className="chat-empty-welcome">
      <img src="logo.svg" alt="Welcome" />
      <h2>Let's estimate your next bid!</h2>
      <p>Attach client inputs...</p>
    </div>
  ) : (
    <MessageList messages={messages} />
  );
}
```

### After (Centralized Error Handling)

```tsx
// New way - centralized error handling
{
  isLoadingHistory ? (
    <SkeletonLoader variant="chat_history" count={5} />
  ) : messages.length === 0 ? (
    <EmptyChatState variant="welcome" />
  ) : (
    <MessageList messages={messages} />
  );
}
```

## 📊 Error Tracking

### Development

- Console logging with detailed error information
- Error boundary stack traces
- Component context information

### Production (Future Enhancement)

- Error tracking service integration (Sentry, LogRocket)
- Error analytics and monitoring
- User feedback collection
- Performance monitoring

## 🚀 Future Enhancements

### 1. **Advanced Error Recovery**

- Automatic retry with exponential backoff
- Offline mode support
- Error recovery strategies

### 2. **User Feedback Integration**

- Error reporting system
- User feedback collection
- Error resolution tracking

### 3. **Analytics Integration**

- Error frequency tracking
- User journey analysis
- Performance monitoring

### 4. **Internationalization**

- Multi-language error messages
- Localized empty states
- Cultural considerations

## 📚 Resources

- [React Error Boundaries](https://reactjs.org/docs/error-boundaries.html)
- [Error Handling Best Practices](https://kentcdodds.com/blog/use-react-error-boundary)
- [Empty State Design Patterns](https://www.nngroup.com/articles/empty-state-interface-design/)
- [Loading State Guidelines](https://www.smashingmagazine.com/2018/11/loading-skeleton-screens/)

## 🤝 Contributing

When adding new error or empty states:

1. **Create the component** in `src/components/ErrorStates/`
2. **Add types** to `types.ts`
3. **Add utilities** to `utils.ts` if needed
4. **Update styles** in `ErrorStates.css`
5. **Export** from `index.ts`
6. **Update documentation** in this guide
7. **Test** across different scenarios and devices

## 📋 Checklist

- [x] Create error boundary component
- [x] Implement server error handling
- [x] Add network error handling
- [x] Create API error components
- [x] Add authentication error handling
- [x] Implement file upload error handling
- [x] Create empty state components
- [x] Add loading state components
- [x] Implement skeleton loaders
- [x] Add comprehensive styling
- [x] Create utility functions
- [x] Add TypeScript types
- [x] Update existing components
- [x] Add responsive design
- [x] Create documentation
- [x] Test error scenarios
- [x] Validate accessibility
