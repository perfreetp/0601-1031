import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Input, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import VideoCard from '@/components/VideoCard';
import TagButton from '@/components/TagButton';
import TabHeader from '@/components/TabHeader';
import { mockVideos, hotTopics, plantTypes, seasons, cities } from '@/data/mock-videos';
import styles from './index.module.scss';

const HomePage: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [selectedPlant, setSelectedPlant] = useState<string>('');
  const [selectedSeason, setSelectedSeason] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [sortMode, setSortMode] = useState<'hot' | 'new'>('hot');
  const [viewMode, setViewMode] = useState<'waterfall' | 'list'>('waterfall');

  useDidShow(() => {
    console.log('[HomePage] Page did show');
  });

  usePullDownRefresh(() => {
    console.log('[HomePage] Pull down refresh triggered');
    setTimeout(() => {
      Taro.stopPullDownRefresh().catch((e) => console.error('stopPullDownRefresh error:', e));
    }, 1000);
  });

  const handleSearch = useCallback(() => {
    if (searchText.trim()) {
      Taro.navigateTo({
        url: `/pages/search/index?keyword=${encodeURIComponent(searchText)}`
      }).catch((e) => console.error('[HomePage] navigate error:', e));
    }
  }, [searchText]);

  const handleTopicClick = useCallback((topicId: string) => {
    Taro.navigateTo({
      url: `/pages/topic/index?id=${topicId}`
    }).catch((e) => console.error('[HomePage] navigate error:', e));
  }, []);

  const handleNotification = useCallback(() => {
    Taro.navigateTo({
      url: '/pages/notification/index'
    }).catch((e) => console.error('[HomePage] navigate error:', e));
  }, []);

  const sortTabs = [
    { key: 'hot', label: '🔥 热门' },
    { key: 'new', label: '✨ 最新' }
  ];

  const filteredVideos = mockVideos.filter(v => {
    if (selectedPlant && v.plantType !== selectedPlant) return false;
    if (selectedSeason && v.season !== selectedSeason) return false;
    if (selectedCity && v.city !== selectedCity) return false;
    return true;
  });

  return (
    <View className={styles.homePage}>
      {/* 顶部搜索和标题 */}
      <View className={styles.header}>
        <View className={styles.searchBar} onClick={handleSearch}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索植物、话题、用户..."
            placeholderClass={styles.searchPlaceholder}
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            onConfirm={handleSearch}
            confirmType="search"
          />
        </View>

        <View className={styles.headerTitle}>
          <Text className={styles.titleText}>绿芽 GrowGram 🌱</Text>
          <View className={styles.headerActions}>
            <View className={styles.headerBtn} onClick={handleNotification}>
              <Text className={styles.btnIcon}>🔔</Text>
              <View className={styles.badgeDot} />
            </View>
          </View>
        </View>

        {/* 筛选栏 */}
        <View className={styles.filterSection}>
          <View className={classnames(styles.filterRow, 'flexRow')}>
            <Text className={styles.filterLabel}>🌿 植物：</Text>
            <ScrollView scrollX enhanced showScrollbar={false}>
              <View className={styles.filterTags}>
                <TagButton
                  label="全部"
                  size="sm"
                  variant="pills"
                  active={!selectedPlant}
                  onClick={() => setSelectedPlant('')}
                />
                {plantTypes.slice(0, 6).map(plant => (
                  <TagButton
                    key={plant}
                    label={plant}
                    size="sm"
                    variant="pills"
                    active={selectedPlant === plant}
                    onClick={() => setSelectedPlant(plant === selectedPlant ? '' : plant)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          <View className={classnames(styles.filterRow, 'flexRow')} style={{ marginTop: '16rpx' }}>
            <Text className={styles.filterLabel}>🌤 季节：</Text>
            <ScrollView scrollX enhanced showScrollbar={false}>
              <View className={styles.filterTags}>
                <TagButton
                  label="全部"
                  size="sm"
                  variant="outline"
                  active={!selectedSeason}
                  onClick={() => setSelectedSeason('')}
                />
                {seasons.map(s => (
                  <TagButton
                    key={s}
                    label={s}
                    size="sm"
                    variant="outline"
                    active={selectedSeason === s}
                    onClick={() => setSelectedSeason(s === selectedSeason ? '' : s)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          <View className={classnames(styles.filterRow, 'flexRow')} style={{ marginTop: '16rpx' }}>
            <Text className={styles.filterLabel}>📍 城市：</Text>
            <ScrollView scrollX enhanced showScrollbar={false}>
              <View className={styles.filterTags}>
                <TagButton
                  label="全部"
                  size="sm"
                  variant="outline"
                  active={!selectedCity}
                  onClick={() => setSelectedCity('')}
                />
                {cities.slice(0, 5).map(c => (
                  <TagButton
                    key={c}
                    label={c}
                    size="sm"
                    variant="outline"
                    active={selectedCity === c}
                    onClick={() => setSelectedCity(c === selectedCity ? '' : c)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </View>

      {/* 热门话题 */}
      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>🔥 热门话题</Text>
        <View className={styles.sectionMore}>
          <Text>查看更多</Text>
          <Text>›</Text>
        </View>
      </View>

      <ScrollView
        scrollX
        enhanced
        showScrollbar={false}
        className={styles.topicsSlider}
      >
        {hotTopics.map(topic => (
          <View
            key={topic.id}
            className={styles.topicCard}
            onClick={() => handleTopicClick(topic.id)}
          >
            <Image
              src={topic.cover}
              className={styles.topicCover}
              mode="aspectFill"
              onError={(e) => console.error('[HomePage] topic image error:', e)}
            />
            {topic.isHot && (
              <View className={styles.topicBadge}>
                <Text className={styles.badgeText}>HOT</Text>
              </View>
            )}
            <View className={styles.topicInfo}>
              <Text className={styles.topicName}>{topic.name}</Text>
              <Text className={styles.topicDesc}>{topic.description}</Text>
              <View className={styles.topicStats}>
                <Text className={styles.topicStat}>📹 {topic.worksCount} 作品</Text>
                <Text className={styles.topicStat}>👥 {topic.participantsCount} 参与</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <View className={styles.contentArea}>
        {/* 排序Tab */}
        <TabHeader
          tabs={sortTabs}
          activeKey={sortMode}
          onChange={(k) => setSortMode(k as 'hot' | 'new')}
          variant="pills"
          scrollable
        />

        {/* 视图切换 */}
        <View className={styles.viewToggle}>
          <View
            className={classnames(styles.toggleBtn, viewMode === 'waterfall' && styles.active)}
            onClick={() => setViewMode('waterfall')}
          >
            <Text className={styles.toggleText}>▦ 瀑布流</Text>
          </View>
          <View
            className={classnames(styles.toggleBtn, viewMode === 'list' && styles.active)}
            onClick={() => setViewMode('list')}
          >
            <Text className={styles.toggleText}>☰ 列表</Text>
          </View>
        </View>

        {/* 视频内容 */}
        {viewMode === 'waterfall' ? (
          <View className={styles.waterfall}>
            {filteredVideos.map(video => (
              <View key={video.id} className={styles.waterfallItem}>
                <VideoCard video={video} variant="waterfall" />
              </View>
            ))}
          </View>
        ) : (
          <View>
            {filteredVideos.map(video => (
              <VideoCard key={video.id} video={video} variant="list" />
            ))}
          </View>
        )}

        <View className={styles.loadMore}>
          <Text className={styles.loadMoreText}>
            {filteredVideos.length > 0 ? '— 已经到底啦 —' : '暂无匹配内容'}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default HomePage;
