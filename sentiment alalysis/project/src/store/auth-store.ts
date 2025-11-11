import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  username: string;
  name: string;
  avatar?: string;
  created_at: Date;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  savedPasswords: Record<string, string>;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      savedPasswords: {},

      login: async (username: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          // Simulate authentication delay
          await new Promise(resolve => setTimeout(resolve, 1500));

          const { savedPasswords } = get();
          const savedPassword = savedPasswords[username];

          if (savedPassword && savedPassword !== password) {
            throw new Error('Incorrect password');
          }

          // If no saved password, this is first login - save the password
          if (!savedPassword) {
            set((state) => ({
              savedPasswords: { ...state.savedPasswords, [username]: password },
            }));
          }

          const user: User = {
            id: 'user_' + Math.random().toString(36).substring(2),
            username,
            name: username,
            created_at: new Date(),
          };

          set({ user, isAuthenticated: true });
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Authentication failed' });
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (username: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          // Simulate registration delay
          await new Promise(resolve => setTimeout(resolve, 1500));

          const { savedPasswords } = get();
          if (savedPasswords[username]) {
            throw new Error('Username already exists');
          }

          // Save the new credentials
          set((state) => ({
            savedPasswords: { ...state.savedPasswords, [username]: password },
          }));

        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Registration failed' });
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false, error: null });
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'sentimentscope-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        savedPasswords: state.savedPasswords,
      }),
    }
  )
);
