import React, { useMemo } from 'react';
import { View, Image, Text } from '@tarojs/components';
import classnames from 'classnames';
import { mockUsers, currentUser, expertUsers } from '@/data/mock-users';
import styles from './index.module.scss';

interface UserAvatarProps {
  userId?: string;
  avatar?: string;
  nickname?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  showExpert?: boolean;
  isExpert?: boolean;
  expertTag?: string;
  className?: string;
  onClick?: () => void;
}

const sizeMap = {
  xs: 48,
  sm: 64,
  md: 80,
  lg: 120,
  xl: 160
};

const UserAvatar: React.FC<UserAvatarProps> = ({
  userId,
  avatar: avatarProp,
  nickname: nicknameProp,
  size = 'md',
  showName = false,
  showExpert = false,
  isExpert: isExpertProp,
  expertTag: expertTagProp,
  className,
  onClick
}) => {
  const user = useMemo(() => {
    if (!userId) return null;
    const allUsers = [...mockUsers, currentUser, ...expertUsers];
    return allUsers.find(u => u.id === userId);
  }, [userId]);

  const avatar = avatarProp || user?.avatar || `https://picsum.photos/seed/${userId || 'default'}/200/200`;
  const nickname = nicknameProp || user?.nickname || '小绿芽';
  const isExpert = (showExpert || isExpertProp) && (user?.isExpert || isExpertProp);
  const expertTag = expertTagProp || user?.expertTag;

  return (
    <View className={classnames(styles.container, className)} onClick={onClick}>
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
        />
        {isExpert && size !== 'xs' && (
          <View className={styles.expertBadge}>✓</View>
        )}
      </View>
      {showName && (
        <View className={styles.nameRow}>
          <Text className={styles.nickname}>{nickname}</Text>
          {isExpert && expertTag && (
            <Text className={styles.expertTagText}>{expertTag}</Text>
          )}
        </View>
      )}
    </View>
  );
};

export default UserAvatar;
