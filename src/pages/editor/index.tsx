import { useState } from 'react'
import { View, Text, Image, Input, Textarea } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classNames from 'classnames'
import { mockVideos } from '@/data/mock-videos'
import { getCareTypeInfo } from '@/utils'
import type { CareType, CareTag } from '@/types'
import { useUserStore } from '@/store/user-store'
import styles from './index.module.scss'

type EditorTab = 'crop' | 'caption' | 'tag' | 'cover'

const Editor = () => {
  const [activeTab, setActiveTab] = useState<EditorTab>('crop')
  const [selectedTags, setSelectedTags] = useState<CareType[]>(['water'])
  const [captionText, setCaptionText] = useState('第15天记录，多肉又长大了一圈！')
  const [titleText, setTitleText] = useState('阳台多肉生长日记')
  const [description, setDescription] = useState('记录阳台上多肉植物的第15天生长过程，今日浇水200ml，状态良好。')
  const [waterAmount, setWaterAmount] = useState('200ml')
  const [selectedCover, setSelectedCover] = useState(1)
  const [startTime, setStartTime] = useState(5)
  const [endTime, setEndTime] = useState(32)
  const [selectedFilter, setSelectedFilter] = useState(1)
  const sampleVideo = mockVideos[0]
  const store = useUserStore()

  const coverFrames = [0, 1, 2, 3, 4, 5, 6]
  const filters = ['原图', '清新', '暖阳', '森林', '胶片', '日系']

  const handleToggleTag = (tag: CareType) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const buildCareTags = (): CareTag[] => {
    return selectedTags.map(type => ({
      type,
      date: new Date().toISOString().split('T')[0],
      text: type === 'water' ? `浇水 ${waterAmount}` : getCareTypeInfo(type).label,
      amount: type === 'water' ? waterAmount : undefined,
      note: type === 'water' ? '使用自来水，浇透至盆底出水' : undefined
    }))
  }

  const handleSaveDraft = () => {
    const coverFramesUrls = coverFrames.map(i => `${sampleVideo.coverUrl}`)
    const finalCover = coverFramesUrls[selectedCover] || sampleVideo.coverUrl

    const subtitle = captionText.trim() ? [{
      id: 's' + Date.now(),
      start: startTime,
      end: startTime + 10,
      text: captionText
    }] : []

    const draftId = store.addDraft({
      cover: finalCover,
      coverUrl: finalCover,
      title: titleText.trim() || '未命名作品',
      description: description,
      subtitles: subtitle,
      careTags: buildCareTags(),
      coverFrame: selectedCover,
      filter: filters[selectedFilter],
      trimStart: startTime,
      trimEnd: endTime,
    })

    Taro.showToast({
      title: `草稿已保存 (${draftId})`,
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

  const fmt = (s: number) => '00:' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')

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
            <View className={styles.timeDisplay}>
              {String(Math.floor(startTime / 60)).padStart(2, '0')}:{String(startTime % 60).padStart(2, '0')} / {String(Math.floor(endTime / 60)).padStart(2, '0')}:{String(endTime % 60).padStart(2, '0')}
            </View>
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
                <Text>起始: 00:{String(startTime).padStart(2, '0')}</Text>
                <Text>结束: 00:{String(endTime).padStart(2, '0')}</Text>
                <Text>时长: 00:{String(endTime - startTime).padStart(2, '0')}</Text>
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
              <View className={styles.quickRangeRow}>
                {[[0, 15], [5, 32], [10, 45], [20, 50]].map(([s, e], i) => (
                  <View
                    key={i}
                    className={classNames(styles.quickBtn, startTime === s && endTime === e && styles.quickBtnActive)}
                    onClick={() => { setStartTime(s); setEndTime(e) }}
                  >
                    00:{String(s).padStart(2, '0')}~00:{String(e).padStart(2, '0')}
                  </View>
                ))}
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
                />
              </View>
              <View className={styles.inputGroup}>
                <View className={styles.inputLabel}>作品简介</View>
                <Textarea
                  className={classNames(styles.textInput, styles.textArea)}
                  value={description}
                  onInput={(e) => setDescription(e.detail.value)}
                  placeholder='简单描述一下这段视频'
                  style={{ height: 100 }}
                />
              </View>
              <View className={styles.inputGroup}>
                <View className={styles.inputLabel}>视频字幕 (00:{String(startTime).padStart(2, '0')} 开始)</View>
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
                    <View className={styles.captionTime}>00:{String(startTime).padStart(2, '0')} - 00:{String(startTime + 10).padStart(2, '0')}</View>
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
              {selectedTags.length > 0 && (
                <View className={styles.selectedTagsPreview}>
                  <Text style={{ color: '#999', fontSize: 22, marginBottom: 8 }}>已选择标签:</Text>
                  {selectedTags.map(t => {
                    const info = getCareTypeInfo(t)
                    return (
                      <View key={t} className={styles.tagChip}>
                        {info.icon} {info.label}{t === 'water' ? ` ${waterAmount}` : ''}
                      </View>
                    )
                  })}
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
                      className={classNames(styles.filterItem, selectedFilter === idx && styles.filterItemActive)}
                      onClick={() => setSelectedFilter(idx)}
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
            💾 保存草稿
          </View>
          <View className={styles.btnPublish} onClick={handlePublish}>
            🚀 立即发布
          </View>
        </View>
      </View>
    </View>
  )
}

export default Editor
