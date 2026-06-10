import { useMemo, useState } from 'react'
import { View, Text, Image, Input } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classNames from 'classnames'
import UserAvatar from '@/components/UserAvatar'
import TagButton from '@/components/TagButton'
import VideoCard from '@/components/VideoCard'
import { mockVideos, mockTopics, filterOptions } from '@/data/mock-videos'
import { mockQuestions } from '@/data/mock-qa'
import { mockUsers } from '@/data/mock-users'
import { formatNumber, formatDate } from '@/utils'
import { useUserStore } from '@/store/user-store'
import styles from './index.module.scss'

type SearchCategory = 'video' | 'topic' | 'user' | 'qa'

const Search = () => {
  const router = useRouter()
  const initialKeyword = router.params.keyword || '多肉种植'
  const [keyword, setKeyword] = useState(initialKeyword)
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('video')
  const [sortBy, setSortBy] = useState<'hot' | 'new'>('hot')
  const store = useUserStore()

  const filteredVideos = useMemo(() => {
    if (!keyword.trim()) return mockVideos.slice(0, 10)
    const kw = keyword.toLowerCase()
    const topicNameMap: Record<string, string> = {}
    mockTopics.forEach(t => { topicNameMap[t.id] = t.name.toLowerCase() })
    return mockVideos
      .filter(v => {
        const matchTitle = v.title.toLowerCase().includes(kw)
        const matchDesc = v.description.toLowerCase().includes(kw)
        const matchCare = v.careTags?.some(t => {
          const tagStr = typeof t === 'object' && t !== null
            ? `${(t as any).type || ''} ${(t as any).text || ''} ${(t as any).amount || ''} ${(t as any).note || ''}`.toLowerCase()
            : String(t).toLowerCase()
          return tagStr.includes(kw)
        })
        const matchTopic = v.topicIds?.some(tid => topicNameMap[tid]?.includes(kw))
        const matchAuthor = mockUsers.find(u => u.id === v.userId)
          ?.nickname.toLowerCase().includes(kw)
        const matchCity = mockUsers.find(u => u.id === v.userId)
          ?.city?.toLowerCase().includes(kw)
        return matchTitle || matchDesc || matchCare || matchTopic || matchAuthor || matchCity
      })
      .slice(0, 10)
  }, [keyword])

  const filteredTopics = useMemo(() => {
    if (!keyword.trim()) return mockTopics.slice(0, 5)
    const kw = keyword.toLowerCase()
    return mockTopics.filter(t =>
      t.name.toLowerCase().includes(kw) ||
      t.description.toLowerCase().includes(kw) ||
      (t as any).city?.toLowerCase().includes(kw) ||
      (t as any).season?.toLowerCase().includes(kw)
    )
  }, [keyword])

  const filteredUsers = useMemo(() => {
    if (!keyword.trim()) return mockUsers.filter(u => u.isExpert)
    const kw = keyword.toLowerCase()
    return mockUsers.filter(u =>
      u.nickname.toLowerCase().includes(kw) ||
      u.bio.toLowerCase().includes(kw) ||
      u.city?.toLowerCase().includes(kw) ||
      u.expertTag?.toLowerCase().includes(kw)
    )
  }, [keyword])

  const filteredQa = useMemo(() => {
    if (!keyword.trim()) return mockQuestions.slice(0, 5)
    const kw = keyword.toLowerCase()
    return mockQuestions.filter(q =>
      q.title.toLowerCase().includes(kw) ||
      q.content.toLowerCase().includes(kw) ||
      q.tags?.some(t => t.toLowerCase().includes(kw))
    )
  }, [keyword])

  const highlight = (text: string) => {
    if (!keyword.trim()) return text
    const regex = new RegExp(`(${keyword})`, 'gi')
    const parts = text.split(regex)
    return parts.map((p, i) =>
      p.toLowerCase() === keyword.toLowerCase()
        ? <Text key={i} className={styles.highlight}>{p}</Text>
        : <Text key={i}>{p}</Text>
    )
  }

  const handleSearch = () => {
    Taro.showToast({ title: '搜索中...', icon: 'loading', duration: 500 })
  }

  const handleClear = () => {
    setKeyword('')
  }

  const categoryList = [
    { key: 'video' as SearchCategory, label: '视频', count: filteredVideos.length },
    { key: 'topic' as SearchCategory, label: '话题', count: filteredTopics.length },
    { key: 'user' as SearchCategory, label: '用户', count: filteredUsers.length },
    { key: 'qa' as SearchCategory, label: '问答', count: filteredQa.length },
  ]

  const renderEmpty = () => (
    <View style={{ padding: '120rpx 0', textAlign: 'center' }}>
      <View style={{ fontSize: '80rpx', marginBottom: 24 }}>🔍</View>
      <Text style={{ color: '#999', fontSize: '28rpx' }}>
        没有找到"{keyword}"相关内容
      </Text>
    </View>
  )

  return (
    <View className={styles.page}>
      <View className={styles.searchBar}>
        <View className={styles.searchInputWrap}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            value={keyword}
            onInput={(e) => setKeyword(e.detail.value)}
            onConfirm={handleSearch}
            placeholder='搜索植物、话题、达人...'
            confirmType='search'
          />
          {keyword && (
            <Text onClick={handleClear} style={{ color: '#999', fontSize: '28rpx' }}>✕</Text>
          )}
        </View>
        <Text className={styles.cancelBtn} onClick={() => Taro.navigateBack()}>取消</Text>
      </View>

      <View className={styles.categoryTabs}>
        {categoryList.map(cat => (
          <View
            key={cat.key}
            className={classNames(styles.catTab, activeCategory === cat.key && styles.catTabActive)}
            onClick={() => setActiveCategory(cat.key)}
          >
            {cat.label}
            <Text className={styles.catCount}>{cat.count}</Text>
          </View>
        ))}
      </View>

      <View className={styles.filterRow}>
        <Text className={styles.resultCount}>
          共找到 {categoryList.find(c => c.key === activeCategory)?.count || 0} 个结果
        </Text>
        <View className={styles.sortOptions}>
          <Text
            className={classNames(styles.sortItem, sortBy === 'hot' && styles.sortItemActive)}
            onClick={() => setSortBy('hot')}
          >
            🔥 最热
          </Text>
          <Text
            className={classNames(styles.sortItem, sortBy === 'new' && styles.sortItemActive)}
            onClick={() => setSortBy('new')}
          >
            ⏰ 最新
          </Text>
        </View>
      </View>

      <View className={styles.resultsSection}>
        {activeCategory === 'video' && (
          filteredVideos.length === 0 ? renderEmpty() : (
            <View className={styles.videoGrid}>
              {filteredVideos.map(video => (
                <View
                  key={video.id}
                  className={styles.videoItem}
                  onClick={() => Taro.navigateTo({ url: `/pages/video-detail/index?id=${video.id}` })}
                >
                  <View className={styles.videoCover}>
                    <Image className={styles.videoImg} src={video.coverUrl} mode='aspectFill' />
                    <View className={styles.videoDuration}>00:{video.duration}</View>
                    <View className={styles.videoOverlay}>
                      <Text>▶️ {formatNumber(video.viewCount)}</Text>
                      <Text>❤️ {formatNumber(video.likeCount)}</Text>
                    </View>
                  </View>
                  <View className={styles.videoInfo}>
                    <View className={styles.videoTitle}>{highlight(video.title)}</View>
                    <View className={styles.videoMeta}>
                      <View className={styles.authorInfo}>
                        <UserAvatar userId={video.userId} size='xs' />
                        <Text className={styles.authorName}>
                          {mockUsers.find(u => u.id === video.userId)?.nickname}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )
        )}

        {activeCategory === 'topic' && (
          filteredTopics.length === 0 ? renderEmpty() : (
            <View className={styles.topicList}>
              {filteredTopics.map(topic => (
                <View
                  key={topic.id}
                  className={styles.topicCard}
                  onClick={() => Taro.navigateTo({ url: `/pages/topic/index?id=${topic.id}` })}
                >
                  <View className={styles.topicIcon}>{topic.icon}</View>
                  <View className={styles.topicInfo}>
                    <View className={styles.topicTitle}>{highlight(topic.name)}</View>
                    <View className={styles.topicDesc}>{highlight(topic.description)}</View>
                    <View className={styles.topicStats}>
                      <Text>📹 {formatNumber(topic.videoCount)} 视频</Text>
                      <Text>👥 {formatNumber(topic.memberCount)} 参与</Text>
                    </View>
                  </View>
                  <TagButton variant='primary' size='sm'>
                    加入
                  </TagButton>
                </View>
              ))}
            </View>
          )
        )}

        {activeCategory === 'user' && (
          filteredUsers.length === 0 ? renderEmpty() : (
            <View className={styles.userList}>
              {filteredUsers.map(user => {
                const isFollowed = store.isFollowed(user.id)
                return (
                  <View key={user.id} className={styles.userCard}>
                    <UserAvatar userId={user.id} size='xl' showExpert />
                    <View className={styles.userInfo}>
                      <View className={styles.userNameRow}>
                        <Text className={styles.userName}>{highlight(user.nickname)}</Text>
                        {user.isExpert && <Text className={styles.expertBadge}>种植达人</Text>}
                      </View>
                      <View className={styles.userBio}>{highlight(user.bio)}</View>
                      <View className={styles.userStats}>
                        <Text>📹 {formatNumber(user.videosCount)} 作品</Text>
                        <Text>👥 {formatNumber(user.followersCount)} 粉丝</Text>
                      </View>
                    </View>
                    <TagButton
                      variant={isFollowed ? 'outline' : 'primary'}
                      size='sm'
                      onClick={() => store.toggleFollow(user.id)}
                    >
                      {isFollowed ? '已关注' : '关注'}
                    </TagButton>
                  </View>
                )
              })}
            </View>
          )
        )}

        {activeCategory === 'qa' && (
          filteredQa.length === 0 ? renderEmpty() : (
            <View className={styles.qaList}>
              {filteredQa.map(q => {
                const questioner = mockUsers.find(u => u.id === q.userId)
                return (
                  <View
                    key={q.id}
                    className={styles.qaCard}
                    onClick={() => Taro.navigateTo({ url: `/pages/qa-detail/index?id=${q.id}` })}
                  >
                    <View className={styles.qaTag}>❓ 提问</View>
                    <View className={styles.qaTitle}>{highlight(q.title)}</View>
                    <View className={styles.qaMeta}>
                      <View className={styles.qaAuthor}>
                        <UserAvatar userId={q.userId} size='xs' />
                        <Text>{questioner?.nickname}</Text>
                        <Text>· {formatDate(q.createdAt)}</Text>
                      </View>
                      <View className={styles.qaStats}>
                        <Text>💬 {q.answersCount} 回答</Text>
                        <Text className={styles.hotBadge}>🔥 {formatNumber(q.viewCount)}</Text>
                      </View>
                    </View>
                  </View>
                )
              })}
            </View>
          )
        )}
      </View>
    </View>
  )
}

export default Search
