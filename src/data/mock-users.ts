import { User } from '@/types';

export const mockUsers: User[] = [
  {
    id: 'u1',
    nickname: '阳台小花农',
    avatar: 'https://picsum.photos/id/64/200/200',
    bio: '在城市的阳台种出一片小森林 🌿',
    location: '上海',
    followers: 12580,
    following: 128,
    worksCount: 256,
    isExpert: true,
    expertTag: '多肉达人'
  },
  {
    id: 'u2',
    nickname: '番茄姐姐',
    avatar: 'https://picsum.photos/id/91/200/200',
    bio: '阳台番茄种植三年经验分享',
    location: '北京',
    followers: 8920,
    following: 256,
    worksCount: 189,
    isExpert: true,
    expertTag: '蔬果达人'
  },
  {
    id: 'u3',
    nickname: '绿萝先生',
    avatar: 'https://picsum.photos/id/177/200/200',
    bio: '新手也能养好的绿植推荐',
    location: '广州',
    followers: 5600,
    following: 89,
    worksCount: 128
  },
  {
    id: 'u4',
    nickname: '薄荷少女',
    avatar: 'https://picsum.photos/id/338/200/200',
    bio: '香草种植爱好者 🌱',
    location: '成都',
    followers: 3200,
    following: 156,
    worksCount: 78
  },
  {
    id: 'u5',
    nickname: '花盆里的梦想家',
    avatar: 'https://picsum.photos/id/1027/200/200',
    bio: '用镜头记录每一片叶子的生长',
    location: '杭州',
    followers: 1850,
    following: 72,
    worksCount: 56,
    isExpert: true,
    expertTag: '延时摄影'
  },
  {
    id: 'u6',
    nickname: '小园丁Amy',
    avatar: 'https://picsum.photos/id/1025/200/200',
    bio: '花卉养护经验分享',
    location: '深圳',
    followers: 6780,
    following: 198,
    worksCount: 167
  }
];

export const currentUser: User = {
  id: 'me',
  nickname: '绿芽新用户',
  avatar: 'https://picsum.photos/id/1005/200/200',
  bio: '开始我的阳台种植之旅吧 🌱',
  location: '北京',
  followers: 12,
  following: 36,
  worksCount: 5
};

export const expertUsers: User[] = mockUsers.filter(u => u.isExpert);

const enhanceUser = (u: User): User => ({
  ...u,
  followersCount: u.followersCount ?? u.followers,
  followingCount: u.followingCount ?? u.following,
  videosCount: u.videosCount ?? u.worksCount
});

export default mockUsers.map(enhanceUser).concat(expertUsers.map(enhanceUser));
