import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User, Video, Notification, CareTag } from '@/types';
import { currentUser } from '@/data/mock-users';

export interface DraftVideo {
  id: string;
  cover: string;
  coverUrl: string;
  title: string;
  description: string;
  subtitles: { id: string; start: number; end: number; text: string }[];
  careTags: CareTag[];
  coverFrame?: number;
  filter?: string;
  trimStart?: number;
  trimEnd?: number;
  savedAt: number;
  updatedAt: number;
}

export interface ReplyItem {
  id: string;
  content: string;
  userId: string;
  user: User;
  createdAt: string;
  likeCount: number;
  likes: number;
}

export interface CommentWithReplies {
  id: string;
  videoId: string;
  content: string;
  userId: string;
  user: User;
  createdAt: string;
  likeCount: number;
  likes: number;
  replies: ReplyItem[];
}

interface UserState {
  currentUser: User;
  isLoggedIn: boolean;
  likedVideos: string[];
  followedUsers: string[];
  readNotifications: string[];
  joinedTopics: string[];
  drafts: DraftVideo[];
  comments: CommentWithReplies[];

  login: () => void;
  logout: () => void;
  toggleLike: (videoId: string) => void;
  isLiked: (videoId: string) => boolean;
  toggleFollow: (userId: string) => void;
  isFollowed: (userId: string) => boolean;
  toggleJoinTopic: (topicId: string) => void;
  isJoinedTopic: (topicId: string) => boolean;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  updateProfile: (updates: Partial<User>) => void;

  addDraft: (draft: Omit<DraftVideo, 'id' | 'savedAt' | 'updatedAt'>) => string;
  updateDraft: (id: string, updates: Partial<DraftVideo>) => void;
  deleteDraft: (id: string) => void;
  clearDrafts: () => void;

