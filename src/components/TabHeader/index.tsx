import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

export interface TabItem {
  key: string;
  label: string;
  badge?: number | string;
}

interface TabHeaderProps {
  tabs: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  scrollable?: boolean;
  className?: string;
}

const TabHeader: React.FC<TabHeaderProps> = ({
  tabs,
  activeKey,
  onChange,
  variant = 'underline',
  scrollable = false,
  className
}) => {
  const content = (
    <>
      {tabs.map((tab) => (
        <View
          key={tab.key}
          className={classnames(
            styles.tab,
            styles[variant],
            tab.key === activeKey && styles.active,
            tab.key === activeKey && styles[`active${variant.charAt(0).toUpperCase()}${variant.slice(1)}`]
          )}
          onClick={() => onChange(tab.key)}
        >
          <Text className={styles.tabLabel}>{tab.label}</Text>
          {tab.badge !== undefined && (
            <View className={classnames(styles.badge, tab.key === activeKey && styles.badgeActive)}>
              <Text className={styles.badgeText}>{tab.badge}</Text>
            </View>
          )}
        </View>
      ))}
    </>
  );

  if (scrollable) {
    return (
      <ScrollView
        scrollX
        className={classnames(styles.scrollContainer, className)}
        enhanced
        showScrollbar={false}
      >
        <View className={styles.tabsWrapper}>
          {content}
        </View>
      </ScrollView>
    );
  }

  return (
    <View className={classnames(styles.container, variant, className)}>
      {content}
    </View>
  );
};

export default TabHeader;
