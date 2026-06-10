import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface TagButtonProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
  count?: number;
  className?: string;
}

const TagButton: React.FC<TagButtonProps> = ({
  label,
  active = false,
  onClick,
  variant = 'default',
  size = 'md',
  icon,
  count,
  className
}) => {
  return (
    <View
      className={classnames(
        styles.tag,
        styles[variant],
        styles[size],
        active && styles.active,
        className
      )}
      onClick={onClick}
    >
      {icon && <Text className={styles.icon}>{icon}</Text>}
      <Text className={styles.label}>{label}</Text>
      {count !== undefined && (
        <Text className={classnames(styles.count, active && styles.countActive)}>
          {count}
        </Text>
      )}
    </View>
  );
};

export default TagButton;
