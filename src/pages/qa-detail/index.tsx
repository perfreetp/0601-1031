import { useMemo, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import UserAvatar from '@/components/UserAvatar'
import TagButton from '@/components/TagButton'
import { mockQuestions, mockAnswers } from '@/data/mock-qa'
import { mockUsers } from '@/data/mock-users'
import { formatNumber, formatDate } from '@/utils'
import { useUserStore } from '@/store/user-store'
import styles from './index.module.scss'

const QaDetail = () => {
  const router = useRouter()
  const questionId = router.params.id || mockQuestions[0].id
  const question = useMemo(() => mockQuestions.find(q => q.id === questionId) || mockQuestions[0], [questionId])
  const questioner = mockUsers.find(u => u.id === question.userId) || mockUsers[0]
  const answers = mockAnswers.filter(a => a.questionId === questionId)
  const store = useUserStore()
  const [sortBy, setSortBy] = useState<'best' | 'new'>('best')
  const isFollowed = store.followedUsers.has(questioner.id)

  const handleFollow = () => {
    store.toggleFollow(questioner.id)
  }

  const handleAnswer = () => {
    Taro.showToast({ title: '请录制回答视频', icon: 'none' })
  }

  const handleInvite = () => {
    Taro.showToast({ title: '已发送邀请', icon: 'success' })
  }

  const handleLikeAnswer = (answerId: string) => {
    Taro.showToast({ title: '点赞成功', icon: 'success' })
  }

  const invitedExperts = mockUsers.filter(u => u.isExpert).slice(0, 6)

  const sortedAnswers = sortBy === 'best'
    ? [...answers].sort((a, b) => (b.isBest ? 1 : 0) - (a.isBest ? 1 : 0) || b.likeCount - a.likeCount)
    : [...answers].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return (
    <View className={styles.page}>
      <View className={styles.questionHeader}>
        <View className={styles.questionVideoWrap}>
          <Image
            className={styles.questionVideo}
            src={question.coverUrl || 'https://picsum.photos/seed/qa1/600/400'}
            mode='aspectFill'
          />
          <View className={styles.videoBadge}>❓ 问题</View>
          <View className={styles.playOverlay}>▶</View>
        </View>

        <View className={styles.questionAuthorRow}>
          <View className={styles.authorInfo}>
            <UserAvatar userId={questioner.id} size='md' />
            <View className={styles.authorText}>
              <View className={styles.authorName}>{questioner.nickname}</View>
              <View className={styles.questionMeta}>
                {formatNumber(questioner.followersCount)} 粉丝 · {formatDate(question.createdAt)}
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

        <View className={styles.questionTitle}>{question.title}</View>
        <View className={styles.questionContent}>{question.content}</View>

        <View className={styles.questionTags}>
          {question.tags?.map((tag, idx) => (
            <View key={idx} className={styles.qTag}>#{tag}</View>
          ))}
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statItem}>👁️ {formatNumber(question.viewCount)} 浏览</View>
          <View className={styles.statItem}>💬 {answers.length} 回答</View>
          <View className={styles.statItem}>💗 {formatNumber(question.followCount)} 关注</View>
        </View>
      </View>

      <View className={styles.inviteSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>🤝 已邀请达人 <Text className={styles.titleCount}>{invitedExperts.length}</Text></Text>
          <Text style={{ fontSize: '24rpx', color: '$text-tertiary' }}>查看更多 →</Text>
        </View>
        <View className={styles.inviteList}>
          {invitedExperts.map((expert, idx) => (
            <View key={expert.id} className={styles.inviteItem}>
              <UserAvatar userId={expert.id} size='xl' showExpert />
              <Text className={styles.inviteName}>{expert.nickname}</Text>
              {idx < 3 && <View className={styles.repliedBadge}>已回复</View>}
            </View>
          ))}
        </View>
      </View>

      <View className={styles.answersSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>💡 全部回答 <Text className={styles.titleCount}>{answers.length}</Text></Text>
          <View style={{ display: 'flex', gap: '24rpx' }}>
            <Text
              className={sortBy === 'best' ? [styles.sortTabs, styles.sortTabActive].join(' ') : styles.sortTab}
              onClick={() => setSortBy('best')}
              style={sortBy === 'best' ? { color: '#1B5E20', fontWeight: 600, borderBottom: '4rpx solid #4CAF50', paddingBottom: '8rpx' } : { color: '#999' }}
            >
              最佳
            </Text>
            <Text
              style={sortBy === 'new' ? { color: '#1B5E20', fontWeight: 600, borderBottom: '4rpx solid #4CAF50', paddingBottom: '8rpx' } : { color: '#999' }}
              onClick={() => setSortBy('new')}
            >
              最新
            </Text>
          </View>
        </View>

        {sortedAnswers.length === 0 ? (
          <View style={{ textAlign: 'center', padding: '80rpx 0', color: '#999' }}>
            暂无回答，成为第一个分享经验的人吧~
          </View>
        ) : (
          sortedAnswers.map(answer => {
            const answerer = mockUsers.find(u => u.id === answer.userId)
            return (
              <View key={answer.id} className={styles.answerCard}>
                <View className={styles.answerHeader}>
                  <View className={styles.answererInfo}>
                    <UserAvatar userId={answer.userId} size='md' showExpert />
                    <View className={styles.answererText}>
                      <View className={styles.answererName}>
                        {answerer?.nickname}
                        {answerer?.isExpert && <Text className={styles.expertTag}>达人</Text>}
                      </View>
                      <View className={styles.answererMeta}>
                        {formatNumber(answerer?.followersCount || 0)} 粉丝 · 种植经验 3年
                      </View>
                    </View>
                  </View>
                  {answer.isBest && <View className={styles.bestBadge}>⭐ 最佳回答</View>}
                </View>

                {answer.videoUrl && (
                  <View className={styles.answerVideoWrap}>
                    <Image
                      className={styles.answerVideo}
                      src={answer.coverUrl || 'https://picsum.photos/seed/ans' + answer.id + '/600/300'}
                      mode='aspectFill'
                    />
                    <View className={styles.smallPlayBtn}>▶</View>
                  </View>
                )}

                <View className={styles.answerText}>{answer.content}</View>

                <View className={styles.answerFooter}>
                  <View className={styles.answerActions}>
                    <View className={[styles.actionItem, styles.actionActive].join(' ')} onClick={() => handleLikeAnswer(answer.id)}>
                      💗 {formatNumber(answer.likeCount)}
                    </View>
                    <View className={styles.actionItem}>💬 {answer.commentCount}</View>
                  </View>
                  <View className={styles.answerTime}>{formatDate(answer.createdAt)}</View>
                </View>
              </View>
            )
          })
        )}
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.btnInvite} onClick={handleInvite}>
          👥 邀请
        </View>
        <View className={styles.btnAnswer} onClick={handleAnswer}>
          🎬 录制回答
        </View>
      </View>
    </View>
  )
}

export default QaDetail
