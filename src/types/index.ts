// 用户类型
export interface User {
  id: string;
  nickname: string;
  avatar: string;
  bio?: string;
  location?: string;
  followers?: number;
  followersCount?: number;
  following?: number;
  followingCount?: number;
  worksCount?: number;
  videosCount?: number;
  isExpert?: boolean;
  expertTag?: string;
}

// 视频类型
export interface Video {
  id: string;
  title: string;
  cover: string;
  coverUrl?: string;
  videoUrl?: string;
  duration?: number;
  author: User;
  userId?: string;
  plantType?: string;
  season?: string;
  city?: string;
  tags: string[];
  topicIds?: string[];
  careTags?: CareTag[] | CareType[];
  likes: number;
  likeCount?: number;
  comments: number;
  commentCount?: number;
  shares: number;
  shareCount?: number;
  views: number;
  viewCount?: number;
  description?: string;
  createdAt: string;
  isLiked?: boolean;
  isFollowed?: boolean;
}

// 养护标签类型
export type CareType = 'water' | 'fertilize' | 'prune' | 'harvest' | 'plant';

export interface CareTag {
  type: CareType;
  label?: string;
  text?: string;
  date?: string;
  time?: string;
  amount?: string;
  note?: string;
}

// 日历事件类型
export type CalendarEventType = 'plant' | 'fertilize' | 'prune' | 'harvest' | 'water';

export interface CalendarEvent {
  id: string;
  date: string;
  type: CalendarEventType;
  title: string;
  plantName: string;
  plantImage: string;
  description?: string;
  reminder?: boolean;
  reminderTime?: string;
  completed?: boolean;
  createdAt: string;
}

// 话题类型
export interface Topic {
  id: string;
  name: string;
  cover: string;
  coverUrl?: string;
  icon?: string;
  description: string;
  worksCount: number;
  videoCount?: number;
  participantsCount: number;
  memberCount?: number;
  viewCount?: number;
  followCount?: number;
  isHot?: boolean;
}

// 问答类型
export interface Question {
  id: string;
  title: string;
  content?: string;
  videoCover: string;
  coverUrl?: string;
  videoUrl?: string;
  author: User;
  userId?: string;
  invitedExperts?: User[];
  answersCount: number;
  views: number;
  viewCount?: number;
  followCount?: number;
  tags?: string[];
  plantType?: string;
  createdAt: string;
}

export interface Answer {
  id: string;
  questionId: string;
  content?: string;
  videoCover: string;
  coverUrl?: string;
  videoUrl?: string;
  author: User;
  userId?: string;
  likes: number;
  likeCount?: number;
  commentCount?: number;
  isAccepted?: boolean;
  isBest?: boolean;
  createdAt: string;
}

// 通知类型
export type NotificationType = 'care' | 'interaction' | 'violation' | 'system';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  content: string;
  relatedImage?: string;
  relatedVideoId?: string;
  fromUser?: User;
  createdAt: string;
  isRead: boolean;
}

// 作品类型
export interface Work {
  id: string;
  title: string;
  cover: string;
  status: 'draft' | 'published' | 'private' | 'friends_only';
  collectionId?: string;
  collectionName?: string;
  likes: number;
  comments: number;
  views: number;
  updatedAt: string;
}

export interface Collection {
  id: string;
  name: string;
  cover: string;
  worksCount: number;
  createdAt: string;
}

// 评论类型
export interface Comment {
  id: string;
  videoId: string;
  user: User;
  content: string;
  likes: number;
  isLiked?: boolean;
  createdAt: string;
  replyCount?: number;
  replies?: Comment[];
}

// 筛选类型
export interface FilterOptions {
  plantTypes: string[];
  seasons: string[];
  cities: string[];
}
