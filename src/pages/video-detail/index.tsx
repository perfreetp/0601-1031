import { useMemo, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useDidShow, useRouter } from '@tarojs/taro'
import UserAvatar from '@/components/UserAvatar'
import TagButton from '@/components/TagButton'
import { mockVideos } from '@/data/mock-videos'
import { mockUsers } from '@/data/mock-users'
import { mockComments } from '@/data/mock-notifications'
import { formatNumber, formatDate, getCareTypeInfo } from '@/utils'
import { useUserStore } from '@/store/user-store'
import styles from './index.module.scss'

const VideoDetail = () => {
  const router = useRouter()
  const videoId = router.params.id || mockVideos[0].id
  const video = useMemo(() => mockVideos.find(v => v.id === videoId) || mockVideos[0], [videoId])
  const author = mockUsers.find(u => u.id === video?.userId) || mockUsers[0]
  const comments = mockComments.filter(c => c.videoId === videoId).slice(0, 5)
  const store = useUserStore()
  const isLiked = store.likedVideos.has(videoId)
  const isFollowed = store.followedUsers.has(author.id)

  const handleLike = () => {
    store.toggleLike(videoId)
  }

  const handleFollow = () => {
    store.toggleFollow(author.id)
    Taro.showToast({
      title: isFollowed ? '已取消关注' : '关注成功',
      icon: 'success'
    })
  }

  const handleShare = () => {
    Taro.showShareMenu({ withShareTicket: true })
  }

  const careTagStyleMap = {
    water: styles.waterTag,
    fertilize: styles.fertilizeTag,
    prune: styles.pruneTag,
    harvest: styles.harvestTag,
    plant: styles.plantTag
  }

  return (
    <View className={styles.page}>
      <View className={styles.videoSection}>
        <Image
          className={styles.videoCover}
          src={video.coverUrl}
          mode='aspectFill'
        />
        <View className={styles.playIcon}>▶</View>
        <View className={styles.videoDuration}>00:{video.duration}</View>
      </View>

      <View className={styles.infoSection}>
        <View className={styles.authorRow}>
          <View className={styles.authorInfo}>
            <UserAvatar userId={author.id} size='lg' />
            <View className={styles.authorText}>
              <View className={styles.authorName}>
                {author.nickname}
                {author.isExpert && <Text className={styles.expertBadge}>达人</Text>}
              </View>
              <View className={styles.authorMeta}>
                {formatNumber(author.followersCount)} 粉丝 · {formatDate(video.createdAt)}
              </View>
            </View>
          </View>
          <TagButton
            variant={isFollowed ? 'outline' : 'primary'}
            size='sm'
            onClick={handleFollow}
          >
            {isFollowed ? '已关注' : '+ 关注'}
          </TagButton>
        </View>

        <View className={styles.videoTitle}>{video.title}</View>
        <View className={styles.videoDesc}>{video.description}</View>

        {video.careTags && video.careTags.length > 0 && (
          <View className={styles.careTags}>
            {video.careTags.map((tag, idx) => {
              const isObject = typeof tag === 'object' && tag !== null;
              const careType: any = isObject ? (tag as any).type : tag;
              const info = getCareTypeInfo(careType)
              return (
                <View key={idx} className={`${styles.careTag} ${careTagStyleMap[careType] || ''}`}>
                  <Text>{info.icon}</Text>
                  <Text>{info.label}</Text>
                </View>
              )
            })}
          </View>
        )}

        {video.topicIds && video.topicIds.length > 0 && (
          <View className={styles.topicTags}>
            {video.topicIds.map((tid, idx) => {
              const topic = { name: `#阳台种植日记` }
              return (
                <View key={idx} className={styles.topicTag}>
                  #{topic.name.replace('#', '')}
                </View>
              )
            })}
          </View>
        )}
      </View>

      <View className={styles.statsSection}>
        <View className={styles.statItem}>
          <View className={styles.statValue}>{formatNumber(video.viewCount)}</View>
          <View className={styles.statLabel}>播放</View>
        </View>
        <View className={styles.statItem}>
          <View className={styles.statValue}>{formatNumber(video.likeCount)}</View>
          <View className={styles.statLabel}>点赞</View>
        </View>
        <View className={styles.statItem}>
          <View className={styles.statValue}>{formatNumber(video.commentCount)}</View>
          <View className={styles.statLabel}>评论</View>
        </View>
        <View className={styles.statItem}>
          <View className={styles.statValue}>{formatNumber(video.shareCount)}</View>
          <View className={styles.statLabel}>分享</View>
        </View>
      </View>

      <View className={styles.commentSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>评论 {formatNumber(video.commentCount)}</Text>
          <Text className={styles.viewAll}>查看全部 →</Text>
        </View>

        {comments.length === 0 ? (
          <View style={{ textAlign: 'center', padding: '60rpx 0', color: '#999' }}>
            暂无评论，快来抢沙发~
          </View>
        ) : (
          comments.map(comment => {
            const commentUser = mockUsers.find(u => u.id === comment.userId)
            return (
              <View key={comment.id} className={styles.commentItem}>
                <UserAvatar userId={comment.userId} size='md' />
                <View className={styles.commentContent}>
                  <View className={styles.commentHeader}>
                    <Text className={styles.commentName}>{commentUser?.nickname}</Text>
                    <Text className={styles.commentTime}>{formatDate(comment.createdAt)}</Text>
                  </View>
                  <Text className={styles.commentText}>{comment.content}</Text>
                  <View className={styles.commentActions}>
                    <View className={styles.actionItem}>
                      <Text>👍 {formatNumber(comment.likeCount)}</Text>
                    </View>
                    <View className={styles.actionItem}>
                      <Text>💬 回复</Text>
                    </View>
                  </View>
                </View>
              </View>
            )
          })
        )}
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.inputBox}>说点什么...</View>
        <View className={styles.iconButtons}>
          <View className={`${styles.iconBtn} ${isLiked ? styles.iconActive : ''}`} onClick={handleLike}>
            <Text style={{ fontSize: '36rpx' }}>{isLiked ? '❤️' : '🤍'}</Text>
            <Text className={styles.iconNum}>{formatNumber(video.likeCount)}</Text>
          </View>
          <View className={styles.iconBtn}>
            <Text style={{ fontSize: '36rpx' }}>💬</Text>
            <Text className={styles.iconNum}>{formatNumber(video.commentCount)}</Text>
          </View>
          <View className={`${styles.iconBtn} ${styles.shareActive}`} onClick={handleShare}>
            <Text style={{ fontSize: '36rpx' }}>⇪</Text>
            <Text className={styles.iconNum}>{formatNumber(video.shareCount)}</Text>
          </View>
        </View>
      </View>
    </View>
  )
}

export default VideoDetail
