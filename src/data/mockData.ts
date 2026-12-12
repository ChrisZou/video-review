import { Reviewer, Comment, VideoInfo } from '../types';

export const reviewers: Reviewer[] = [
  {
    id: '1',
    name: '张导演',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang',
    color: '#3b82f6'
  },
  {
    id: '2',
    name: '李剪辑',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=li',
    color: '#10b981'
  },
  {
    id: '3',
    name: '王监制',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wang',
    color: '#f59e0b'
  },
  {
    id: '4',
    name: '陈美术',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chen',
    color: '#ec4899'
  }
];

export const mockVideo: VideoInfo = {
  id: 'video-1',
  title: '产品宣传片_v3.mp4',
  url: 'https://www.w3schools.com/html/mov_bbb.mp4',
  duration: 10,
  thumbnail: 'https://peach.blender.org/wp-content/uploads/title_anouncement.jpg?x11217'
};

export const mockComments: Comment[] = [
  {
    id: 'c1',
    videoTime: 2,
    content: '开场节奏很好，但音乐音量可以稍微调低一点，让旁白更清晰',
    reviewer: reviewers[0],
    createdAt: new Date('2026-04-15T10:30:00'),
    replies: [
      {
        id: 'c1-r1',
        videoTime: 2,
        content: '同意，我会把音乐降低3dB',
        reviewer: reviewers[1],
        createdAt: new Date('2026-04-15T11:00:00')
      }
    ]
  },
  {
    id: 'c2',
    videoTime: 4,
    content: '这里的转场效果有点生硬，建议用淡入淡出',
    reviewer: reviewers[2],
    createdAt: new Date('2026-04-15T09:15:00')
  },
  {
    id: 'c3',
    videoTime: 6,
    content: '产品特写镜头很棒！光线处理得很专业',
    reviewer: reviewers[3],
    createdAt: new Date('2026-04-15T14:20:00')
  },
  {
    id: 'c4',
    videoTime: 7,
    content: '客户logo出现的时间太短了，建议延长到3秒',
    reviewer: reviewers[0],
    createdAt: new Date('2026-04-15T16:45:00')
  },
  {
    id: 'c5',
    videoTime: 8,
    content: '结尾的CTA按钮颜色可以换成品牌色',
    reviewer: reviewers[2],
    createdAt: new Date('2026-04-15T17:30:00')
  },
  {
    id: 'c6',
    videoTime: 5,
    content: '这个场景的色彩饱和度有点高，需要调整一下',
    reviewer: reviewers[3],
    createdAt: new Date('2026-04-15T11:20:00')
  },
  {
    id: 'c7',
    videoTime: 3,
    content: '旁白的语速在这里有点快，观众可能跟不上',
    reviewer: reviewers[1],
    createdAt: new Date('2026-04-15T13:10:00')
  }
];

export const currentUser: Reviewer = reviewers[0];
