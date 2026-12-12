ALTER TABLE videos ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用户只能查看自己的视频" ON videos FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户只能创建自己的视频" ON videos FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户只能更新自己的视频" ON videos FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "用户只能删除自己的视频" ON videos FOR DELETE USING (auth.uid() = user_id);
