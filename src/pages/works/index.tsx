import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, Image, Input } from '@tarojs/components';
import Taro, { usePullDownRefresh, useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import TabHeader from '@/components/TabHeader';
import EmptyState from '@/components/EmptyState';
import { mockWorks as works, mockCollections as collections, mockComments } from '@/data/mock-notifications';
import { getWorkStatusInfo, formatNumber, formatDate } from '@/utils';
import { Work, Collection, Comment } from '@/types';
import styles from './index.module.scss';

type TabKey = 'all' | 'draft' | 'collections' | 'comments';
type PermissionType = 'published' | 'friends_only' | 'private';

const permissionOptions: { key: PermissionType; label: string; desc: string; icon: string; bg: string }[] = [
  { key: 'published', label: '公开', desc: '所有人都可以看到你的作品', icon: '🌍', bg: 'rgba(76, 175, 80, 0.12)' },
  { key: 'friends_only', label: '好友可见', desc: '只有关注的好友可以看到', icon: '👥', bg: 'rgba(255, 152, 0, 0.12)' },
  { key: 'private', label: '私密', desc: '只有你自己可以看到', icon: '🔒', bg: 'rgba(100, 181, 246, 0.12)' }
];

const WorksPage: React.FC = () => {
  const router = useRouter();
  const initialTab = (router.params?.tab as TabKey) || 'all';
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [localWorks, setLocalWorks] = useState<Work[]>(works);
  const [localCollections] = useState<Collection[]>(collections);
  const [localComments, setLocalComments] = useState<Comment[]>(mockComments);
  const [permissionVisible, setPermissionVisible] = useState(false);
  const [currentWorkId, setCurrentWorkId] = useState<string | null>(null);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab as TabKey);
    }
  }, [initialTab]);

  usePullDownRefresh(() => {
    console.log('[WorksPage] Pull refresh');
    setTimeout(() => Taro.stopPullDownRefresh(), 800);
  });

  const draftWorks = useMemo(() => localWorks.filter(w => w.status === 'draft'), [localWorks]);
  const publishedWorks = useMemo(() => localWorks.filter(w => w.status !== 'draft'), [localWorks]);

  const tabs = [
    { key: 'all', label: '📹 全部作品', badge: publishedWorks.length > 0 ? publishedWorks.length : undefined },
    { key: 'draft', label: '📝 草稿', badge: draftWorks.length > 0 ? draftWorks.length : undefined },
    { key: 'collections', label: '📚 合集', badge: localCollections.length > 0 ? localCollections.length : undefined },
    { key: 'comments', label: '💬 评论管理' }
  ];

  const getHeights = (count: number) => {
    const heights = [420, 360, 400, 380, 440, 360];
    return Array.from({ length: count }, (_, i) => heights[i % heights.length]);
  };

  const handleEdit = useCallback((workId: string) => {
    Taro.navigateTo({
      url: `/pages/editor/index?id=${workId}`
    }).catch(e => console.error('[WorksPage] nav error:', e));
  }, []);

  const handleDelete = useCallback((workId: string, title: string) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除作品《${title}》吗？此操作不可撤销。`,
      confirmColor: '#F53F3F',
      success: (res) => {
        if (res.confirm) {
          setLocalWorks(prev => prev.filter(w => w.id !== workId));
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  }, []);

  const handlePermissionClick = useCallback((workId: string) => {
    setCurrentWorkId(workId);
    setPermissionVisible(true);
  }, []);

  const handlePermissionChange = useCallback((permission: PermissionType) => {
    if (currentWorkId) {
      setLocalWorks(prev => prev.map(w =>
        w.id === currentWorkId ? { ...w, status: permission } : w
      ));
      Taro.showToast({ title: '权限已更新', icon: 'success' });
    }
    setPermissionVisible(false);
    setCurrentWorkId(null);
  }, [currentWorkId]);

  const handleDeleteComment = useCallback((commentId: string, isReply = false, parentId?: string) => {
    Taro.showModal({
      title: '确认删除',
      content: isReply ? '确定要删除这条回复吗？' : '确定要删除这条评论吗？包括所有回复内容。',
      confirmColor: '#F53F3F',
      success: (res) => {
        if (res.confirm) {
          if (isReply && parentId) {
            setLocalComments(prev => prev.map(c => {
              if (c.id === parentId && c.replies) {
                return { ...c, replies: c.replies.filter(r => r.id !== commentId) };
              }
              return c;
            }));
          } else {
            setLocalComments(prev => prev.filter(c => c.id !== commentId));
          }
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  }, []);

  const handleReplyInputChange = useCallback((commentId: string, value: string) => {
    setReplyInputs(prev => ({ ...prev, [commentId]: value }));
  }, []);

  const handleSendReply = useCallback((commentId: string) => {
    const content = replyInputs[commentId]?.trim();
    if (!content) {
      Taro.showToast({ title: '请输入回复内容', icon: 'none' });
      return;
    }
    Taro.showToast({ title: '回复成功', icon: 'success' });
    setReplyInputs(prev => ({ ...prev, [commentId]: '' }));
  }, [replyInputs]);

  const getCurrentWorkPermission = (): PermissionType => {
    const work = localWorks.find(w => w.id === currentWorkId);
    if (!work) return 'published';
    if (work.status === 'friends_only') return 'friends_only';
    if (work.status === 'private') return 'private';
    return 'published';
  };

  const commentsByWork = useMemo(() => {
    const workMap = new Map<string, Work>();
    localWorks.forEach(w => workMap.set(w.id, w));
    const videoMap = new Map<string, Work>();
    works.forEach((w, i) => videoMap.set(`v${(i % 5) + 1}`, w));

    const groups: { work: Work; comments: Comment[] }[] = [];
    localComments.forEach(c => {
      const work = videoMap.get(c.videoId);
      if (!work) return;
      let group = groups.find(g => g.work.id === work.id);
      if (!group) {
        group = { work, comments: [] };
        groups.push(group);
      }
      group.comments.push(c);
    });
    return groups;
  }, [localComments, localWorks]);

  const renderWorkCard = (work: Work, index: number) => {
    const isDraft = work.status === 'draft';
    const statusInfo = getWorkStatusInfo(work.status);
    const heights = getHeights(localWorks.length);
    const coverHeight = heights[index % heights.length];

    if (isDraft) {
      return (
        <View
          key={work.id}
          className={classnames(styles.workCard, styles.draftCard)}
        >
          <View className={styles.workCoverWrapper} style={{ height: `${coverHeight}rpx` }}>
            <Image
              src={work.cover}
              className={styles.workCover}
              style={{ height: `${coverHeight}rpx` }}
              mode="aspectFill"
            />
            <View className={styles.draftBadge}>
              <Text>📝</Text>
              <Text>草稿</Text>
            </View>
          </View>
          <View className={styles.workInfo}>
            <Text className={styles.workTitle}>{work.title}</Text>
            <View className={styles.draftAutoSave}>
              <Text>⏱</Text>
              <Text>自动保存于 {work.updatedAt}</Text>
            </View>
            <View className={styles.workActions} style={{ marginBottom: '16rpx' }}>
              <View
                className={classnames(styles.actionBtn, styles.editBtn)}
                onClick={() => handleEdit(work.id)}
              >
                <Text>✏️</Text>
                <Text>编辑</Text>
              </View>
              <View
                className={classnames(styles.actionBtn, styles.deleteBtn)}
                onClick={() => handleDelete(work.id, work.title)}
              >
                <Text>🗑️</Text>
                <Text>删除</Text>
              </View>
            </View>
            <View
              className={styles.continueBtn}
              onClick={() => handleEdit(work.id)}
            >
              <Text>继续编辑 →</Text>
            </View>
          </View>
        </View>
      );
    }

    return (
      <View key={work.id} className={styles.workCard}>
        <View className={styles.workCoverWrapper} style={{ height: `${coverHeight}rpx` }}>
          <Image
            src={work.cover}
            className={styles.workCover}
            style={{ height: `${coverHeight}rpx` }}
            mode="aspectFill"
          />
          <View
            className={styles.workStatusTag}
            style={{ background: statusInfo.bgColor, color: statusInfo.color }}
          >
            <Text>{statusInfo.label}</Text>
          </View>
          <View className={styles.workStatsOverlay}>
            <View className={styles.workStat}>
              <Text>👁</Text>
              <Text>{formatNumber(work.views)}</Text>
            </View>
            <View className={styles.workStat}>
              <Text>❤️</Text>
              <Text>{formatNumber(work.likes)}</Text>
            </View>
          </View>
        </View>
        <View className={styles.workInfo}>
          <Text className={styles.workTitle}>{work.title}</Text>
          <Text className={styles.workMeta}>更新于 {work.updatedAt}</Text>
          <View className={styles.workActions}>
            <View
              className={classnames(styles.actionBtn, styles.editBtn)}
              onClick={() => handleEdit(work.id)}
            >
              <Text>✏️</Text>
              <Text>编辑</Text>
            </View>
            <View
              className={classnames(styles.actionBtn, styles.permissionBtn)}
              onClick={() => handlePermissionClick(work.id)}
            >
              <Text>⚙️</Text>
              <Text>权限</Text>
            </View>
            <View
              className={classnames(styles.actionBtn, styles.deleteBtn)}
              onClick={() => handleDelete(work.id, work.title)}
            >
              <Text>🗑️</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderAllWorks = () => {
    const displayWorks = publishedWorks;
    if (displayWorks.length === 0) {
      return (
        <EmptyState
          className={styles.emptyState}
          icon="📹"
          title="暂无作品"
          description="去创作你的第一个作品吧~\n记录种植的美好瞬间"
        />
      );
    }
    return (
      <View className={styles.worksGrid}>
        {displayWorks.map((work, i) => renderWorkCard(work, i))}
      </View>
    );
  };

  const renderDrafts = () => {
    if (draftWorks.length === 0) {
      return (
        <EmptyState
          className={styles.emptyState}
          icon="📝"
          title="暂无草稿"
          description="创作中的作品会自动保存为草稿"
        />
      );
    }
    return (
      <View className={styles.worksGrid}>
        {draftWorks.map((work, i) => renderWorkCard(work, i))}
      </View>
    );
  };

  const renderCollections = () => {
    if (localCollections.length === 0) {
      return (
        <EmptyState
          className={styles.emptyState}
          icon="📚"
          title="暂无合集"
          description="创建合集，整理你的系列作品"
        />
      );
    }
    return (
      <View>
        {localCollections.map((collection, i) => {
          const coverIds = [292, 106, 110, 225, 1080, 174];
          return (
            <View key={collection.id} className={styles.collectionCard}>
              <View className={styles.collectionCovers}>
                <View className={classnames(styles.coverStack, styles.coverStack1)}>
                  <Image
                    src={`https://picsum.photos/id/${coverIds[(i + 1) % coverIds.length]}/200/200`}
                    style={{ width: '100%', height: '100%' }}
                    mode="aspectFill"
                  />
                </View>
                <View className={classnames(styles.coverStack, styles.coverStack2)}>
                  <Image
                    src={`https://picsum.photos/id/${coverIds[(i + 2) % coverIds.length]}/200/200`}
                    style={{ width: '100%', height: '100%' }}
                    mode="aspectFill"
                  />
                </View>
                <View className={classnames(styles.coverStack, styles.coverStack3)}>
                  <Image
                    src={collection.cover}
                    style={{ width: '100%', height: '100%' }}
                    mode="aspectFill"
                  />
                </View>
                <View className={styles.collectionCountBadge}>
                  <Text>{collection.worksCount}</Text>
                </View>
              </View>
              <View className={styles.collectionInfo}>
                <Text className={styles.collectionName}>{collection.name}</Text>
                <Text className={styles.collectionMeta}>
                  {collection.worksCount} 个作品 · 创建于 {collection.createdAt}
                </Text>
                <View className={styles.collectionActions}>
                  <View
                    className={classnames(styles.actionBtn, styles.editBtn)}
                    style={{ flex: 'none', padding: '0 24rpx', width: 'auto' }}
                    onClick={() => Taro.showToast({ title: '编辑合集', icon: 'none' })}
                  >
                    <Text>✏️ 编辑</Text>
                  </View>
                  <View
                    className={classnames(styles.actionBtn, styles.permissionBtn)}
                    style={{ flex: 'none', padding: '0 24rpx', width: 'auto' }}
                    onClick={() => Taro.showToast({ title: '管理作品', icon: 'none' })}
                  >
                    <Text>📋 管理</Text>
                  </View>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderComments = () => {
    if (commentsByWork.length === 0) {
      return (
        <EmptyState
          className={styles.emptyState}
          icon="💬"
          title="暂无评论"
          description="作品收到评论后会显示在这里"
        />
      );
    }
    return (
      <View>
        {commentsByWork.map(({ work, comments }) => (
          <View key={work.id} style={{ marginBottom: '24rpx' }}>
            <View className={styles.commentSection}>
              <View className={styles.commentWorkHeader}>
                <Image
                  src={work.cover}
                  className={styles.commentWorkCover}
                  mode="aspectFill"
                />
                <Text className={styles.commentWorkTitle}>{work.title}</Text>
                <Text style={{ fontSize: '22rpx', color: '#8A9A8A' }}>
                  {comments.length} 条
                </Text>
              </View>
              {comments.map(comment => (
                <View key={comment.id} className={styles.commentItem}>
                  <View className={styles.commentHeader}>
                    <Image
                      src={comment.user.avatar}
                      className={styles.commentAvatar}
                      mode="aspectFill"
                    />
                    <View className={styles.commentUserInfo}>
                      <View className={styles.commentUserName}>
                        <Text>{comment.user.nickname}</Text>
                      </View>
                      <Text className={styles.commentTime}>{formatDate(comment.createdAt)}</Text>
                    </View>
                    <View
                      className={styles.commentDeleteBtn}
                      onClick={() => handleDeleteComment(comment.id)}
                    >
                      <Text>删除</Text>
                    </View>
                  </View>
                  <Text className={styles.commentContent}>{comment.content}</Text>
                  <View className={styles.commentLikes}>
                    <Text>❤️ {comment.likes}</Text>
                    {comment.replyCount && comment.replyCount > 0 && (
                      <Text>💬 {comment.replyCount} 条回复</Text>
                    )}
                  </View>
                  {comment.replies && comment.replies.length > 0 && (
                    <View className={styles.commentReplySection}>
                      {comment.replies.map(reply => (
                        <View key={reply.id} className={styles.replyItem}>
                          <View className={styles.replyHeader}>
                            <Image
                              src={reply.user.avatar}
                              className={styles.replyAvatar}
                              mode="aspectFill"
                            />
                            <Text className={styles.replyUserName}>{reply.user.nickname}</Text>
                            <Text className={styles.commentTime}>{formatDate(reply.createdAt)}</Text>
                            <View
                              className={styles.commentDeleteBtn}
                              style={{ marginLeft: 'auto', padding: '4rpx 12rpx' }}
                              onClick={() => handleDeleteComment(reply.id, true, comment.id)}
                            >
                              <Text>删除</Text>
                            </View>
                          </View>
                          <Text className={styles.replyContent}>{reply.content}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <View className={styles.replyInputWrapper}>
                    <Input
                      className={styles.replyInput}
                      placeholder={`回复 ${comment.user.nickname}...`}
                      value={replyInputs[comment.id] || ''}
                      onInput={(e) => handleReplyInputChange(comment.id, e.detail.value)}
                      confirmType="send"
                      onConfirm={() => handleSendReply(comment.id)}
                    />
                    <View
                      className={styles.replySendBtn}
                      onClick={() => handleSendReply(comment.id)}
                    >
                      <Text>发送</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderPermissionPopup = () => {
    if (!permissionVisible) return null;
    const currentPermission = getCurrentWorkPermission();
    return (
      <View className={styles.permissionMask} onClick={() => setPermissionVisible(false)}>
        <View className={styles.permissionPopup} onClick={(e) => e.stopPropagation()}>
          <Text className={styles.permissionTitle}>作品权限设置</Text>
          <View className={styles.permissionOptions}>
            {permissionOptions.map(opt => (
              <View
                key={opt.key}
                className={classnames(
                  styles.permissionOption,
                  currentPermission === opt.key && styles.permissionOptionActive
                )}
                onClick={() => handlePermissionChange(opt.key)}
              >
                <View className={styles.permissionIcon} style={{ background: opt.bg }}>
                  <Text>{opt.icon}</Text>
                </View>
                <View className={styles.permissionInfo}>
                  <Text className={styles.permissionLabel}>{opt.label}</Text>
                  <Text className={styles.permissionDesc}>{opt.desc}</Text>
                </View>
                <View
                  className={classnames(
                    styles.permissionCheck,
                    currentPermission === opt.key && styles.permissionCheckActive
                  )}
                >
                  <Text>✓</Text>
                </View>
              </View>
            ))}
          </View>
          <View
            className={styles.permissionCancelBtn}
            onClick={() => {
              setPermissionVisible(false);
              setCurrentWorkId(null);
            }}
          >
            <Text>取消</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'all':
        return renderAllWorks();
      case 'draft':
        return renderDrafts();
      case 'collections':
        return renderCollections();
      case 'comments':
        return renderComments();
      default:
        return null;
    }
  };

  return (
    <View className={styles.page}>
      <View className={styles.tabArea}>
        <TabHeader
          tabs={tabs}
          activeKey={activeTab}
          onChange={(k) => setActiveTab(k as TabKey)}
          variant="underline"
          scrollable
        />
      </View>

      <ScrollView scrollY>
        <View className={styles.contentArea}>
          {renderContent()}
        </View>
        <View className={styles.spacer} />
      </ScrollView>

      {renderPermissionPopup()}
    </View>
  );
};

export default WorksPage;
