import { User } from '../types';

const USERS_KEY = 'paperquest_users_db';
const SESSION_KEY = 'paperquest_active_session';

// Polyfill for UUID generation to prevent crashes in environments without crypto.randomUUID
const generateUUID = (): string => {
  try {
    // @ts-ignore
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      // @ts-ignore
      return crypto.randomUUID();
    }
  } catch (e) {}
  
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Helper to safely get data from local storage
const getStoredUsers = (): User[] => {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Database read error:", error);
    return [];
  }
};

export const authService = {
  signup: async (email: string, password: string, name: string): Promise<User> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const users = getStoredUsers();
    
    // Check if user already exists
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("User with this email already exists.");
    }

    const newUser: User = {
      id: generateUUID(),
      email,
      name,
      password, // In a real app, this would be hashed!
      joinedDate: new Date().toISOString()
    };

    // Save to "Database"
    users.push(newUser);
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (e) {
      console.error("Failed to save user", e);
    }
    
    // Create active session (excluding password)
    const userSession = { ...newUser };
    delete userSession.password;
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
    } catch (e) {}

    return userSession;
  },

  login: async (email: string, password: string): Promise<User> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const users = getStoredUsers();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      throw new Error("Account not found. Please sign up.");
    }

    if (user.password !== password) {
      throw new Error("Invalid password.");
    }

    // Create active session
    const userSession = { ...user };
    delete userSession.password;
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
    } catch (e) {}

    return userSession;
  },

  logout: () => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  },

  getCurrentUser: (): User | null => {
    try {
      const session = localStorage.getItem(SESSION_KEY);
      return session ? JSON.parse(session) : null;
    } catch (error) {
      return null;
    }
  }
};
