import { Notification, Work, Collection, Comment } from '@/types';
import { mockUsers, currentUser } from './mock-users';

const careTitles = [
  { title: '浇水提醒', content: '您的多肉已经3天没浇水啦，今天适合浇水哦~', type: 'care' as const },
  { title: '施肥提醒', content: '小番茄进入结果期，建议补充磷钾肥', type: 'care' as const },
  { title: '换盆提示', content: '绿萝根系已满盆，建议本周换盆', type: 'care' as const },
  { title: '病虫害预警', content: '当前季节白粉病高发，请留意叶片状态', type: 'care' as const }
];

const interactionTitles = [
  { title: '收到点赞', content: '赞了你的作品《我的小番茄红啦！》', type: 'interaction' as const },
  { title: '新的评论', content: '评论了你的作品："请问用的什么肥料呀？"', type: 'interaction' as const },
  { title: '新关注', content: '关注了你', type: 'interaction' as const },
  { title: '收到回复', content: '回复了你的评论："好的谢谢！我试试"', type: 'interaction' as const },
  { title: '被@了', content: '在评论中@了你', type: 'interaction' as const }
];

const violationTitles = [
  { title: '内容审核通知', content: '您发布的作品《XXX》经审核未通过，原因：广告推广内容', type: 'violation' as const }
];

const systemTitles = [
  { title: '系统公告', content: '绿芽App v2.0上线啦！新增种植日历功能，快来体验~', type: 'system' as const }
];

export const mockNotifications: Notification[] = [
  ...careTitles.map((t, i) => ({
    id: `n-care-${i}`,
    type: t.type,
    title: t.title,
    content: t.content,
    relatedImage: `https://picsum.photos/id/${[106, 292, 110, 106][i]}/120/120`,
    createdAt: `2026-06-0${i + 1} 08:00`,
    isRead: i > 1
  })),
  ...interactionTitles.map((t, i) => ({
    id: `n-inter-${i}`,
    type: t.type,
    title: t.title,
    content: t.content,
    fromUser: mockUsers[i % mockUsers.length],
    createdAt: `2026-06-0${(i % 9) + 1} ${String(10 + i).padStart(2, '0')}:30`,
    isRead: i > 2
  })),
  ...violationTitles.map((t, i) => ({
    id: `n-violation-${i}`,
    type: t.type,
    title: t.title,
    content: t.content,
    createdAt: `2026-05-28`,
    isRead: true
  })),
  ...systemTitles.map((t, i) => ({
    id: `n-system-${i}`,
    type: t.type,
    title: t.title,
    content: t.content,
    createdAt: `2026-06-01`,
    isRead: true
  }))
];

const workImgIds = [292, 106, 110, 225, 1080, 174, 152, 580];
const workTitles = [
  '我的小番茄成长记', '多肉叶插日记Day15', '薄荷爆盆记录',
  '绿萝养护分享', '草莓从开花到结果', '向日葵延时',
  '玫瑰扦插教程', '辣椒丰收vlog'
];

export const mockWorks: Work[] = Array.from({ length: 8 }, (_, i) => ({
  id: `w${i + 1}`,
  title: workTitles[i],
  cover: `https://picsum.photos/id/${workImgIds[i]}/400/400`,
  status: (['published', 'draft', 'published', 'private', 'published', 'friends_only', 'draft', 'published'] as Work['status'][])[i],
  collectionId: i % 2 === 0 ? 'c1' : i % 4 === 3 ? 'c2' : undefined,
  collectionName: i % 2 === 0 ? '番茄成长合集' : i % 4 === 3 ? '多肉养护合集' : undefined,
  likes: 128 + i * 45,
  comments: 12 + i * 6,
  views: 2500 + i * 320,
  updatedAt: `2026-06-0${(i % 9) + 1}`
}));

export const mockCollections: Collection[] = [
  {
    id: 'c1',
    name: '番茄成长合集',
    cover: 'https://picsum.photos/id/292/400/400',
    worksCount: 8,
    createdAt: '2026-03-15'
  },
  {
    id: 'c2',
    name: '多肉养护合集',
    cover: 'https://picsum.photos/id/106/400/400',
    worksCount: 12,
    createdAt: '2026-02-20'
  },
  {
    id: 'c3',
    name: '香草种植日记',
    cover: 'https://picsum.photos/id/225/400/400',
    worksCount: 5,
    createdAt: '2026-04-10'
  }
];

const commentContents = [
  '太厉害了！请问这个品种叫什么呀？',
  '我的也种了，就是一直不结果，羡慕！',
  '请问用的什么盆？多大尺寸合适呀',
  '学到了！谢谢分享，我也去试试',
  '太治愈了，每天必看你的更新~',
  '请问阳台朝北能种吗？光照不太够',
  '配土用的什么呀？可以出个教程吗'
];

export const mockComments: Comment[] = Array.from({ length: 12 }, (_, i) => {
  const user = mockUsers[i % mockUsers.length];
  const likes = 5 + i * 3;
  return {
  id: `cmt${i + 1}`,
  videoId: `v${(i % 5) + 1}`,
  user,
  userId: user.id,
  content: commentContents[i % commentContents.length],
  likes,
  likeCount: likes,
  isLiked: i % 3 === 0,
  createdAt: `2026-06-0${(i % 9) + 1} ${String(14 + i).padStart(2, '0')}:${String(20 + i * 3).padStart(2, '0')}`,
  replyCount: i % 4 === 0 ? 2 : 0,
  replies: i % 4 === 0 ? [
    {
      id: `cmt${i + 1}-r1`,
      videoId: `v${(i % 5) + 1}`,
      user: currentUser,
      userId: currentUser.id,
      content: '同问！等一个解答',
      likes: 2,
      likeCount: 2,
      createdAt: `2026-06-0${(i % 9) + 1} 15:10`
    },
    {
      id: `cmt${i + 1}-r2`,
      videoId: `v${(i % 5) + 1}`,
      user: mockUsers[(i + 3) % mockUsers.length],
      userId: mockUsers[(i + 3) % mockUsers.length].id,
      content: '这个品种叫千禧小番茄，甜度很高',
      likes: 8,
      likeCount: 8,
      createdAt: `2026-06-0${(i % 9) + 1} 16:25`
    }
  ] : undefined
};
});

export const getCommentsForVideo = (videoId: string) => {
  return mockComments.filter(c => c.videoId === videoId);
};
