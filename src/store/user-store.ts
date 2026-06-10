import { create } from 'zustand';
import { User, Video, Notification } from '@/types';
import { currentUser } from '@/data/mock-users';

interface UserState {
  currentUser: User;
  isLoggedIn: boolean;
  likedVideos: Set<string>;
  followedUsers: Set<string>;
  readNotifications: Set<string>;
  login: () => void;
  logout: () => void;
  toggleLike: (videoId: string) => void;
  toggleFollow: (userId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

export const useUserStore = create<UserState>((set) => ({
  currentUser,
  isLoggedIn: true,
  likedVideos: new Set(['v1', 'v5']),
  followedUsers: new Set(['u1', 'u2']),
  readNotifications: new Set(['n-care-2', 'n-care-3', 'n-inter-3', 'n-inter-4', 'n-violation-0', 'n-system-0']),

  login: () => set({ isLoggedIn: true }),
  logout: () => set({ isLoggedIn: false }),

  toggleLike: (videoId: string) => set((state) => {
    const newSet = new Set(state.likedVideos);
    if (newSet.has(videoId)) {
      newSet.delete(videoId);
    } else {
      newSet.add(videoId);
    }
    return { likedVideos: newSet };
  }),

  toggleFollow: (userId: string) => set((state) => {
    const newSet = new Set(state.followedUsers);
    if (newSet.has(userId)) {
      newSet.delete(userId);
    } else {
      newSet.add(userId);
    }
    return { followedUsers: newSet };
  }),

  markNotificationRead: (notificationId: string) => set((state) => {
    const newSet = new Set(state.readNotifications);
    newSet.add(notificationId);
    return { readNotifications: newSet };
  }),

  markAllNotificationsRead: () => set((state) => ({
    readNotifications: new Set([...state.readNotifications])
  })),

  updateProfile: (updates: Partial<User>) => set((state) => ({
    currentUser: { ...state.currentUser, ...updates }
  }))
}));
