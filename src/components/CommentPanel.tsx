import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, MessageSquare, ChevronDown, ChevronUp, CornerDownRight, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { Comment, SortMode, CommentStatus } from '../types';
import { formatTime, formatRelativeTime } from '../utils/timeFormat';

interface CommentPanelProps {
  comments: Comment[];
  currentTime: number;
  onCommentClick: (time: number) => void;
  onAddComment: (content: string) => void;
  onAddReply: (parentId: string, content: string) => void;
  onUpdateStatus: (commentId: string, status: CommentStatus) => void;
  currentUser: { name: string; avatar: string; color: string };
}

const statusConfig: Record<CommentStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  pending: { label: '进行中', color: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.2)', icon: <AlertCircle size={12} /> },
  modified: { label: '已修改', color: '#3b82f6', bgColor: 'rgba(59, 130, 246, 0.2)', icon: <RefreshCw size={12} /> },
  verified: { label: '已验证', color: '#10b981', bgColor: 'rgba(16, 185, 129, 0.2)', icon: <CheckCircle2 size={12} /> },
};

type StatusFilter = 'all' | CommentStatus;

export const CommentPanel: React.FC<CommentPanelProps> = ({
  comments,
  currentTime,
  onCommentClick,
  onAddComment,
  onAddReply,
  onUpdateStatus,
  currentUser
}) => {
  const [sortMode, setSortMode] = useState<SortMode>('timestamp');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [newComment, setNewComment] = useState('');
  const [collapsedComments, setCollapsedComments] = useState<Set<string>>(new Set());
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);

  const filteredComments = useMemo(() => {
    let filtered = comments.filter(c => !c.parentId);
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }
    return filtered;
  }, [comments, statusFilter]);

  const sortedComments = useMemo(() => {
    const sorted = [...filteredComments];
    if (sortMode === 'time') {
      sorted.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } else {
      sorted.sort((a, b) => a.videoTime - b.videoTime);
    }
    return sorted;
  }, [filteredComments, sortMode]);

  const statusCounts = useMemo(() => {
    const rootComments = comments.filter(c => !c.parentId);
    return {
      all: rootComments.length,
      pending: rootComments.filter(c => c.status === 'pending').length,
      modified: rootComments.filter(c => c.status === 'modified').length,
      verified: rootComments.filter(c => c.status === 'verified').length,
    };
  }, [comments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      onAddComment(newComment.trim());
      setNewComment('');
    }
  };

  const handleReplySubmit = (parentId: string) => {
    if (replyContent.trim()) {
      onAddReply(parentId, replyContent.trim());
      setReplyContent('');
      setReplyingTo(null);
    }
  };

  const toggleExpand = (commentId: string) => {
    setCollapsedComments(prev => {
      const next = new Set(prev);
      if (next.has(commentId)) {
        next.delete(commentId);
      } else {
        next.add(commentId);
      }
      return next;
    });
  };

  const handleInputFocus = () => {
    setIsInputFocused(true);
  };

  const handleInputBlur = () => {
    setIsInputFocused(false);
  };

  const StatusBadge: React.FC<{ status: CommentStatus; commentId: string }> = ({ status, commentId }) => {
    const config = statusConfig[status];
    const [isOpen, setIsOpen] = useState(false);

    return (
      <div className="relative">
        <motion.button
          whileHover={{ scale: 1.05 }}
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-all"
          style={{ backgroundColor: config.bgColor, color: config.color }}
        >
          {config.icon}
          {config.label}
        </motion.button>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-20 py-1 min-w-[100px]"
            >
              {(Object.keys(statusConfig) as CommentStatus[]).map(s => (
                <button
                  key={s}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateStatus(commentId, s);
                    setIsOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 hover:bg-slate-700 transition-colors"
                  style={{ color: statusConfig[s].color }}
                >
                  {statusConfig[s].icon}
                  {statusConfig[s].label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const ReplyItem: React.FC<{ reply: Comment; parentId: string; parentReviewerName: string }> = ({ reply, parentId, parentReviewerName }) => {
    const [isReplying, setIsReplying] = useState(false);
    const [localReplyContent, setLocalReplyContent] = useState(`@${reply.reviewer.name} `);

    return (
      <div className="flex items-start gap-2">
        <img
          src={reply.reviewer.avatar}
          alt={reply.reviewer.name}
          className="w-7 h-7 rounded-full border"
          style={{ borderColor: reply.reviewer.color }}
        />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-medium text-slate-300 text-sm">
              {reply.reviewer.name}
            </span>
            <span className="text-slate-500 text-xs">
              {formatRelativeTime(reply.createdAt)}
            </span>
          </div>
          <p className="text-slate-400 text-sm">
            {reply.content.split(/(@[^\s]+)/g).map((part, i) =>
              part.startsWith('@') ? (
                <span key={i} className="text-blue-400 font-medium">{part}</span>
              ) : (
                part
              )
            )}
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={(e) => {
              e.stopPropagation();
              if (!isReplying) {
                setLocalReplyContent(`@${reply.reviewer.name} `);
              }
              setIsReplying(!isReplying);
            }}
            className="flex items-center gap-1 text-slate-500 text-xs hover:text-blue-400 transition-colors mt-1"
          >
            <CornerDownRight size={10} />
            回复
          </motion.button>

          <AnimatePresence>
            {isReplying && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start gap-2">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-6 h-6 rounded-full border"
                    style={{ borderColor: currentUser.color }}
                  />
                  <div className="flex-1">
                    <textarea
                      value={localReplyContent}
                      onChange={(e) => setLocalReplyContent(e.target.value)}
                      placeholder={`回复 ${reply.reviewer.name}...`}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500 transition-all"
                      rows={2}
                    />
                    <div className="flex items-center justify-end gap-2 mt-2">
                      <button
                        onClick={() => {
                          setIsReplying(false);
                          setLocalReplyContent(`@${reply.reviewer.name} `);
                        }}
                        className="px-3 py-1 text-slate-400 text-xs hover:text-white transition-colors"
                      >
                        取消
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          if (localReplyContent.trim()) {
                            onAddReply(parentId, localReplyContent.trim());
                            setLocalReplyContent(`@${reply.reviewer.name} `);
                            setIsReplying(false);
                          }
                        }}
                        disabled={!localReplyContent.trim()}
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-500 text-white text-xs font-medium rounded-lg transition-colors"
                      >
                        发送
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-slate-900/50 border-l border-slate-800">
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <MessageSquare size={20} className="text-blue-500" />
          评论 ({statusCounts.all})
        </h2>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSortMode('timestamp')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              sortMode === 'timestamp'
                ? 'bg-blue-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Clock size={14} />
            时间戳
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSortMode('time')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              sortMode === 'time'
                ? 'bg-blue-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            发布时间
          </motion.button>
        </div>
      </div>

      <div className="flex items-center gap-1 p-3 border-b border-slate-800 bg-slate-900/30">
        {(['all', 'pending', 'modified', 'verified'] as StatusFilter[]).map((status) => (
          <motion.button
            key={status}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setStatusFilter(status)}
            className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
              statusFilter === status
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {status === 'all' ? '全部' : statusConfig[status as CommentStatus].label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
              statusFilter === status ? 'bg-slate-600' : 'bg-slate-800'
            }`}>
              {statusCounts[status]}
            </span>
          </motion.button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence>
          {sortedComments.map((comment, index) => (
            <motion.div
              key={comment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
              className="group"
            >
              <motion.div
                whileHover={{ backgroundColor: 'rgba(30, 41, 59, 0.8)' }}
                onClick={() => onCommentClick(comment.videoTime)}
                className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 cursor-pointer transition-all hover:border-slate-600"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={comment.reviewer.avatar}
                    alt={comment.reviewer.name}
                    className="w-10 h-10 rounded-full border-2"
                    style={{ borderColor: comment.reviewer.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-white">
                        {comment.reviewer.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={comment.status} commentId={comment.id} />
                        <motion.span
                          whileHover={{ scale: 1.1 }}
                          className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs font-medium rounded-full"
                        >
                          {formatTime(comment.videoTime)}
                        </motion.span>
                        <span className="text-slate-500 text-xs">
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                      </div>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {comment.content}
                    </p>

                    <div className="flex items-center gap-4 mt-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setReplyingTo(replyingTo === comment.id ? null : comment.id);
                        }}
                        className="flex items-center gap-1 text-slate-400 text-xs hover:text-blue-400 transition-colors"
                      >
                        <CornerDownRight size={12} />
                        回复
                      </motion.button>
                      {comment.replies && comment.replies.length > 0 && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(comment.id);
                          }}
                          className="flex items-center gap-1 text-blue-400 text-xs font-medium"
                        >
                          {collapsedComments.has(comment.id) ? (
                            <>
                              <ChevronDown size={14} />
                              {comment.replies.length} 条回复
                            </>
                          ) : (
                            <>
                              <ChevronUp size={14} />
                              收起回复
                            </>
                          )}
                        </motion.button>
                      )}
                    </div>

                    <AnimatePresence>
                      {replyingTo === comment.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="mt-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-start gap-2">
                            <img
                              src={currentUser.avatar}
                              alt={currentUser.name}
                              className="w-7 h-7 rounded-full border"
                              style={{ borderColor: currentUser.color }}
                            />
                            <div className="flex-1">
                              <textarea
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                placeholder="写下你的回复..."
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500 transition-all"
                                rows={2}
                              />
                              <div className="flex items-center justify-end gap-2 mt-2">
                                <button
                                  onClick={() => {
                                    setReplyingTo(null);
                                    setReplyContent('');
                                  }}
                                  className="px-3 py-1 text-slate-400 text-xs hover:text-white transition-colors"
                                >
                                  取消
                                </button>
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleReplySubmit(comment.id)}
                                  disabled={!replyContent.trim()}
                                  className="px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-500 text-white text-xs font-medium rounded-lg transition-colors"
                                >
                                  发送
                                </motion.button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {comment.replies && comment.replies.length > 0 && (
                      <AnimatePresence>
                        {!collapsedComments.has(comment.id) && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="mt-3 space-y-3 pl-4 border-l-2 border-slate-700"
                          >
                            {comment.replies.map((reply) => (
                              <ReplyItem key={reply.id} reply={reply} parentId={comment.id} parentReviewerName={comment.reviewer.name} />
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-4 border-t border-slate-800">
        <form onSubmit={handleSubmit}>
          <div className="flex items-start gap-3">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full border-2"
              style={{ borderColor: currentUser.color }}
            />
            <div className="flex-1">
              <div className="relative">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  placeholder={`在 ${formatTime(currentTime)} 添加评论...`}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  rows={3}
                />
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <span className="text-slate-500 text-xs">
                    {formatTime(currentTime)}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-slate-500 text-xs">
                  按 Enter 发送，Shift + Enter 换行
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={!newComment.trim()}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  发送评论
                </motion.button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
