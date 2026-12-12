-- 更新 videos 存储桶的文件大小限制为 5GB (5 * 1024 * 1024 * 1024 = 5368709120 bytes)
UPDATE storage.buckets 
SET file_size_limit = 5368709120 
WHERE id = 'videos';

-- 同时更新 thumbnails 和 avatars 存储桶的大小限制（可选，根据需要调整）
UPDATE storage.buckets 
SET file_size_limit = 104857600 
WHERE id = 'thumbnails';

UPDATE storage.buckets 
SET file_size_limit = 10485760 
WHERE id = 'avatars';
