# Store Directory

This directory contains Zustand stores for global state management.

## Structure

- `auth.store.ts` - Authentication state management
- `example.store.ts` - Template for creating new stores
- `index.ts` - Central export point for all stores

## Usage

### Using a Store in Components

```tsx
import { useAuthStore } from '@/lib/store';

function MyComponent() {
    const { user, isAuthenticated, setAuth, clearAuth } = useAuthStore();
    
    // Use the state and actions
    if (!isAuthenticated) {
        return <div>Please login</div>;
    }
    
    return <div>Welcome, {user?.name}</div>;
}
```

### Creating a New Store

1. Copy `example.store.ts` as a template
2. Rename it to match your entity (e.g., `user.store.ts`)
3. Update the interface and state properties
4. Add your custom actions
5. Export it from `index.ts`

## Features

- **Zustand**: Lightweight state management
- **Persistence**: Auth store persists to localStorage
- **TypeScript**: Full type safety
- **Simple API**: Easy to use hooks

## Store vs Service

- **Services** (`/services`): Handle API calls and data fetching
- **Stores** (`/store`): Manage global application state

Typically, you'll use services to fetch data and stores to manage that data in your application.
