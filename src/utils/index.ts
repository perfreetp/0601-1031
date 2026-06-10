import { CareType, CalendarEventType } from '@/types';

export const formatNumber = function(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};

export const formatDate = function(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return minutes + ' min ago';
  if (hours < 24) return hours + ' h ago';
  if (days < 7) return days + ' d ago';
  return dateStr;
};

export const formatDuration = function(seconds?: number): string {
  if (!seconds) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
};

export function getCareTypeInfo(type: CareType | CalendarEventType): { label: string; color: string; bgColor: string; icon: string } {
  const map = {
    water: { label: 'Water', color: '#64B5F6', bgColor: 'rgba(100,181,246,0.12)', icon: '💧' },
    fertilize: { label: 'Fert', color: '#8D6E63', bgColor: 'rgba(141,110,99,0.12)', icon: '🌱' },
    prune: { label: 'Prune', color: '#F06292', bgColor: 'rgba(240,98,146,0.12)', icon: '✂️' },
    harvest: { label: 'Harvest', color: '#FF9800', bgColor: 'rgba(255,213,79,0.2)', icon: '🌻' },
    plant: { label: 'Plant', color: '#4CAF50', bgColor: 'rgba(76,175,80,0.12)', icon: '🌱' }
  };
  return (map as any)[type] || map.plant;
}

export function getNotificationTypeInfo(type: string): { label: string; color: string } {
  const map: Record<string, { label: string; color: string }> = {
    care: { label: 'Care', color: '#4CAF50' },
    interaction: { label: 'Inter', color: '#FF9800' },
    violation: { label: 'Warn', color: '#F53F3F' },
    system: { label: 'System', color: '#64B5F6' }
  };
  return map[type] || map.system;
}

export function getWorkStatusInfo(status: string): { label: string; color: string; bgColor: string } {
  const map: Record<string, { label: string; color: string; bgColor: string }> = {
    published: { label: 'Live', color: '#4CAF50', bgColor: 'rgba(76,175,80,0.12)' },
    draft: { label: 'Draft', color: '#8A9A8A', bgColor: 'rgba(138,154,138,0.12)' },
    private: { label: 'Private', color: '#64B5F6', bgColor: 'rgba(100,181,246,0.12)' },
    friends_only: { label: 'Friends', color: '#FF9800', bgColor: 'rgba(255,152,0,0.12)' }
  };
  return map[status] || map.published;
}
