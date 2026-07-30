
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from "sonner";

interface User {
  id: string;
  email: string;
  name: string;
  dietaryPreferences: {
    vegetarian: boolean;
    glutenFree: boolean;
    dairyFree: boolean;
  };
  favoriteIngredients: string[];
  favoriteRecipes: number[];
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, userData: any) => Promise<void>;
  logout: () => void;
  updateUserPreferences: (preferences: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for demo purposes
const mockUsers: User[] = [
  {
    id: '1',
    email: 'demo@example.com',
    name: 'Demo User',
    dietaryPreferences: {
      vegetarian: true,
      glutenFree: false,
      dairyFree: false,
    },
    favoriteIngredients: ['pasta', 'tomato', 'basil'],
    favoriteRecipes: [1, 2]
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for saved session on mount
  useEffect(() => {
    const checkAuth = () => {
      const savedUser = localStorage.getItem('foodpal_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (error) {
          console.error('Failed to parse saved user:', error);
          localStorage.removeItem('foodpal_user');
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Find user (in a real app, this would be an API call)
    const foundUser = mockUsers.find(u => u.email === email);
    
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('foodpal_user', JSON.stringify(foundUser));
      return;
    }
    
    throw new Error('Invalid credentials');
  };

  const signup = async (email: string, password: string, userData: any) => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    if (mockUsers.some(u => u.email === email)) {
      setIsLoading(false);
      throw new Error('User already exists');
    }
    
    // Create new user (in a real app, this would be an API call)
    const newUser: User = {
      id: String(mockUsers.length + 1),
      email,
      name: userData.name,
      dietaryPreferences: userData.dietaryPreferences,
      favoriteIngredients: [],
      favoriteRecipes: []
    };
    
    mockUsers.push(newUser);
    setIsLoading(false);
    return;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('foodpal_user');
    toast.success("Logged out successfully");
  };

  const updateUserPreferences = (preferences: Partial<User>) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...preferences };
    setUser(updatedUser);
    localStorage.setItem('foodpal_user', JSON.stringify(updatedUser));
    
    // Update in mock users array
    const userIndex = mockUsers.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      mockUsers[userIndex] = updatedUser;
    }
    
    toast.success("Preferences updated successfully");
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        isAuthenticated: !!user, 
        isLoading, 
        login, 
        signup, 
        logout,
        updateUserPreferences
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default useAuth;
