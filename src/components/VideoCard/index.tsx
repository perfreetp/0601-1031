import React from 'react';
import { View, Image, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { Video } from '@/types';
import { formatNumber, formatDuration, getCareTypeInfo } from '@/utils';
import UserAvatar from '@/components/UserAvatar';
import { useUserStore } from '@/store/user-store';
import styles from './index.module.scss';

interface VideoCardProps {
  video: Video;
  variant?: 'waterfall' | 'list' | 'small';
  showAuthor?: boolean;
  onClick?: () => void;
}

const VideoCard: React.FC<VideoCardProps> = ({
  video,
  variant = 'waterfall',
  showAuthor = true,
  onClick
}) => {
  const { likedVideos, toggleLike } = useUserStore();
  const isLiked = likedVideos.has(video.id);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/video-detail/index?id=${video.id}`
      }).catch((e) => console.error('[VideoCard] navigate error:', e));
    }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleLike(video.id);
  };

  const containerClass = classnames(
    styles.card,
    styles[variant],
    onClick && styles.clickable
  );

  return (
    <View className={containerClass} onClick={handleClick}>
      <View className={styles.coverWrapper}>
        <Image
          className={styles.cover}
          src={video.cover}
          mode="aspectFill"
          onError={(e) => console.error('[VideoCard] Image load error:', e)}
        />
        {video.duration && (
          <View className={styles.durationBadge}>
            <Text className={styles.durationText}>{formatDuration(video.duration)}</Text>
          </View>
        )}
        {video.careTags && video.careTags.length > 0 && (
          <View className={styles.careTags}>
            {video.careTags.slice(0, 2).map((tag, idx) => {
              const info = getCareTypeInfo(tag.type);
              return (
                <View
                  key={idx}
                  className={styles.careTag}
                  style={{ backgroundColor: info.bgColor }}
                >
                  <Text style={{ fontSize: '20rpx' }}>{info.icon}</Text>
                  <Text className={styles.careTagText} style={{ color: info.color }}>
                    {tag.label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
        <View className={styles.viewsBadge}>
          <Text className={styles.viewsText}>▶ {formatNumber(video.views)}</Text>
        </View>
      </View>

      <View className={styles.content}>
        <Text className={styles.title}>
          {video.title}
        </Text>

        {variant !== 'small' && video.plantType && (
          <View className={styles.metaRow}>
            {video.plantType && (
              <View className={styles.plantTag}>
                <Text className={styles.plantTagText}>🌿 {video.plantType}</Text>
              </View>
            )}
            {video.city && (
              <Text className={styles.cityText}>📍 {video.city}</Text>
            )}
          </View>
        )}

        {showAuthor && (
          <View className={styles.authorRow}>
            <UserAvatar
              avatar={video.author.avatar}
              size="xs"
            />
            <Text className={styles.authorName}>
              {video.author.nickname}
            </Text>
            <View className={styles.spacer} />
            <View
              className={classnames(styles.likeBtn, isLiked && styles.liked)}
              onClick={handleLike}
            >
              <Text className={styles.likeIcon}>{isLiked ? '❤️' : '🤍'}</Text>
              <Text className={classnames(styles.likeCount, isLiked && styles.likedText)}>
                {formatNumber(video.likes + (isLiked ? 1 : 0))}
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default VideoCard;
