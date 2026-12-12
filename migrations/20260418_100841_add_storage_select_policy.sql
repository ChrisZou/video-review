-- 允许匿名用户查看和下载视频
CREATE POLICY "允许匿名用户查看视频" ON storage.objects
FOR SELECT USING (bucket_id = 'videos');

CREATE POLICY "允许匿名用户查看缩略图" ON storage.objects
FOR SELECT USING (bucket_id = 'thumbnails');

CREATE POLICY "允许匿名用户查看头像" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');
