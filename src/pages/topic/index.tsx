import { useMemo, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classNames from 'classnames'
import UserAvatar from '@/components/UserAvatar'
import { mockTopics, mockVideos } from '@/data/mock-videos'
import { mockUsers } from '@/data/mock-users'
import { formatNumber, formatDate } from '@/utils'
import { useUserStore } from '@/store/user-store'
import styles from './index.module.scss'

type TopicTab = 'hot' | 'new' | 'rank'

const Topic = () => {
  const router = useRouter()
  const topicId = router.params.id || mockTopics[0].id
  const topic = useMemo(() => mockTopics.find(t => t.id === topicId) || mockTopics[0], [topicId])
  const store = useUserStore()

  const [activeTab, setActiveTab] = useState<TopicTab>('hot')
  const isJoined = store.isJoinedTopic(topicId)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState<'hot' | 'new'>('hot')

  const topicVideos = mockVideos
    .filter(v => v.topicIds?.includes(topicId))
    .sort((a, b) => {
      if (sortBy === 'hot') return b.viewCount - a.viewCount
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
    .slice(0, 10)

  const topContributors = mockUsers
    .filter(u => u.isExpert)
    .slice(0, 5)
    .map((user, idx) => ({
      user,
      contribution: [128, 96, 72, 58, 43][idx],
    }))

  const activeMembers = mockUsers.slice(0, 6)

  const handleJoin = () => {
    store.toggleJoinTopic(topicId)
    Taro.showToast({
      title: !isJoined ? '成功加入话题' : '已退出话题',
      icon: 'success'
    })
  }

  const handleShare = () => {
    Taro.showShareMenu({ withShareTicket: true })
    Taro.showToast({ title: '点击右上角分享', icon: 'none' })
  }

  const handlePost = () => {
    Taro.navigateTo({ url: '/pages/camera/index?fromTopic=' + topicId })
  }

  const getRankBadgeClass = (rank: number) => {
    if (rank === 1) return styles.rank1
    if (rank === 2) return styles.rank2
    if (rank === 3) return styles.rank3
    return styles.rankOther
  }

  return (
    <View className={styles.page}>
      <View className={styles.topicHeader}>
        <View className={classNames(styles.decorCircle, styles.decor1)} />
        <View className={classNames(styles.decorCircle, styles.decor2)} />

        <View className={styles.topicIconRow}>
          <View className={styles.topicIcon}>{topic.icon}</View>
          <Text className={styles.topicTitleText}>{topic.name}</Text>
        </View>

        <View className={styles.topicDesc}>{topic.description}</View>

        <View className={styles.topicStatsRow}>
          <View className={styles.topicStat}>
            <Text className={styles.statNum}>{formatNumber(topic.videoCount)}</Text>
            <Text className={styles.statLabel}>视频作品</Text>
          </View>
          <View className={styles.topicStat}>
            <Text className={styles.statNum}>{formatNumber(topic.memberCount)}</Text>
            <Text className={styles.statLabel}>话题成员</Text>
          </View>
          <View className={styles.topicStat}>
            <Text className={styles.statNum}>{formatNumber(topic.viewCount || 580000)}</Text>
            <Text className={styles.statLabel}>浏览量</Text>
          </View>
        </View>

        <View className={styles.membersPreview}>
          <View className={styles.avatarsStack}>
            {activeMembers.slice(0, 5).map(member => (
              <View key={member.id} className={styles.avatarItem}>
                <UserAvatar userId={member.id} size='sm' />
              </View>
            ))}
            <View className={styles.moreMembers}>
              +{Math.floor(topic.memberCount / 1000)}k
            </View>
          </View>
          <Text className={styles.joinStatus}>
            {isJoined ? '✅ 你已加入此话题' : '快加入和花友们一起记录吧~'}
          </Text>
        </View>
      </View>

      <View className={styles.navTabs}>
        <Text
          className={classNames(styles.navTab, activeTab === 'hot' && styles.navTabActive)}
          onClick={() => setActiveTab('hot')}
        >
          🔥 热门作品
        </Text>
        <Text
          className={classNames(styles.navTab, activeTab === 'new' && styles.navTabActive)}
          onClick={() => setActiveTab('new')}
        >
          ⏰ 最新发布
        </Text>
        <Text
          className={classNames(styles.navTab, activeTab === 'rank' && styles.navTabActive)}
          onClick={() => setActiveTab('rank')}
        >
          🏆 贡献榜
        </Text>
      </View>

      {activeTab === 'rank' ? (
        <View className={styles.rankSection}>
          <Text className={styles.rankTitle}>🏆 本月贡献榜 · TOP 5</Text>
          <View className={styles.rankList}>
            {topContributors.map((item, idx) => (
              <View key={item.user.id} className={styles.rankItem}>
                <View className={classNames(styles.rankBadge, getRankBadgeClass(idx + 1))}>
                  {idx + 1}
                </View>
                <UserAvatar userId={item.user.id} size='md' showExpert />
                <View className={styles.rankUserInfo}>
                  <View className={styles.rankName}>
                    {item.user.nickname}
                    {item.user.isExpert && (
                      <Text style={{
                        fontSize: '18rpx',
                        color: '#fff',
                        background: 'linear-gradient(135deg, #FF9800, #FFC107)',
                        padding: '2rpx 10rpx',
                        borderRadius: '20rpx'
                      }}>达人</Text>
                    )}
                  </View>
                  <View className={styles.rankDesc}>
                    {formatNumber(item.user.followersCount)} 粉丝 · {item.contribution}条视频
                  </View>
                </View>
                <Text className={styles.rankValue}>{item.contribution}作品</Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View className={styles.contentSection}>
          <View className={styles.toolbarRow}>
            <View className={styles.viewToggle}>
              <Text
                className={classNames(styles.toggleBtn, viewMode === 'grid' && styles.toggleBtnActive)}
                onClick={() => setViewMode('grid')}
              >
                ⊞
              </Text>
              <Text
                className={classNames(styles.toggleBtn, viewMode === 'list' && styles.toggleBtnActive)}
                onClick={() => setViewMode('list')}
              >
                ☰
              </Text>
            </View>
            <View className={styles.sortBtns}>
              <Text
                className={classNames(styles.sortBtn, sortBy === 'hot' && styles.sortBtnActive)}
                onClick={() => setSortBy('hot')}
              >
                🔥 最热
              </Text>
              <Text
                className={classNames(styles.sortBtn, sortBy === 'new' && styles.sortBtnActive)}
                onClick={() => setSortBy('new')}
              >
                ⏰ 最新
              </Text>
            </View>
          </View>

          {topicVideos.length === 0 ? (
            <View style={{ padding: '120rpx 0', textAlign: 'center' }}>
              <View style={{ fontSize: '80rpx', marginBottom: 24 }}>🌱</View>
              <Text style={{ color: '#999', fontSize: '28rpx' }}>
                还没有作品，快来发布第一个吧！
              </Text>
            </View>
          ) : (
            <View className={styles.videoGrid}>
              {topicVideos.map(video => {
                const author = mockUsers.find(u => u.id === video.userId)
                return (
                  <View
                    key={video.id}
                    className={styles.videoItem}
                    onClick={() => Taro.navigateTo({ url: `/pages/video-detail/index?id=${video.id}` })}
                  >
                    <View className={styles.videoCover}>
                      <Image className={styles.videoImg} src={video.coverUrl} mode='aspectFill' />
                      <View className={styles.videoDur}>00:{video.duration}</View>
                      <View className={styles.overlay}>
                        <Text>▶️ {formatNumber(video.viewCount)}</Text>
                        <Text>❤️ {formatNumber(video.likeCount)}</Text>
                      </View>
                    </View>
                    <View className={styles.videoDetail}>
                      <View className={styles.videoTitle}>{video.title}</View>
                      <View className={styles.videoAuthor}>
                        <View className={styles.authorLeft}>
                          <UserAvatar userId={video.userId} size='xs' />
                          <Text className={styles.authorName}>{author?.nickname}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                )
              })}
            </View>
          )}
        </View>
      )}

      <View className={styles.bottomActions}>
        <View className={styles.btnShare} onClick={handleShare}>
          ⇪
        </View>
        <View
          className={classNames(styles.btnJoin, isJoined && styles.btnJoined)}
          onClick={handleJoin}
        >
          {isJoined ? '✅ 已加入' : '🌿 加入话题'}
        </View>
        <View className={styles.btnPost} onClick={handlePost}>
          🎬 发布作品
        </View>
      </View>
    </View>
  )
}

export default Topic
