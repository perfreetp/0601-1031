import { CalendarEvent } from '@/types';

const eventTitles: Record<string, string[]> = {
  plant: ['播种小番茄', '种下向日葵种子', '多肉叶插开始', '绿萝扦插', '薄荷播种'],
  fertilize: ['施加有机肥', '补充营养液', '换盆加底肥', '叶面肥喷施', '缓释肥添加'],
  prune: ['修剪徒长枝', '摘除黄叶', '打顶促分枝', '修剪残花', '疏果处理'],
  harvest: ['采摘小番茄', '收获薄荷', '草莓成熟啦', '剪下向日葵', '辣椒丰收'],
  water: ['日常浇水', '浸盆补水', '叶面喷水', '浇水+通风', '早晨浇水']
};

const plantNames = ['小番茄', '多肉', '绿萝', '薄荷', '草莓', '向日葵', '玫瑰', '辣椒'];
const plantImgIds = [292, 106, 110, 225, 1080, 174, 152, 580];
const eventTypes: Array<'plant' | 'fertilize' | 'prune' | 'harvest' | 'water'> = ['water', 'fertilize', 'prune', 'harvest', 'plant'];

export const mockCalendarEvents: CalendarEvent[] = Array.from({ length: 25 }, (_, i) => {
  const type = eventTypes[i % eventTypes.length];
  const titles = eventTitles[type];
  const plantIdx = i % plantNames.length;
  const day = (i % 28) + 1;
  const month = Math.floor(i / 5) % 5 + 1;
  
  return {
    id: `e${i + 1}`,
    date: `2026-0${month}-${String(day).padStart(2, '0')}`,
    type,
    title: titles[i % titles.length],
    plantName: plantNames[plantIdx],
    plantImage: `https://picsum.photos/id/${plantImgIds[plantIdx]}/200/200`,
    description: `${plantNames[plantIdx]}的${type === 'plant' ? '种植' : type === 'water' ? '浇水' : type === 'fertilize' ? '施肥' : type === 'prune' ? '修剪' : '收获'}记录`,
    reminder: i % 3 === 0,
    reminderTime: i % 3 === 0 ? '08:00' : undefined,
    completed: i % 4 !== 3,
    createdAt: `2026-0${month}-${String(day).padStart(2, '0')} 09:${String(10 + i).padStart(2, '0')}`
  };
});

export const getEventsForMonth = (year: number, month: number) => {
  return mockCalendarEvents.filter(e => {
    const d = new Date(e.date);
    return d.getFullYear() === year && d.getMonth() + 1 === month;
  });
};

export const upcomingReminders: CalendarEvent[] = mockCalendarEvents
  .filter(e => e.reminder && !e.completed)
  .slice(0, 5);
