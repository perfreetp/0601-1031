import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';

const modes = [
  { id: 'normal', icon: '🎬', name: '普通拍摄', desc: '标准视频录制模式' },
  { id: 'timelapse', icon: '⏱️', name: '延时摄影', desc: '压缩时间看生长变化' },
  { id: 'fixed', icon: '📍', name: '定点取景', desc: '固定角度长期记录' },
  { id: 'compare', icon: '🆚', name: '前后对比', desc: '拼接两个时期的画面' }
];

const musicList = [
  { id: 'm1', name: '🌿 清新吉他' },
  { id: 'm2', name: '🌻 阳光钢琴' },
  { id: 'm3', name: '💧 流水自然' },
  { id: 'm4', name: '🍃 轻音乐' },
  { id: 'm5', name: '☀️ 活力欢快' }
];

const CameraPage: React.FC = () => {
  const [activeMode, setActiveMode] = useState('normal');
  const [activeMusic, setActiveMusic] = useState('m1');
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [isTimerOn, setIsTimerOn] = useState(false);
  const [quality, setQuality] = useState('1080P');
  const [duration, setDuration] = useState('30秒');

  const handleCapture = useCallback(() => {
    console.log('[CameraPage] Capture triggered, mode:', activeMode);
    Taro.showToast({
      title: '开始拍摄...',
      icon: 'loading',
      duration: 1500
    });
    setTimeout(() => {
      Taro.navigateTo({
        url: '/pages/editor/index'
      }).catch(e => console.error('[CameraPage] nav error:', e));
    }, 1500);
  }, [activeMode]);

  const goToEditor = useCallback(() => {
    Taro.navigateTo({
      url: '/pages/editor/index'
    }).catch(e => console.error('[CameraPage] nav error:', e));
  }, []);

  return (
    <ScrollView scrollY className={styles.page}>
      {/* 取景预览区 */}
      <View className={styles.previewArea}>
        <View className={styles.previewContent}>
          <Text className={styles.previewIcon}>📷🌱</Text>
          <Text className={styles.previewText}>对准你的植物</Text>
          <Text className={styles.previewHint}>轻触画面可对焦和调整曝光</Text>
        </View>

        <View className={styles.previewOverlay}>
          <View className={styles.topBtn} onClick={() => Taro.navigateBack().catch(() => {})}>
            <Text>✕</Text>
          </View>
          <View className={styles.topBadge}>
            <Text style={{ fontSize: '20rpx' }}>●</Text>
            <Text className={styles.badgeText}>00:00</Text>
          </View>
          <View
            className={styles.topBtn}
            onClick={() => setIsFlashOn(v => !v)}
          >
            <Text>{isFlashOn ? '⚡' : '⚪'}</Text>
          </View>
        </View>
      </View>

      {/* 拍摄模式 */}
      <View className={styles.modesSection}>
        <Text className={styles.sectionTitle}>🎯 拍摄模式</Text>
        <ScrollView scrollX enhanced showScrollbar={false} className={styles.modesGrid}>
          {modes.map(mode => (
            <View
              key={mode.id}
              className={classnames(styles.modeCard, activeMode === mode.id && styles.active)}
              onClick={() => setActiveMode(mode.id)}
            >
              <Text className={styles.modeIcon}>{mode.icon}</Text>
              <Text className={styles.modeName}>{mode.name}</Text>
              <Text className={styles.modeDesc}>{mode.desc}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* 拍摄设置 */}
      <View className={styles.settingsSection}>
        <View className={styles.settingsCard}>
          <View className={styles.settingRow}>
            <View className={styles.settingInfo}>
              <View className={styles.settingIcon}>⏰</View>
              <Text className={styles.settingText}>定时拍摄</Text>
            </View>
            <View
              onClick={() => setIsTimerOn(v => !v)}
              className={styles.settingValue}
            >
              <Text>{isTimerOn ? '开启 · 3秒' : '关闭'}</Text>
            </View>
          </View>
          <View className={styles.settingRow}>
            <View className={styles.settingInfo}>
              <View className={styles.settingIcon}>📐</View>
              <Text className={styles.settingText}>画质选择</Text>
            </View>
            <View
              onClick={() => Taro.showActionSheet({
                itemList: ['720P', '1080P', '4K']
              }).then(r => r && setQuality(['720P', '1080P', '4K'][r.tapIndex])).catch(() => {})}
              className={styles.settingValue}
            >
              <Text>{quality} ›</Text>
            </View>
          </View>
          <View className={styles.settingRow}>
            <View className={styles.settingInfo}>
              <View className={styles.settingIcon}>⏳</View>
              <Text className={styles.settingText}>拍摄时长</Text>
            </View>
            <View
              onClick={() => Taro.showActionSheet({
                itemList: ['15秒', '30秒', '60秒', '5分钟']
              }).then(r => r && setDuration(['15秒', '30秒', '60秒', '5分钟'][r.tapIndex])).catch(() => {})}
              className={styles.settingValue}
            >
              <Text>{duration} ›</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 拍摄按钮区 */}
      <View className={styles.captureArea}>
        <View className={styles.captureBtns}>
          <View
            className={styles.secondaryBtn}
            onClick={() => Taro.chooseImage({ count: 9 }).catch(() => {})}
          >
            <Text>🖼️</Text>
          </View>
          <View className={styles.shutterBtn} onClick={handleCapture}>
            <Text className={styles.shutterIcon}>●</Text>
          </View>
          <View
            className={styles.secondaryBtn}
            onClick={() => setIsFlashOn(v => !v)}
          >
            <Text>🔄</Text>
          </View>
        </View>

        {/* 配乐卡片 */}
        <View className={styles.musicCard}>
          <View className={styles.musicHeader}>
            <Text className={styles.musicTitle}>🎵 选择配乐</Text>
            <Text className={styles.musicChange}>更多 ›</Text>
          </View>
          <ScrollView scrollX enhanced showScrollbar={false} className={styles.musicList}>
            {musicList.map(m => (
              <View
                key={m.id}
                className={classnames(styles.musicItem, activeMusic === m.id && styles.active)}
                onClick={() => setActiveMusic(m.id)}
              >
                <Text className={styles.musicItemText}>{m.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* 进入剪辑页 */}
      <View className={styles.goEditorBtn} onClick={goToEditor}>
        <Text>✂️ 已有素材？进入剪辑</Text>
      </View>
    </ScrollView>
  );
};

export default CameraPage;
