-- 为存储桶创建 RLS 策略，允许匿名用户上传文件
CREATE POLICY "允许匿名用户上传视频" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'videos');

CREATE POLICY "允许匿名用户上传缩略图" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'thumbnails');

CREATE POLICY "允许匿名用户上传头像" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'avatars');

-- 允许匿名用户更新和删除自己上传的文件
CREATE POLICY "允许匿名用户更新视频" ON storage.objects
FOR UPDATE USING (bucket_id = 'videos');

CREATE POLICY "允许匿名用户删除视频" ON storage.objects
FOR DELETE USING (bucket_id = 'videos');

CREATE POLICY "允许匿名用户更新缩略图" ON storage.objects
FOR UPDATE USING (bucket_id = 'thumbnails');

CREATE POLICY "允许匿名用户删除缩略图" ON storage.objects
FOR DELETE USING (bucket_id = 'thumbnails');

CREATE POLICY "允许匿名用户更新头像" ON storage.objects
FOR UPDATE USING (bucket_id = 'avatars');

CREATE POLICY "允许匿名用户删除头像" ON storage.objects
FOR DELETE USING (bucket_id = 'avatars');
