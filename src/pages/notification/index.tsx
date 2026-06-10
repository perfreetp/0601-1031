import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import TabHeader from '@/components/TabHeader';
import EmptyState from '@/components/EmptyState';
import UserAvatar from '@/components/UserAvatar';
import { mockNotifications as notifications } from '@/data/mock-notifications';
import { upcomingReminders } from '@/data/mock-calendar';
import { getNotificationTypeInfo, getCareTypeInfo, formatDate } from '@/utils';
import { useUserStore } from '@/store/user-store';
import { Notification, CalendarEvent } from '@/types';
import styles from './index.module.scss';

type TabKey = 'care' | 'interaction' | 'system';

const careSubTypes = ['care', 'water', 'fertilize', 'harvest'];
const interactionSubTypes = ['interaction', 'like', 'follow', 'comment', 'answer'];
const systemSubTypes = ['system', 'violation', 'official'];

const getTabForType = (type: string): TabKey => {
  if (careSubTypes.includes(type)) return 'care';
  if (interactionSubTypes.includes(type)) return 'interaction';
  if (systemSubTypes.includes(type)) return 'system';
  return 'system';
};

const getNotificationIcon = (type: string): string => {
  const iconMap: Record<string, string> = {
    care: '🌿',
    water: '💧',
    fertilize: '🌱',
    harvest: '🌻',
    interaction: '💬',
    like: '❤️',
    follow: '👤',
    comment: '💭',
    answer: '✅',
    system: '🔔',
    violation: '⚠️',
    official: '📢'
  };
  return iconMap[type] || '🔔';
};

const getNotificationColors = (type: string): { bg: string; color: string } => {
  const typeInfo = getNotificationTypeInfo(type);
  const colorMap: Record<string, { bg: string; color: string }> = {
    care: { bg: 'rgba(76, 175, 80, 0.12)', color: '#4CAF50' },
    water: { bg: 'rgba(100, 181, 246, 0.15)', color: '#64B5F6' },
    fertilize: { bg: 'rgba(141, 110, 99, 0.15)', color: '#8D6E63' },
    harvest: { bg: 'rgba(255, 152, 0, 0.15)', color: '#FF9800' },
    interaction: { bg: 'rgba(255, 152, 0, 0.12)', color: '#FF9800' },
    like: { bg: 'rgba(245, 63, 63, 0.12)', color: '#F53F3F' },
    follow: { bg: 'rgba(100, 181, 246, 0.12)', color: '#64B5F6' },
    comment: { bg: 'rgba(255, 152, 0, 0.12)', color: '#FF9800' },
    answer: { bg: 'rgba(0, 180, 42, 0.12)', color: '#00B42A' },
    system: { bg: 'rgba(100, 181, 246, 0.12)', color: '#64B5F6' },
    violation: { bg: 'linear-gradient(135deg, rgba(255, 125, 0, 0.18) 0%, rgba(245, 63, 63, 0.12) 100%)', color: '#FF7D00' },
    official: { bg: 'rgba(76, 175, 80, 0.15)', color: '#4CAF50' }
  };
  return colorMap[type] || { bg: typeInfo.color + '20', color: typeInfo.color };
};

const NotificationPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('care');
  const [completedCareIds, setCompletedCareIds] = useState<Set<string>>(new Set());
  const { readNotifications, markNotificationRead, markAllNotificationsRead } = useUserStore();

  usePullDownRefresh(() => {
    console.log('[NotificationPage] Pull refresh');
    setTimeout(() => Taro.stopPullDownRefresh(), 800);
  });

  const unreadCounts = useMemo(() => {
    const counts: Record<TabKey, number> = { care: 0, interaction: 0, system: 0 };
    notifications.forEach(n => {
      if (!readNotifications.has(n.id)) {
        const tab = getTabForType(n.type);
        counts[tab]++;
      }
    });
    return counts;
  }, [readNotifications]);

  const tabs = [
    { key: 'care', label: '🌿 养护提醒', badge: unreadCounts.care > 0 ? unreadCounts.care : undefined },
    { key: 'interaction', label: '💬 互动消息', badge: unreadCounts.interaction > 0 ? unreadCounts.interaction : undefined },
    { key: 'system', label: '🔔 系统通知', badge: unreadCounts.system > 0 ? unreadCounts.system : undefined }
  ];

  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => getTabForType(n.type) === activeTab);
  }, [activeTab]);

  const handleNotificationClick = useCallback((notification: Notification) => {
    if (!readNotifications.has(notification.id)) {
      markNotificationRead(notification.id);
    }

    const tab = getTabForType(notification.type);
    switch (tab) {
      case 'care':
        Taro.navigateTo({ url: '/pages/calendar/index' }).catch(e => console.error('[NotificationPage] nav error:', e));
        break;
      case 'interaction':
        if (notification.relatedVideoId) {
          Taro.navigateTo({ url: `/pages/video-detail/index?id=${notification.relatedVideoId}` }).catch(e => console.error('[NotificationPage] nav error:', e));
        } else {
          Taro.showToast({ title: '查看详情', icon: 'none' });
        }
        break;
      case 'system':
        Taro.showToast({ title: notification.title, icon: 'none' });
        break;
    }
  }, [readNotifications, markNotificationRead]);

  const handleCareAction = useCallback((id: string, action: 'do' | 'done', event?: CalendarEvent) => {
    if (action === 'do') {
      Taro.showToast({ title: '正在跳转...', icon: 'loading', duration: 500 });
      setTimeout(() => {
        Taro.navigateTo({ url: '/pages/calendar/index' }).catch(e => console.error('[NotificationPage] nav error:', e));
      }, 500);
    } else {
      setCompletedCareIds(prev => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      if (event) {
        Taro.showToast({ title: `已完成${event.plantName}的${getCareTypeInfo(event.type).label}`, icon: 'success' });
      } else {
        Taro.showToast({ title: '已标记完成', icon: 'success' });
      }
    }
  }, []);

  const handleMarkAllRead = useCallback(() => {
    filteredNotifications.forEach(n => {
      if (!readNotifications.has(n.id)) {
        markNotificationRead(n.id);
      }
    });
    Taro.showToast({ title: '已全部标为已读', icon: 'success' });
  }, [filteredNotifications, readNotifications, markNotificationRead]);

  const handleUpcomingClick = useCallback((event: CalendarEvent) => {
    Taro.navigateTo({ url: '/pages/calendar/index' }).catch(e => console.error('[NotificationPage] nav error:', e));
  }, []);

  const renderCareCard = (notification: Notification) => {
    const colors = getNotificationColors(notification.type);
    const careInfo = notification.title.includes('浇水') ? getCareTypeInfo('water')
      : notification.title.includes('施肥') ? getCareTypeInfo('fertilize')
      : notification.title.includes('收获') || notification.title.includes('丰收') ? getCareTypeInfo('harvest')
      : { label: '养护', color: '#4CAF50', bgColor: 'rgba(76, 175, 80, 0.12)', icon: '🌿' };
    const isCompleted = completedCareIds.has(notification.id);

    return (
      <View
        key={notification.id}
        className={classnames(styles.notificationCard, styles.careCard)}
        onClick={() => handleNotificationClick(notification)}
      >
        {!readNotifications.has(notification.id) && <View className={styles.unreadDot} />}
        <View className={styles.cardContent}>
          <View className={styles.careMain}>
            {notification.relatedImage ? (
              <View className={styles.plantPreview} onClick={(e) => e.stopPropagation()}>
                <Image src={notification.relatedImage} className={styles.plantImage} mode="aspectFill" />
              </View>
            ) : (
              <View className={styles.iconCircle} style={{ background: colors.bg }}>
                <Text>{careInfo.icon}</Text>
              </View>
            )}
            <View className={styles.careInfo}>
              <View className={styles.careTitleRow}>
                <View className={styles.careTag} style={{ background: careInfo.color }}>
                  <Text>{careInfo.label}</Text>
                </View>
                <Text className={styles.careTitle}>{notification.title}</Text>
              </View>
              <Text className={styles.careDesc}>{notification.content}</Text>
              <Text className={styles.cardTime}>{formatDate(notification.createdAt)}</Text>
            </View>
          </View>
          <View className={styles.careActions} onClick={(e) => e.stopPropagation()}>
            <View
              className={classnames(
                styles.actionBtn,
                isCompleted ? styles.actionDone : styles.actionPrimary
              )}
              onClick={() => handleCareAction(notification.id, isCompleted ? 'do' : 'done')}
            >
              <Text>{isCompleted ? '✓ 已完成' : careInfo.icon + ' 立即' + careInfo.label}</Text>
            </View>
            {!isCompleted && (
              <View
                className={classnames(styles.actionBtn, styles.actionSecondary)}
                onClick={() => handleCareAction(notification.id, 'do')}
              >
                <Text>查看详情</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderInteractionCard = (notification: Notification) => {
    const colors = getNotificationColors(notification.type);
    const actionText = notification.type === 'like' ? '点赞了你的作品'
      : notification.type === 'follow' ? '关注了你'
      : notification.type === 'comment' ? '评论了你的作品'
      : notification.type === 'answer' ? '回答了你的问题'
      : notification.title.includes('点赞') ? '赞了你的作品'
      : notification.title.includes('评论') ? '评论了你'
      : notification.title.includes('关注') ? '关注了你'
      : notification.title.includes('回复') ? '回复了你'
      : notification.title.includes('@') ? '@了你'
      : '与你互动';

    return (
      <View
        key={notification.id}
        className={classnames(styles.notificationCard, styles.interactionCard)}
        onClick={() => handleNotificationClick(notification)}
      >
        {!readNotifications.has(notification.id) && <View className={styles.unreadDot} />}
        <View className={styles.cardContent}>
          <View className={styles.userAvatars}>
            {notification.fromUser ? (
              <View className={styles.avatarStack}>
                <Image
                  src={notification.fromUser.avatar}
                  className={styles.singleAvatar}
                  mode="aspectFill"
                />
              </View>
            ) : (
              <View className={styles.iconCircle} style={{ background: colors.bg }}>
                <Text>{getNotificationIcon(notification.type)}</Text>
              </View>
            )}
          </View>
          <View className={styles.textContent}>
            <View className={styles.cardTitle}>
              {notification.fromUser ? (
                <Text className={styles.interactionHighlight}>{notification.fromUser.nickname}</Text>
              ) : (
                <Text>{notification.title}</Text>
              )}
            </View>
            <Text className={styles.cardContentText}>
              {notification.fromUser ? (
                <>
                  <Text>{actionText}</Text>
                  {notification.content && (
                    <Text>："{notification.content}"</Text>
                  )}
                </>
              ) : (
                notification.content
              )}
            </Text>
            <Text className={styles.cardTime}>{formatDate(notification.createdAt)}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderSystemCard = (notification: Notification) => {
    const colors = getNotificationColors(notification.type);
    const isViolation = notification.type === 'violation';
    const isOfficial = notification.type === 'official';

    return (
      <View
        key={notification.id}
        className={classnames(
          styles.notificationCard,
          styles.systemCard,
          isViolation && styles.violationCard,
          isOfficial && styles.officialCard
        )}
        onClick={() => handleNotificationClick(notification)}
      >
        {!readNotifications.has(notification.id) && <View className={styles.unreadDot} />}
        <View className={styles.cardContent}>
          <View
            className={classnames(
              styles.systemIcon,
              isViolation && styles.warningBg,
              !isViolation && !isOfficial && styles.infoBg,
              isOfficial && styles.officialBg
            )}
          >
            <Text>{getNotificationIcon(notification.type)}</Text>
          </View>
          <View className={styles.textContent}>
            <View className={styles.cardTitle}>
              <Text>{notification.title}</Text>
              <View
                className={classnames(
                  styles.systemBadge,
                  isViolation ? styles.violationBadge : isOfficial ? styles.officialBadge : undefined
                )}
              >
                <Text>{getNotificationTypeInfo(notification.type).label}</Text>
              </View>
            </View>
            <Text className={styles.cardContentText}>{notification.content}</Text>
            <Text className={styles.cardTime}>{formatDate(notification.createdAt)}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderNotification = (notification: Notification) => {
    const tab = getTabForType(notification.type);
    switch (tab) {
      case 'care':
        return renderCareCard(notification);
      case 'interaction':
        return renderInteractionCard(notification);
      case 'system':
        return renderSystemCard(notification);
      default:
        return null;
    }
  };

  const renderEmptyState = () => {
    const emptyConfigs: Record<TabKey, { icon: string; title: string; description: string }> = {
      care: { icon: '🌱', title: '暂无养护提醒', description: '植物都被照顾得很好~\n继续保持哦！' },
      interaction: { icon: '💬', title: '暂无互动消息', description: '发布更多优质作品\n与花友们一起交流吧~' },
      system: { icon: '🔔', title: '暂无系统通知', description: '所有通知都已处理完毕' }
    };
    const config = emptyConfigs[activeTab];
    return (
      <EmptyState
        className={styles.emptyState}
        icon={config.icon}
        title={config.title}
        description={config.description}
      />
    );
  };

  return (
    <View className={styles.page}>
      <View className={styles.headerRow}>
        <Text className={styles.headerTitle}>提醒中心</Text>
        {filteredNotifications.length > 0 && (
          <View className={styles.markAllBtn} onClick={handleMarkAllRead}>
            <Text>全部已读</Text>
          </View>
        )}
      </View>

      <View className={styles.tabArea}>
        <TabHeader
          tabs={tabs}
          activeKey={activeTab}
          onChange={(k) => setActiveTab(k as TabKey)}
          variant="underline"
        />
      </View>

      <ScrollView scrollY>
        {activeTab === 'care' && upcomingReminders.length > 0 && (
          <View className={styles.upcomingSection}>
            <View className={styles.upcomingHeader}>
              <Text className={styles.upcomingTitle}>⏰ 今日待办</Text>
              <Text className={styles.upcomingMore}>全部 ›</Text>
            </View>
            {upcomingReminders.map(event => {
              const careInfo = getCareTypeInfo(event.type);
              const isCompleted = completedCareIds.has('up-' + event.id);
              return (
                <View
                  key={event.id}
                  className={styles.upcomingCard}
                  onClick={() => handleUpcomingClick(event)}
                >
                  <Image
                    src={event.plantImage}
                    className={styles.upcomingPlantImg}
                    mode="aspectFill"
                  />
                  <View className={styles.upcomingInfo}>
                    <View
                      className={styles.upcomingTypeTag}
                      style={{ background: careInfo.color }}
                    >
                      <Text>{careInfo.icon} {careInfo.label}</Text>
                    </View>
                    <Text className={styles.upcomingName}>{event.plantName}</Text>
                    <Text className={styles.upcomingTime}>
                      <Text>📅</Text>
                      <Text>{event.date} {event.reminderTime || '08:00'}</Text>
                    </Text>
                  </View>
                  <View
                    className={styles.upcomingAction}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCareAction('up-' + event.id, isCompleted ? 'do' : 'done', event);
                    }}
                  >
                    <Text>{isCompleted ? '✓' : careInfo.icon.charAt(0)}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View className={styles.listSection}>
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map(renderNotification)
          ) : (
            renderEmptyState()
          )}
        </View>

        <View style={{ height: '120rpx' }} />
      </ScrollView>
    </View>
  );
};

export default NotificationPage;
