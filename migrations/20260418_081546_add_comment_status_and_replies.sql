-- 添加评论状态枚举类型
CREATE TYPE comment_status AS ENUM ('pending', 'modified', 'verified');

-- 修改comments表添加状态字段
ALTER TABLE public.comments 
ADD COLUMN IF NOT EXISTS status comment_status DEFAULT 'pending';

-- 添加评论回复的RLS策略
CREATE POLICY "允许匿名用户更新评论状态" ON public.comments 
FOR UPDATE USING (true) 
WITH CHECK (true);

-- 创建索引优化查询
CREATE INDEX IF NOT EXISTS idx_comments_status ON public.comments(status);
CREATE INDEX IF NOT EXISTS idx_comments_video_id_status ON public.comments(video_id, status);
