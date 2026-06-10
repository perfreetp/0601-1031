import { Video, Topic, FilterOptions } from '@/types';
import { mockUsers } from './mock-users';

export const plantTypes = ['多肉', '绿萝', '番茄', '薄荷', '玫瑰', '草莓', '辣椒', '向日葵', '君子兰', '仙人掌'];
export const seasons = ['春季', '夏季', '秋季', '冬季'];
export const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京'];

export const filterOptions: FilterOptions = {
  plantTypes,
  seasons,
  cities
};

const plantImageIds: Record<string, number[]> = {
  '多肉': [106, 119, 145, 160, 174],
  '绿萝': [106, 110, 119, 145, 160],
  '番茄': [292, 312, 326, 401, 431],
  '薄荷': [106, 119, 145, 160, 225],
  '玫瑰': [106, 110, 145, 152, 160],
  '草莓': [1080, 292, 312, 401, 431],
  '辣椒': [292, 312, 326, 401, 580],
  '向日葵': [106, 110, 145, 152, 174],
  '君子兰': [106, 110, 145, 160, 174],
  '仙人掌': [106, 119, 145, 160, 174]
};

const videoTitles = [
  '我的小番茄红啦！三个月的等待太值得了',
  '多肉叶插全记录，新手也能100%成功',
  '薄荷爆盆教程，一杯奶茶钱搞定',
  '绿萝养护三大误区，你中招了吗？',
  '阳台草莓种植日记Day30，开花啦！',
  '延时摄影：向日葵从种子到开花',
  '家庭小辣椒种植，一个月就结果',
  '玫瑰扦插成功！手把手教你',
  '君子兰养护秘籍，年年开花不是梦',
  '仙人掌开花记录，等了整整两年'
];

export const mockVideos: Video[] = Array.from({ length: 20 }, (_, i) => {
  const plantType = plantTypes[i % plantTypes.length];
  const imgIds = plantImageIds[plantType] || [106, 119, 145];
  const imgId = imgIds[i % imgIds.length];
  const author = mockUsers[i % mockUsers.length];
  const cover = `https://picsum.photos/id/${imgId}/600/800`;
  const likes = 128 + i * 37;
  const comments = 12 + i * 5;
  const shares = Math.floor(i * 2.5);
  const views = 1200 + i * 256;

  return {
    id: `v${i + 1}`,
    title: videoTitles[i % videoTitles.length],
    cover,
    coverUrl: cover,
    duration: 15 + (i % 6) * 5,
    author,
    userId: author.id,
    plantType,
    season: seasons[i % seasons.length],
    city: cities[i % cities.length],
    tags: [plantType, `#${seasons[i % seasons.length]}种植`, '#阳台种植'],
    topicIds: ['t1', 't2', 't3'].slice(0, (i % 3) + 1),
    careTags: i % 3 === 0 ? [
      { type: 'water', label: '浇水', time: '今日 08:30' },
      { type: 'fertilize', label: '施肥', time: '3天前' }
    ] : i % 3 === 1 ? [
      { type: 'harvest', label: '收获', time: '今日' }
    ] : [
      { type: 'prune', label: '修剪', time: '昨天' }
    ],
    likes,
    likeCount: likes,
    comments,
    commentCount: comments,
    shares,
    shareCount: shares,
    views,
    viewCount: views,
    description: '记录阳台种植的每一天，分享养护心得，一起见证植物的成长奇迹！',
    createdAt: `2026-0${(i % 6) + 1}-${String((i % 28) + 1).padStart(2, '0')}`,
    isLiked: i % 4 === 0,
    isFollowed: i % 5 === 0
  };
});

const topicIconsArr = ['🍅', '🌵', '⏱️', '🌿', '🏡'];
const topicCovers = [
  'https://picsum.photos/id/292/750/400',
  'https://picsum.photos/id/106/750/400',
  'https://picsum.photos/id/1036/750/400',
  'https://picsum.photos/id/110/750/400',
  'https://picsum.photos/id/1044/750/400'
];
const topicData = [
  { name: '#阳台番茄种植挑战', desc: '一起种出红彤彤的阳台番茄吧！分享你的种植经验和成果', works: 3568, members: 1289, views: 580000, hot: true },
  { name: '#多肉叶插日记', desc: '记录每一片叶子的成长奇迹', works: 2145, members: 876, views: 320000, hot: true },
  { name: '#延时摄影看生长', desc: '用镜头捕捉时间在植物上留下的痕迹', works: 1876, members: 654, views: 240000, hot: false },
  { name: '#新手绿植推荐', desc: '适合新手入门的绿植清单，超好养！', works: 4321, members: 2156, views: 890000, hot: true },
  { name: '#我的阳台小花园', desc: '展示你的阳台植物布置，分享空间利用技巧', works: 2987, members: 1432, views: 410000, hot: false }
];
export const mockTopics: Topic[] = topicData.map((t, i) => ({
  id: `t${i + 1}`,
  name: t.name,
  cover: topicCovers[i],
  coverUrl: topicCovers[i],
  icon: topicIconsArr[i],
  description: t.desc,
  worksCount: t.works,
  videoCount: t.works,
  participantsCount: t.members,
  memberCount: t.members,
  viewCount: t.views,
  followCount: Math.floor(t.members * 0.7),
  isHot: t.hot
}));

export const followVideos: Video[] = mockVideos.slice(0, 8).map(v => ({
  ...v,
  author: mockUsers[v.id.charCodeAt(1) % mockUsers.length]
}));

export const hotTopics: Topic[] = mockTopics;
