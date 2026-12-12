-- 删除可能存在的旧策略
DROP POLICY IF EXISTS "允许匿名用户查看视频" ON storage.objects;
DROP POLICY IF EXISTS "允许任何人查看视频" ON storage.objects;

-- 创建新的公开访问策略
CREATE POLICY "允许任何人查看视频" ON storage.objects
FOR SELECT USING (bucket_id = 'videos');

-- 确保存储桶是公开的
UPDATE storage.buckets SET public = true WHERE id = 'videos';
