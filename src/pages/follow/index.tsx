import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import VideoCard from '@/components/VideoCard';
import UserAvatar from '@/components/UserAvatar';
import TabHeader from '@/components/TabHeader';
import { followVideos } from '@/data/mock-videos';
import { mockQuestions } from '@/data/mock-qa';
import { expertUsers, mockUsers } from '@/data/mock-users';
import { formatDate, formatNumber } from '@/utils';
import { useUserStore } from '@/store/user-store';
import styles from './index.module.scss';

type TabType = 'updates' | 'qa' | 'experts';

const FollowPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('updates');
  const { followedUsers, toggleFollow } = useUserStore();

  usePullDownRefresh(() => {
    console.log('[FollowPage] Pull refresh');
    setTimeout(() => Taro.stopPullDownRefresh(), 800);
  });

  const tabs = [
    { key: 'updates', label: '👥 好友动态' },
    { key: 'qa', label: '❓ 问答广场' },
    { key: 'experts', label: '⭐ 推荐达人' }
  ];

  const handleQuestionClick = useCallback((id: string) => {
    Taro.navigateTo({
      url: `/pages/qa-detail/index?id=${id}`
    }).catch(e => console.error('[FollowPage] nav error:', e));
  }, []);

  const handleAskClick = useCallback(() => {
    Taro.showToast({ title: '发起短视频提问', icon: 'none' });
  }, []);

  return (
    <View className={styles.page}>
      {/* Tabs */}
      <View className={styles.tabArea}>
        <TabHeader
          tabs={tabs}
          activeKey={activeTab}
          onChange={(k) => setActiveTab(k as TabType)}
          variant="underline"
        />
      </View>

      <ScrollView scrollY>
        {/* 好友动态 Tab */}
        {activeTab === 'updates' && (
          <>
            {/* 故事圈 */}
            <View className={styles.storiesSection}>
              <View className={styles.sectionTitle}>
                <Text className={styles.titleText}>💫 好友更新</Text>
                <Text className={styles.moreText}>全部 ›</Text>
              </View>
              <ScrollView scrollX enhanced showScrollbar={false} className={styles.storiesList}>
                <View className={styles.storyItem}>
                  <View className={classnames(styles.storyAvatar, styles.addStory)}>
                    <Text className={styles.addStoryIcon}>＋</Text>
                  </View>
                  <Text className={styles.storyName}>发布</Text>
                </View>
                {mockUsers.slice(0, 8).map(user => (
                  <View key={user.id} className={styles.storyItem}>
                    <View className={styles.storyAvatar}>
                      <Image
                        src={user.avatar}
                        className={styles.storyAvatarImg}
                        mode="aspectFill"
                        onError={(e) => console.error('story image error:', e)}
                      />
                    </View>
                    <Text className={styles.storyName}>{user.nickname}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>

            {/* Feed */}
            <View className={styles.feedSection}>
              {followVideos.length > 0 ? (
                followVideos.map(video => (
                  <VideoCard key={video.id} video={video} variant="list" />
                ))
              ) : (
                <View className={styles.emptyFeed}>
                  <Text className={styles.emptyIcon}>🌱</Text>
                  <Text className={styles.emptyTitle}>还没有好友动态</Text>
                  <Text className={styles.emptyDesc}>
                    关注更多种植爱好者{'\n'}
                    第一时间看到他们的作品更新
                  </Text>
                  <View
                    onClick={() => setActiveTab('experts')}
                    style={{
                      padding: '16rpx 32rpx',
                      background: 'linear-gradient(135deg, #81C784 0%, #4CAF50 100%)',
                      borderRadius: '48rpx',
                      color: '#fff',
                      fontSize: '26rpx',
                      fontWeight: 500,
                      boxShadow: '0 4rpx 16rpx rgba(76,175,80,0.3)'
                    }}
                  >
                    <Text>去关注达人</Text>
                  </View>
                </View>
              )}
            </View>
          </>
        )}

        {/* 问答广场 Tab */}
        {activeTab === 'qa' && (
          <View className={styles.qaSection}>
            {mockQuestions.slice(0, 6).map(q => (
              <View
                key={q.id}
                className={styles.qaCard}
                onClick={() => handleQuestionClick(q.id)}
              >
                <View className={styles.qaHeader}>
                  <UserAvatar avatar={q.author.avatar} size="xs" />
                  <Text style={{ fontSize: '24rpx', color: '#5A6A5A', flex: 1 }}>
                    {q.author.nickname}
                  </Text>
                  <View className={styles.qaBadge}><Text>问答</Text></View>
                  <Text className={styles.qaTime}>{formatDate(q.createdAt)}</Text>
                </View>
                <Text className={styles.qaQuestion}>❓ {q.title}</Text>
                <View className={styles.qaContent}>
                  <Image
                    src={q.videoCover}
                    className={styles.qaCover}
                    mode="aspectFill"
                    onError={(e) => console.error('qa cover error:', e)}
                  />
                  <Text className={styles.qaDesc}>{q.content}</Text>
                </View>
                <View className={styles.qaFooter}>
                  <View className={styles.qaInvite}>
                    {q.invitedExperts && q.invitedExperts.length > 0 && (
                      <>
                        <Text className={styles.qaInviteLabel}>已邀请：</Text>
                        <View className={styles.inviteAvatars}>
                          {q.invitedExperts.slice(0, 3).map(ex => (
                            <Image
                              key={ex.id}
                              src={ex.avatar}
                              className={styles.inviteAvatar}
                              mode="aspectFill"
                            />
                          ))}
                        </View>
                      </>
                    )}
                  </View>
                  <View className={styles.qaStats}>
                    <Text className={styles.qaStat}>💬 {q.answersCount}</Text>
                    <Text className={styles.qaStat}>👁 {formatNumber(q.views)}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* 推荐达人 Tab */}
        {activeTab === 'experts' && (
          <View className={styles.expertSection}>
            <View style={{ marginBottom: '24rpx' }}>
              <Text style={{ fontSize: '28rpx', fontWeight: 600, color: '#2E3A2E' }}>
                ⭐ 为你推荐
              </Text>
              <Text style={{ fontSize: '22rpx', color: '#8A9A8A', marginLeft: '12rpx' }}>
                关注后查看他们的种植经验
              </Text>
            </View>
            <View className={styles.expertList}>
              {expertUsers.map(expert => (
                <View key={expert.id} className={styles.expertCard}>
                  <View className={styles.expertAvatar}>
                    <Image
                      src={expert.avatar}
                      className={styles.expertAvatarImg}
                      mode="aspectFill"
                      onError={(e) => console.error('expert avatar error:', e)}
                    />
                  </View>
                  <Text className={styles.expertName}>{expert.nickname}</Text>
                  {expert.expertTag && (
                    <Text className={styles.expertTag}>{expert.expertTag}</Text>
                  )}
                  <Text className={styles.expertBio}>{expert.bio}</Text>
                  <View className={styles.expertBio} style={{ color: '#8A9A8A', fontSize: '20rpx', marginBottom: '16rpx' }}>
                    <Text>📍 {expert.location}</Text>
                    <Text> · </Text>
                    <Text>{formatNumber(expert.followers || 0)} 关注</Text>
                  </View>
                  <View
                    className={classnames(styles.followBtn, followedUsers.includes(expert.id) && styles.followed)}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFollow(expert.id);
                    }}
                  >
                    <Text>{followedUsers.includes(expert.id) ? '✓ 已关注' : '+ 关注'}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: '120rpx' }} />
      </ScrollView>

      {/* 提问按钮 */}
      <View className={styles.askBtn} onClick={handleAskClick}>
        <Text className={styles.askIcon}>❓</Text>
        <Text className={styles.askText}>提问</Text>
      </View>
    </View>
  );
};

export default FollowPage;
