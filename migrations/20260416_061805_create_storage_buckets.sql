-- 创建视频存储桶
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true);

-- 创建缩略图存储桶
INSERT INTO storage.buckets (id, name, public)
VALUES ('thumbnails', 'thumbnails', true);

-- 创建头像存储桶
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true);