  addComment: (videoId: string, content: string) => string;
  addReply: (commentId: string, content: string) => string;
  deleteComment: (commentId: string) => void;
  deleteReply: (commentId: string, replyId: string) => void;
  getVideoComments: (videoId: string) => CommentWithReplies[];
  toggleCommentLike: (commentId: string) => void;
  toggleReplyLike: (commentId: string, replyId: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      currentUser,
      isLoggedIn: true,
      likedVideos: ['v1', 'v5'],
      followedUsers: ['u1', 'u2'],
      readNotifications: ['n-care-2', 'n-care-3', 'n-inter-3', 'n-inter-4', 'n-violation-0', 'n-system-0'],
      joinedTopics: ['t1'],
      drafts: [],
      comments: [],

      login: () => set({ isLoggedIn: true }),
      logout: () => set({ isLoggedIn: false }),

      toggleLike: (videoId: string) => set((state) => {
        const idx = state.likedVideos.indexOf(videoId);
        const next = [...state.likedVideos];
        if (idx >= 0) next.splice(idx, 1);
        else next.push(videoId);
        return { likedVideos: next };
      }),
      isLiked: (videoId) => get().likedVideos.includes(videoId),

      toggleFollow: (userId: string) => set((state) => {
        const idx = state.followedUsers.indexOf(userId);
        const next = [...state.followedUsers];
        if (idx >= 0) next.splice(idx, 1);
        else next.push(userId);
        return { followedUsers: next };
      }),
      isFollowed: (userId) => get().followedUsers.includes(userId),

      toggleJoinTopic: (topicId: string) => set((state) => {
        const idx = state.joinedTopics.indexOf(topicId);
        const next = [...state.joinedTopics];
        if (idx >= 0) next.splice(idx, 1);
        else next.push(topicId);
        return { joinedTopics: next };
      }),
      isJoinedTopic: (topicId) => get().joinedTopics.includes(topicId),

      markNotificationRead: (notificationId: string) => set((state) => {
        if (state.readNotifications.includes(notificationId)) return state;
        return { readNotifications: [...state.readNotifications, notificationId] };
      }),
      markAllNotificationsRead: () => set((state) => ({
        readNotifications: [...new Set(state.readNotifications)]
      })),
      updateProfile: (updates: Partial<User>) => set((state) => ({
        currentUser: { ...state.currentUser, ...updates }
      })),

      addDraft: (draft) => {
        const id = 'd' + Date.now();
        const now = Date.now();
        const full: DraftVideo = {
          ...draft,
          id,
          savedAt: now,
          updatedAt: now,
        };
        set((state) => ({ drafts: [full, ...state.drafts] }));
        return id;
      },
      updateDraft: (id, updates) => set((state) => ({
        drafts: state.drafts.map(d =>
          d.id === id ? { ...d, ...updates, updatedAt: Date.now() } : d
        )
      })),
      deleteDraft: (id) => set((state) => ({
        drafts: state.drafts.filter(d => d.id !== id)
      })),
      clearDrafts: () => set({ drafts: [] }),

      addComment: (videoId, content) => {
        const id = 'cmt' + Date.now();
        const c = get().currentUser;
        const now = new Date().toISOString();
        const newCmt: CommentWithReplies = {
          id, videoId, content,
          userId: c.id, user: c,
          createdAt: now, likeCount: 0, likes: 0,
          replies: []
        };
        set((state) => ({ comments: [newCmt, ...state.comments] }));
        return id;
      },
      addReply: (commentId, content) => {
        const id = 'rep' + Date.now();
        const c = get().currentUser;
        const now = new Date().toISOString();
        const reply: ReplyItem = {
          id, content, userId: c.id, user: c,
          createdAt: now, likeCount: 0, likes: 0
        };
        set((state) => ({
          comments: state.comments.map(cmt =>
            cmt.id === commentId
              ? { ...cmt, replies: [...cmt.replies, reply] }
              : cmt
          )
        }));
        return id;
      },
      deleteComment: (commentId) => set((state) => ({
        comments: state.comments.filter(c => c.id !== commentId)
      })),
      deleteReply: (commentId, replyId) => set((state) => ({
        comments: state.comments.map(cmt =>
          cmt.id === commentId
            ? { ...cmt, replies: cmt.replies.filter(r => r.id !== replyId) }
            : cmt
        )
      })),
      getVideoComments: (videoId) => get().comments.filter(c => c.videoId === videoId),
      toggleCommentLike: (commentId) => set((state) => ({
        comments: state.comments.map(c => {
          if (c.id !== commentId) return c;
          const was = c.likes > 0;
          const next = was ? c.likes - 1 : c.likes + 1;
          return { ...c, likeCount: next, likes: next };
        })
      })),
      toggleReplyLike: (commentId, replyId) => set((state) => ({
        comments: state.comments.map(cmt => {
          if (cmt.id !== commentId) return cmt;
          return {
            ...cmt,
            replies: cmt.replies.map(r => {
              if (r.id !== replyId) return r;
              const was = r.likes > 0;
              const next = was ? r.likes - 1 : r.likes + 1;
              return { ...r, likeCount: next, likes: next };
            })
          };
        })
      }))
    }),
    {
      name: 'growgram-user-store',
      storage: createJSONStorage(() => Taro.getStorageSync ? {
        getItem: (name) => {
          try {
            const val = Taro.getStorageSync(name);
            return val || null;
          } catch {
            const s = localStorage.getItem(name);
            return s;
          }
        },
        setItem: (name, value) => {
          try { Taro.setStorageSync(name, value); } catch {
            localStorage.setItem(name, value);
          }
        },
        removeItem: (name) => {
          try { Taro.removeStorageSync(name); } catch {
            localStorage.removeItem(name);
          }
        }
      } : undefined),
      partialize: (state) => ({
        likedVideos: state.likedVideos,
        followedUsers: state.followedUsers,
        readNotifications: state.readNotifications,
        joinedTopics: state.joinedTopics,
        drafts: state.drafts,
        comments: state.comments,
        currentUser: state.currentUser
      })
    }
  )
);
