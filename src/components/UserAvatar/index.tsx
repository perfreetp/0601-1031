import React from 'react';
import { View, Image, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface UserAvatarProps {
  avatar: string;
  nickname?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  isExpert?: boolean;
  expertTag?: string;
  className?: string;
}

const sizeMap = {
  xs: 48,
  sm: 64,
  md: 80,
  lg: 120,
  xl: 160
};

const UserAvatar: React.FC<UserAvatarProps> = ({
  avatar,
  nickname,
  size = 'md',
  showName = false,
  isExpert = false,
  expertTag,
  className
}) => {
  return (
    <View className={classnames(styles.container, className)}>
      <View
        className={classnames(
          styles.avatarWrapper,
          styles[`size${size.charAt(0).toUpperCase()}${size.slice(1)}`],
          isExpert && styles.expert
        )}
        style={{ width: sizeMap[size], height: sizeMap[size] }}
      >
        <Image
          className={styles.avatar}
          src={avatar}
          mode="aspectFill"
          onError={(e) => console.error('[UserAvatar] Image load error:', e)}
        />
        {isExpert && size !== 'xs' && (
          <View className={styles.expertBadge}>达</View>
        )}
      </View>
      {showName && nickname && (
        <View className={styles.nameRow}>
          <Text className={styles.nickname}>{nickname}</Text>
          {isExpert && expertTag && (
            <Text className={styles.expertTag}>{expertTag}</Text>
          )}
        </View>
      )}
    </View>
  );
};

export default UserAvatar;
