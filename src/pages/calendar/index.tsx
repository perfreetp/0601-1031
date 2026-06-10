import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import CalendarItem from '@/components/CalendarItem';
import { mockCalendarEvents, upcomingReminders } from '@/data/mock-calendar';
import { getCareTypeInfo } from '@/utils';
import styles from './index.module.scss';

const CalendarPage: React.FC = () => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(today.toISOString().split('T')[0]);

  usePullDownRefresh(() => {
    console.log('[CalendarPage] Pull refresh');
    setTimeout(() => Taro.stopPullDownRefresh(), 800);
  });

  const monthEvents = useMemo(() => {
    return mockCalendarEvents.filter(e => {
      const d = new Date(e.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    });
  }, [currentYear, currentMonth]);

  const dayEventsMap = useMemo(() => {
    const map: Record<string, typeof mockCalendarEvents> = {};
    monthEvents.forEach(e => {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    return map;
  }, [monthEvents]);

  const selectedEvents = dayEventsMap[selectedDate] || [];

  const monthStats = useMemo(() => ({
    total: monthEvents.length,
    done: monthEvents.filter(e => e.completed).length,
    reminders: upcomingReminders.length
  }), [monthEvents]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startWeekday = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: Array<{ day: number; date: string; isCurrent: boolean; isToday: boolean }> = [];

    // Prev month trailing
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const date = new Date(currentYear, currentMonth - 1, d);
      days.push({
        day: d,
        date: date.toISOString().split('T')[0],
        isCurrent: false,
        isToday: false
      });
    }

    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(currentYear, currentMonth, d);
      const dateStr = date.toISOString().split('T')[0];
      const isToday =
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate();
      days.push({
        day: d,
        date: dateStr,
        isCurrent: true,
        isToday
      });
    }

    // Next month leading (keep 42 = 6 rows)
    let nextDay = 1;
    while (days.length < 42) {
      const date = new Date(currentYear, currentMonth + 1, nextDay);
      days.push({
        day: nextDay,
        date: date.toISOString().split('T')[0],
        isCurrent: false,
        isToday: false
      });
      nextDay++;
    }

    return days;
  }, [currentYear, currentMonth]);

  const goPrevMonth = useCallback(() => {
    if (currentMonth === 0) {
      setCurrentYear(y => y - 1);
      setCurrentMonth(11);
    } else {
      setCurrentMonth(m => m - 1);
    }
  }, [currentMonth]);

  const goNextMonth = useCallback(() => {
    if (currentMonth === 11) {
      setCurrentYear(y => y + 1);
      setCurrentMonth(0);
    } else {
      setCurrentMonth(m => m + 1);
    }
  }, [currentMonth]);

  const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六'];

  const eventTypeColors: Record<string, string> = {
    water: '#64B5F6',
    fertilize: '#8D6E63',
    prune: '#F06292',
    harvest: '#FF9800',
    plant: '#4CAF50'
  };

  return (
    <ScrollView scrollY className={styles.page}>
      {/* Header */}
      <View className={styles.headerSection}>
        <View className={styles.headerRow}>
          <View className={styles.monthSelect}>
            <View className={styles.monthArrow} onClick={goPrevMonth}>
              <Text>‹</Text>
            </View>
            <Text className={styles.monthText}>
              {currentYear}年{currentMonth + 1}月
            </Text>
            <View className={styles.monthArrow} onClick={goNextMonth}>
              <Text>›</Text>
            </View>
          </View>
          <View
            className={styles.addBtn}
            onClick={() => Taro.showToast({ title: '添加记录', icon: 'none' })}
          >
            <Text>+ 记录</Text>
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statCard}>
            <Text className={styles.statIcon}>📋</Text>
            <Text className={styles.statValue}>{monthStats.total}</Text>
            <Text className={styles.statLabel}>本月记录</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statIcon}>✅</Text>
            <Text className={styles.statValue}>{monthStats.done}</Text>
            <Text className={styles.statLabel}>已完成</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statIcon}>🔔</Text>
            <Text className={styles.statValue}>{monthStats.reminders}</Text>
            <Text className={styles.statLabel}>待提醒</Text>
          </View>
        </View>
      </View>

      {/* Calendar Grid */}
      <View className={styles.calendarCard}>
        <View className={styles.weekRow}>
          {weekdayLabels.map(w => (
            <View key={w} className={styles.weekCell}>
              <Text>{w}</Text>
            </View>
          ))}
        </View>
        <View className={styles.daysGrid}>
          {calendarDays.map((d, idx) => (
            <View
              key={idx}
              className={styles.dayCell}
              onClick={() => setSelectedDate(d.date)}
            >
              <View
                className={classnames(
                  styles.dayNum,
                  !d.isCurrent && styles.otherMonth,
                  d.isToday && styles.today,
                  selectedDate === d.date && !d.isToday && styles.selected
                )}
              >
                <Text>{d.day}</Text>
              </View>
              {dayEventsMap[d.date] && (
                <View className={styles.dayDots}>
                  {dayEventsMap[d.date].slice(0, 3).map((ev, i) => (
                    <View
                      key={i}
                      className={styles.dayDot}
                      style={{ backgroundColor: eventTypeColors[ev.type] }}
                    />
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>
      </View>

      {/* Legend */}
      <View className={styles.legendRow}>
        {Object.entries(eventTypeColors).map(([type, color]) => (
          <View key={type} className={styles.legendItem}>
            <View className={styles.legendDot} style={{ backgroundColor: color }} />
            <Text className={styles.legendText}>{getCareTypeInfo(type as any).label}</Text>
          </View>
        ))}
      </View>

      {/* Events for selected date */}
      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>📅 {selectedDate} 的记录</Text>
      </View>
      <View className={styles.eventsList}>
        {selectedEvents.length > 0 ? (
          selectedEvents.map(ev => (
            <CalendarItem key={ev.id} event={ev} />
          ))
        ) : (
          <View className={styles.emptyTip}>
            <Text className={styles.emptyIcon}>🌿</Text>
            <Text className={styles.emptyTitle}>这天还没有记录</Text>
            <Text className={styles.emptyDesc}>点击上方"记录"按钮添加养护事项</Text>
          </View>
        )}
      </View>

      {/* Upcoming reminders */}
      <View className={styles.timelineSection}>
        <Text className={styles.timelineTitle}>⏰ 即将到期的提醒</Text>
        <View className={styles.timelineList}>
          {upcomingReminders.map(ev => (
            <CalendarItem key={ev.id} event={ev} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default CalendarPage;
