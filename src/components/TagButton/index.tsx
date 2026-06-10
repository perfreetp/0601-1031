import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface TagButtonProps {
  label?: string;
  children?: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'outline' | 'follow' | 'following' | 'join' | 'joined';
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
  count?: number;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const TagButton: React.FC<TagButtonProps> = ({
  label,
  children,
  active = false,
  onClick,
  variant = 'default',
  size = 'md',
  icon,
  count,
  disabled = false,
  loading = false,
  className,
  style
}) => {
  const content = children !== undefined ? children : label;
  return (
    <View
      className={classnames(
        styles.tag,
        styles[variant],
        styles[size],
        active && styles.active,
        disabled && styles.disabled,
        loading && styles.loading,
        className
      )}
      style={style}
      onClick={() => !disabled && !loading && onClick && onClick()}
    >
      {icon && <Text className={styles.icon}>{icon}</Text>}
      <Text className={styles.label}>{content}</Text>
      {count !== undefined && (
        <Text className={classnames(styles.count, active && styles.countActive)}>
          {count}
        </Text>
      )}
    </View>
  );
};

export default TagButton;
