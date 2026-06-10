import { Question, Answer } from '@/types';
import { mockUsers, expertUsers } from './mock-users';

const questionTitles = [
  '多肉叶片化水怎么办？求助大神！',
  '番茄开花后多久结果？我的一直不坐果',
  '薄荷叶子发黄是什么原因？救救孩子',
  '阳台光照不足能种什么？求推荐',
  '草莓如何授粉？阳台上没有蜜蜂',
  '绿萝叶子有黑斑是病害吗？',
  '新买的多肉需要换盆吗？什么时候换合适'
];

const questionTagsList = [
  ['多肉', '病虫害', '求助'],
  ['番茄', '开花结果', '新手'],
  ['薄荷', '黄叶', '养护问题'],
  ['绿植推荐', '光照', '阳台'],
  ['草莓', '授粉', '技巧'],
  ['绿萝', '病害', '黑斑'],
  ['多肉', '换盆', '新手']
];

export const mockQuestions: Question[] = questionTitles.map((title, i) => {
  const imgIds = [106, 292, 225, 110, 1080, 119, 145];
  const videoCover = `https://picsum.photos/id/${imgIds[i]}/600/800`;
  const author = mockUsers[(i + 2) % mockUsers.length];
  const views = 200 + i * 156;
  return {
    id: `q${i + 1}`,
    title,
    content: '最近遇到了这个问题，试了好几种方法都没解决，求各位大神帮忙看看！感激不尽~',
    videoCover,
    coverUrl: videoCover,
    author,
    userId: author.id,
    invitedExperts: i % 2 === 0 ? expertUsers.slice(0, 2) : undefined,
    answersCount: 5 + i * 2,
    views,
    viewCount: views,
    followCount: 20 + i * 8,
    tags: questionTagsList[i],
    plantType: ['多肉', '番茄', '薄荷', '绿萝', '草莓', '绿萝', '多肉'][i],
    createdAt: `2026-06-0${(i % 9) + 1}`
  };
});

export const mockAnswers: Answer[] = Array.from({ length: 15 }, (_, i) => {
  const imgIds = [106, 110, 119, 145, 160, 225, 292, 580, 1080];
  const videoCover = `https://picsum.photos/id/${imgIds[i % imgIds.length]}/600/400`;
  const author = expertUsers[i % expertUsers.length];
  const likes = 20 + i * 8;
  return {
    id: `a${i + 1}`,
    questionId: `q${(i % 7) + 1}`,
    content: i % 2 === 0 ? '建议先检查根系，可能是浇水过多导致的...' : '分享一个我常用的方法，亲测有效！',
    videoCover,
    coverUrl: videoCover,
    author,
    userId: author.id,
    likes,
    likeCount: likes,
    commentCount: 3 + (i % 4),
    isAccepted: i % 5 === 0,
    isBest: i % 5 === 0,
    createdAt: `2026-06-0${(i % 9) + 1}`
  };
});

export const getAnswersForQuestion = (questionId: string) => {
  return mockAnswers.filter(a => a.questionId === questionId);
};
