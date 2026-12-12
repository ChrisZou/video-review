-- 创建匿名用户表
CREATE TABLE IF NOT EXISTS public.anonymous_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fingerprint TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  color TEXT NOT NULL DEFAULT '#3b82f6',
  created_at TIMESTAMP DEFAULT NOW()
);

-- 创建视频分享链接表
CREATE TABLE IF NOT EXISTS public.video_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
  share_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  created_by UUID REFERENCES public.reviewers(id),
  expires_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 修改 comments 表支持匿名用户
ALTER TABLE public.comments ADD COLUMN IF NOT EXISTS anonymous_user_id UUID REFERENCES public.anonymous_users(id);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_anonymous_users_fingerprint ON public.anonymous_users(fingerprint);
CREATE INDEX IF NOT EXISTS idx_video_shares_token ON public.video_shares(share_token);
CREATE INDEX IF NOT EXISTS idx_video_shares_video ON public.video_shares(video_id);
CREATE INDEX IF NOT EXISTS idx_comments_anonymous_user ON public.comments(anonymous_user_id);

-- 启用 RLS
ALTER TABLE public.anonymous_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_shares ENABLE ROW LEVEL SECURITY;

-- 匿名用户策略：任何人可以创建和查看
CREATE POLICY "允许匿名创建用户" ON public.anonymous_users
  FOR INSERT WITH CHECK (true);

CREATE POLICY "允许查看匿名用户" ON public.anonymous_users
  FOR SELECT USING (true);

-- 视频分享策略：任何人可以通过token查看
CREATE POLICY "允许通过token查看分享" ON public.video_shares
  FOR SELECT USING (is_active = true AND (expires_at IS NULL OR expires_at > NOW()));

CREATE POLICY "允许认证用户创建分享" ON public.video_shares
  FOR INSERT WITH CHECK (true);
