import React from 'react';
import { View, Image, Text } from '@tarojs/components';
import classnames from 'classnames';
import { CalendarEvent } from '@/types';
import { getCareTypeInfo } from '@/utils';
import styles from './index.module.scss';

interface CalendarItemProps {
  event: CalendarEvent;
  onClick?: () => void;
  onToggleComplete?: () => void;
  className?: string;
}

const CalendarItem: React.FC<CalendarItemProps> = ({
  event,
  onClick,
  onToggleComplete,
  className
}) => {
  const typeInfo = getCareTypeInfo(event.type);

  return (
    <View
      className={classnames(
        styles.item,
        event.completed && styles.completed,
        className
      )}
      onClick={onClick}
    >
      <View className={styles.checkboxWrapper} onClick={(e) => {
        e.stopPropagation();
        onToggleComplete?.();
      }}>
        <View
          className={classnames(styles.checkbox, event.completed && styles.checked)}
          style={{ borderColor: typeInfo.color }}
        >
          {event.completed && <Text className={styles.checkmark}>✓</Text>}
        </View>
      </View>

      <View className={styles.typeIcon} style={{ backgroundColor: typeInfo.bgColor }}>
        <Text className={styles.iconText}>{typeInfo.icon}</Text>
      </View>

      <Image
        className={styles.plantImage}
        src={event.plantImage}
        mode="aspectFill"
        onError={(e) => console.error('[CalendarItem] Image error:', e)}
      />

      <View className={styles.content}>
        <View className={styles.titleRow}>
          <View
            className={styles.typeTag}
            style={{ backgroundColor: typeInfo.bgColor, color: typeInfo.color }}
          >
            {typeInfo.label}
          </View>
          <Text className={styles.title}>{event.title}</Text>
        </View>
        <View className={styles.metaRow}>
          <Text className={styles.plantName}>🌿 {event.plantName}</Text>
          {event.reminderTime && (
            <Text className={styles.reminder}>⏰ {event.reminderTime}</Text>
          )}
        </View>
        {event.description && (
          <Text className={styles.description}>{event.description}</Text>
        )}
      </View>

      {event.reminder && (
        <View className={styles.reminderBadge}>
          <Text className={styles.bellIcon}>🔔</Text>
        </View>
      )}
    </View>
  );
};

export default CalendarItem;
