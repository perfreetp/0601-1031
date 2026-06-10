import { useState } from 'react'
import { View, Text, Image, Input, Textarea } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classNames from 'classnames'
import { mockVideos } from '@/data/mock-videos'
import { getCareTypeInfo } from '@/utils'
import type { CareType } from '@/types'
import styles from './index.module.scss'

type EditorTab = 'crop' | 'caption' | 'tag' | 'cover'

const Editor = () => {
  const [activeTab, setActiveTab] = useState<EditorTab>('crop')
  const [selectedTags, setSelectedTags] = useState<CareType[]>(['water'])
  const [captionText, setCaptionText] = useState('第15天记录，多肉又长大了一圈！')
  const [titleText, setTitleText] = useState('阳台多肉生长日记')
  const [waterAmount, setWaterAmount] = useState('200ml')
  const [selectedCover, setSelectedCover] = useState(1)
  const [startTime] = useState('00:05')
  const [endTime] = useState('00:32')
  const sampleVideo = mockVideos[0]

  const coverFrames = [0, 1, 2, 3, 4, 5, 6]
  const filters = ['原图', '清新', '暖阳', '森林', '胶片', '日系']

  const handleToggleTag = (tag: CareType) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const handleSaveDraft = () => {
    Taro.showToast({
      title: '已保存到草稿',
      icon: 'success'
    })
    setTimeout(() => {
      Taro.navigateBack()
    }, 1000)
  }

  const handlePublish = () => {
    Taro.showLoading({ title: '发布中...' })
    setTimeout(() => {
      Taro.hideLoading()
      Taro.showToast({
        title: '发布成功！',
        icon: 'success'
      })
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/home/index' })
      }, 1000)
    }, 1500)
  }

  const tabs = [
    { key: 'crop' as EditorTab, label: '裁剪', icon: '✂️' },
    { key: 'caption' as EditorTab, label: '字幕', icon: '💬' },
    { key: 'tag' as EditorTab, label: '标签', icon: '🏷️' },
    { key: 'cover' as EditorTab, label: '封面', icon: '🖼️' },
  ]

  const tagOptions: CareType[] = ['water', 'fertilize', 'prune', 'harvest', 'plant']

  return (
    <View className={styles.page}>
      <View className={styles.previewSection}>
        <View className={styles.previewContainer}>
          <Image
            className={styles.previewImage}
            src={sampleVideo.coverUrl}
            mode='aspectFill'
          />
          <View className={styles.previewOverlay}>
            <View className={styles.captionOverlay}>
              {captionText || '暂无字幕，点击字幕添加'}
            </View>
            <View className={styles.timeDisplay}>{startTime} / {endTime}</View>
          </View>
        </View>
      </View>

      <View className={styles.toolbarSection}>
        <View className={styles.tabRow}>
          {tabs.map(tab => (
            <View
              key={tab.key}
              className={classNames(styles.tabItem, activeTab === tab.key && styles.tabActive)}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.icon} {tab.label}
            </View>
          ))}
        </View>

        <View className={styles.panelContent}>
          {activeTab === 'crop' && (
            <View className={styles.cropPanel}>
              <View className={styles.timeRange}>
                <Text>起始: {startTime}</Text>
                <Text>结束: {endTime}</Text>
                <Text>时长: 00:27</Text>
              </View>
              <View className={styles.trackContainer}>
                <View className={styles.thumbnailsTrack}>
                  {coverFrames.map((frame) => (
                    <View key={frame} className={styles.thumbFrame}>
                      <Image className={styles.thumbImg} src={sampleVideo.coverUrl} mode='aspectFill' />
                    </View>
                  ))}
                </View>
                <View className={styles.rangeSlider}>
                  <View className={styles.rangeHighlight}>
                    <View className={styles.handleLeft} />
                    <View className={styles.handleRight} />
                  </View>
                </View>
              </View>
            </View>
          )}

          {activeTab === 'caption' && (
            <View className={styles.captionPanel}>
              <View className={styles.inputGroup}>
                <View className={styles.inputLabel}>作品标题</View>
                <Input
                  className={styles.textInput}
                  value={titleText}
                  onInput={(e) => setTitleText(e.detail.value)}
                  placeholder='给作品起个名字'
                  placeholderClass='ph'
                />
              </View>
              <View className={styles.inputGroup}>
                <View className={styles.inputLabel}>视频字幕 (00:05 开始)</View>
                <Textarea
                  className={classNames(styles.textInput, styles.textArea)}
                  value={captionText}
                  onInput={(e) => setCaptionText(e.detail.value)}
                  placeholder='输入想展示的字幕内容'
                />
              </View>
              <View className={styles.captionList}>
                <View className={styles.captionItem}>
                  <View className={styles.captionInfo}>
                    <View className={styles.captionTime}>00:05 - 00:12</View>
                    <View className={styles.captionText}>{captionText || '暂无字幕'}</View>
                  </View>
                  <View className={styles.captionActions}>
                    <View className={styles.actionIcon}>✏️</View>
                    <View className={styles.actionIcon}>🗑️</View>
                  </View>
                </View>
                <View className={styles.captionItem} style={{ opacity: 0.6 }}>
                  <View className={styles.captionInfo}>
                    <View className={styles.captionTime}>00:18 - 00:25</View>
                    <View className={styles.captionText}>阳光正好，拍个侧影~</View>
                  </View>
                  <View className={styles.captionActions}>
                    <View className={styles.actionIcon}>✏️</View>
                    <View className={styles.actionIcon}>🗑️</View>
                  </View>
                </View>
              </View>
            </View>
          )}

          {activeTab === 'tag' && (
            <View className={styles.tagPanel}>
              <View className={styles.sectionTitle}>养护事件标签</View>
              <View className={styles.tagGrid}>
                {tagOptions.map(tag => {
                  const info = getCareTypeInfo(tag)
                  return (
                    <View
                      key={tag}
                      className={classNames(styles.tagCard, selectedTags.includes(tag) && styles.tagCardActive)}
                      onClick={() => handleToggleTag(tag)}
                    >
                      <View className={styles.tagIcon}>{info.icon}</View>
                      <View className={styles.tagName}>{info.label}</View>
                    </View>
                  )
                })}
              </View>
              {selectedTags.includes('water') && (
                <View className={styles.waterInfo}>
                  <View className={styles.waterRow}>
                    <Text className={styles.waterLabel}>浇水量</Text>
                    <Input
                      className={styles.waterInput}
                      value={waterAmount}
                      onInput={(e) => setWaterAmount(e.detail.value)}
                    />
                  </View>
                  <View className={styles.waterRow}>
                    <Text className={styles.waterLabel}>水源类型</Text>
                    <Text className={styles.waterValue}>自来水 🚰</Text>
                  </View>
                  <View className={styles.waterRow}>
                    <Text className={styles.waterLabel}>下次提醒</Text>
                    <Text className={styles.waterValue}>3天后 ⏰</Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {activeTab === 'cover' && (
            <View className={styles.coverPanel}>
              <View className={styles.coverList}>
                {coverFrames.map((idx) => (
                  <View
                    key={idx}
                    className={classNames(styles.coverItem, selectedCover === idx && styles.coverItemActive)}
                    onClick={() => setSelectedCover(idx)}
                  >
                    <Image className={styles.coverImg} src={sampleVideo.coverUrl} mode='aspectFill' />
                    {selectedCover === idx && <View className={styles.coverBadge}>✓</View>}
                  </View>
                ))}
                <View className={styles.uploadCover}>
                  <View className={styles.uploadIcon}>＋</View>
                  <View className={styles.uploadText}>自定义</View>
                </View>
              </View>

              <View className={styles.filterRow}>
                <View className={styles.filterTitle}>封面滤镜</View>
                <View className={styles.filterList}>
                  {filters.map((filter, idx) => (
                    <View
                      key={filter}
                      className={classNames(styles.filterItem, idx === 1 && styles.filterItemActive)}
                    >
                      <Image className={styles.filterImg} src={sampleVideo.coverUrl} mode='aspectFill' />
                      <View className={styles.filterName}>{filter}</View>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}
        </View>

        <View className={styles.actionBar}>
          <View className={styles.btnDraft} onClick={handleSaveDraft}>
            保存草稿
          </View>
          <View className={styles.btnPublish} onClick={handlePublish}>
            立即发布
          </View>
        </View>
      </View>
    </View>
  )
}

export default Editor
