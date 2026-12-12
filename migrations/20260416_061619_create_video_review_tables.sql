-- 创建项目表
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived', 'completed')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 创建视频表
CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  duration INTEGER DEFAULT 0,
  thumbnail_url TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'ready', 'error')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 创建审阅者表
CREATE TABLE IF NOT EXISTS public.reviewers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  avatar_url TEXT,
  color TEXT DEFAULT '#3b82f6',
  email TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 创建评论表
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID REFERENCES public.videos(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES public.reviewers(id) ON DELETE CASCADE,
  video_time INTEGER NOT NULL,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 创建项目协作者关联表
CREATE TABLE IF NOT EXISTS public.project_collaborators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES public.reviewers(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('owner', 'editor', 'viewer')),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(project_id, reviewer_id)
);

-- 启用 RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviewers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_collaborators ENABLE ROW LEVEL SECURITY;

-- 创建 RLS 策略 - 允许匿名用户读取
CREATE POLICY "允许匿名用户查看项目" ON public.projects FOR SELECT USING (true);
CREATE POLICY "允许匿名用户查看视频" ON public.videos FOR SELECT USING (true);
CREATE POLICY "允许匿名用户查看审阅者" ON public.reviewers FOR SELECT USING (true);
CREATE POLICY "允许匿名用户查看评论" ON public.comments FOR SELECT USING (true);
CREATE POLICY "允许匿名用户查看协作者" ON public.project_collaborators FOR SELECT USING (true);

-- 允许匿名用户创建数据
CREATE POLICY "允许匿名用户创建项目" ON public.projects FOR INSERT WITH CHECK (true);
CREATE POLICY "允许匿名用户创建视频" ON public.videos FOR INSERT WITH CHECK (true);
CREATE POLICY "允许匿名用户创建审阅者" ON public.reviewers FOR INSERT WITH CHECK (true);
CREATE POLICY "允许匿名用户创建评论" ON public.comments FOR INSERT WITH CHECK (true);
CREATE POLICY "允许匿名用户创建协作者" ON public.project_collaborators FOR INSERT WITH CHECK (true);

-- 允许匿名用户更新数据
CREATE POLICY "允许匿名用户更新项目" ON public.projects FOR UPDATE USING (true);
CREATE POLICY "允许匿名用户更新视频" ON public.videos FOR UPDATE USING (true);
CREATE POLICY "允许匿名用户更新审阅者" ON public.reviewers FOR UPDATE USING (true);
CREATE POLICY "允许匿名用户更新评论" ON public.comments FOR UPDATE USING (true);
CREATE POLICY "允许匿名用户更新协作者" ON public.project_collaborators FOR UPDATE USING (true);

-- 允许匿名用户删除数据
CREATE POLICY "允许匿名用户删除项目" ON public.projects FOR DELETE USING (true);
CREATE POLICY "允许匿名用户删除视频" ON public.videos FOR DELETE USING (true);
CREATE POLICY "允许匿名用户删除审阅者" ON public.reviewers FOR DELETE USING (true);
CREATE POLICY "允许匿名用户删除评论" ON public.comments FOR DELETE USING (true);
CREATE POLICY "允许匿名用户删除协作者" ON public.project_collaborators FOR DELETE USING (true);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_videos_project_id ON public.videos(project_id);
CREATE INDEX IF NOT EXISTS idx_comments_video_id ON public.comments(video_id);
CREATE INDEX IF NOT EXISTS idx_comments_reviewer_id ON public.comments(reviewer_id);
CREATE INDEX IF NOT EXISTS idx_comments_video_time ON public.comments(video_time);
CREATE INDEX IF NOT EXISTS idx_project_collaborators_project_id ON public.project_collaborators(project_id);
CREATE INDEX IF NOT EXISTS idx_project_collaborators_reviewer_id ON public.project_collaborators(reviewer_id);

-- 插入示例数据
INSERT INTO public.reviewers (id, name, avatar_url, color) VALUES
  ('11111111-1111-1111-1111-111111111111', '张导演', 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang', '#3b82f6'),
  ('22222222-2222-2222-2222-222222222222', '李剪辑', 'https://api.dicebear.com/7.x/avataaars/svg?seed=li', '#10b981'),
  ('33333333-3333-3333-3333-333333333333', '王监制', 'https://api.dicebear.com/7.x/avataaars/svg?seed=wang', '#f59e0b'),
  ('44444444-4444-4444-4444-444444444444', '陈美术', 'https://api.dicebear.com/7.x/avataaars/svg?seed=chen', '#ec4899');
