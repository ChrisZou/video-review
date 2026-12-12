export type CommentStatus = 'pending' | 'modified' | 'verified';

export interface Reviewer {
  id: string;
  name: string;
  avatar: string;
  color: string;
}

export interface Comment {
  id: string;
  videoTime: number;
  content: string;
  reviewer: Reviewer;
  createdAt: Date;
  status: CommentStatus;
  parentId?: string | null;
  replies?: Comment[];
}

export interface VideoInfo {
  id: string;
  title: string;
  url: string;
  duration: number;
  thumbnail?: string;
}

export type SortMode = 'time' | 'timestamp';

export const statusLabels: Record<CommentStatus, { label: string; color: string; bgColor: string }> = {
  pending: { label: '进行中', color: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.2)' },
  modified: { label: '已修改', color: '#3b82f6', bgColor: 'rgba(59, 130, 246, 0.2)' },
  verified: { label: '已验证', color: '#10b981', bgColor: 'rgba(16, 185, 129, 0.2)' },
};
