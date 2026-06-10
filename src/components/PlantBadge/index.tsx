import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import { getCareTypeInfo } from '@/utils';
import { CareType, CalendarEventType } from '@/types';
import styles from './index.module.scss';

interface PlantBadgeProps {
  type: CareType | CalendarEventType;
  size?: 'sm' | 'md';
  showIcon?: boolean;
  className?: string;
}

const PlantBadge: React.FC<PlantBadgeProps> = ({
  type,
  size = 'md',
  showIcon = true,
  className
}) => {
  const info = getCareTypeInfo(type);

  return (
    <View
      className={classnames(styles.badge, styles[size], className)}
      style={{ backgroundColor: info.bgColor }}
    >
      {showIcon && <Text className={styles.icon}>{info.icon}</Text>}
      <Text className={styles.label} style={{ color: info.color }}>
        {info.label}
      </Text>
    </View>
  );
};

export default PlantBadge;
