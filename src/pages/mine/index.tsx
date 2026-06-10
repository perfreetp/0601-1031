import React, { useCallback } from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useUserStore } from '@/store/user-store';
import { mockWorks, mockCollections } from '@/data/mock-notifications';
import { formatNumber } from '@/utils';
import styles from './index.module.scss';

const MinePage: React.FC = () => {
  const { currentUser, readNotifications } = useUserStore();

  const unreadCount = 5 - readNotifications.size;

  const goWorks = useCallback((tab = 'all') => {
    Taro.navigateTo({
      url: `/pages/works/index?tab=${tab}`
    }).catch(e => console.error('[MinePage] nav error:', e));
  }, []);

  const goNotification = useCallback(() => {
    Taro.navigateTo({
      url: '/pages/notification/index'
    }).catch(e => console.error('[MinePage] nav error:', e));
  }, []);

  const drafts = mockWorks.filter(w => w.status === 'draft');
  const published = mockWorks.filter(w => w.status === 'published');

  const menuItems = [
    { icon: '🗂️', title: '作品管理', subtitle: '草稿、合集、权限、评论', count: mockWorks.length, onClick: () => goWorks() },
    { icon: '📅', title: '我的种植日历', subtitle: '查看养护记录', count: undefined, onClick: () => Taro.switchTab({ url: '/pages/calendar/index' }) },
    { icon: '🌿', title: '我关注的植物', subtitle: '番茄 · 多肉 · 薄荷', count: 12, onClick: () => Taro.showToast({ title: '我的植物', icon: 'none' }) },
    { icon: '❤️', title: '我的收藏', subtitle: '喜欢的作品和教程', count: 48, onClick: () => Taro.showToast({ title: '我的收藏', icon: 'none' }) },
    { icon: '🎖️', title: '种植成就', subtitle: '收获 · 连续打卡', count: undefined, onClick: () => Taro.showToast({ title: '成就中心', icon: 'none' }) },
    { icon: '⚙️', title: '设置', subtitle: '隐私 · 通知 · 账号', count: undefined, onClick: () => Taro.showToast({ title: '设置', icon: 'none' }) }
  ];

  return (
    <ScrollView scrollY className={styles.page}>
      {/* Header */}
      <View className={styles.header}>
        <View className={styles.topRow}>
          <View className={styles.topIcon} onClick={() => Taro.showToast({ title: '扫一扫', icon: 'none' })}>
            <Text>📷</Text>
          </View>
          <View className={styles.topIcon} onClick={goNotification}>
            <Text>🔔</Text>
            {unreadCount > 0 && <View className={styles.topBadge}><Text>{unreadCount}</Text></View>}
          </View>
          <View className={styles.topIcon} onClick={() => Taro.showToast({ title: '设置', icon: 'none' })}>
            <Text>⚙️</Text>
          </View>
        </View>

        <View className={styles.userInfo}>
          <View className={styles.avatarWrapper}>
            <Image
              src={currentUser.avatar}
              className={styles.avatar}
              mode="aspectFill"
              onError={(e) => console.error('avatar error:', e)}
            />
            <View className={styles.editIcon} onClick={() => Taro.showToast({ title: '编辑资料', icon: 'none' })}>
              <Text>✏️</Text>
            </View>
          </View>
          <View className={styles.infoContent}>
            <View className={styles.nameRow}>
              <Text className={styles.userName}>{currentUser.nickname}</Text>
              {currentUser.isExpert && (
                <View className={styles.expertBadge}><Text>🌱 种植达人</Text></View>
              )}
            </View>
            <Text className={styles.bioText}>{currentUser.bio}</Text>
            <View className={styles.locationRow}>
              <Text style={{ fontSize: '22rpx', color: 'rgba(255,255,255,0.7)' }}>📍</Text>
              <Text className={styles.locationText}>{currentUser.location}</Text>
            </View>
          </View>
        </View>

        <View className={styles.statsRow}>
          {[
            { value: currentUser.worksCount || 5, label: '作品' },
            { value: currentUser.followers || 12, label: '粉丝' },
            { value: currentUser.following || 36, label: '关注' },
            { value: 128, label: '获赞' }
          ].map((s, i) => (
            <View key={i} className={styles.statItem}>
              <Text className={styles.statValue}>{formatNumber(s.value)}</Text>
              <Text className={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 草稿提示 */}
      {drafts.length > 0 && (
        <View style={{ marginTop: '-32rpx', position: 'relative', zIndex: 5 }}>
          <View className={styles.draftHint}>
            <Text className={styles.draftIcon}>📝</Text>
            <Text className={styles.draftText}>你有 {drafts.length} 个未发布的草稿</Text>
            <View className={styles.draftBtn} onClick={() => goWorks('draft')}>
              <Text>继续编辑</Text>
            </View>
          </View>
        </View>
      )}

      {/* 作品卡片 */}
      <View className={styles.menuSection}>
        <View className={styles.menuHeader}>
          <Text className={styles.menuTitle}>📹 我的作品</Text>
          <Text className={styles.menuMore} onClick={() => goWorks()}>全部 ›</Text>
        </View>
        <View className={styles.worksGrid}>
          {published.slice(0, 4).map(w => (
            <View key={w.id} className={styles.workPreview} onClick={() => goWorks()}>
              <Image src={w.cover} className={styles.workCover} mode="aspectFill" />
              <View className={styles.workBadge}>
                <Text>👁 {formatNumber(w.views)}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 合集 */}
      <View className={styles.menuSection}>
        <View className={styles.menuHeader}>
          <Text className={styles.menuTitle}>📚 我的合集</Text>
          <Text className={styles.menuMore} onClick={() => goWorks('collections')}>管理 ›</Text>
        </View>
        <View className={styles.worksGrid}>
          {mockCollections.map(c => (
            <View key={c.id} className={styles.workPreview} onClick={() => goWorks('collections')}>
              <Image src={c.cover} className={styles.workCover} mode="aspectFill" />
              <View className={styles.workBadge} style={{ background: 'rgba(76,175,80,0.9)' }}>
                <Text>📁 {c.worksCount}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 菜单列表 */}
      <View className={styles.menuSection}>
        <View className={styles.menuItems}>
          {menuItems.map((item, idx) => (
            <View key={idx} className={styles.menuItem} onClick={item.onClick}>
              <View className={styles.menuIcon}><Text>{item.icon}</Text></View>
              <View className={styles.menuItemContent}>
                <Text className={styles.menuItemTitle}>{item.title}</Text>
                {item.subtitle && <Text className={styles.menuItemSubtitle}>{item.subtitle}</Text>}
              </View>
              <View className={styles.menuRight}>
                {item.count !== undefined && (
                  <Text className={styles.menuCount}>{item.count}</Text>
                )}
                <Text className={styles.menuArrow}>›</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={{ height: '120rpx' }} />
    </ScrollView>
  );
};

export default MinePage;
