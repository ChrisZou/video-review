# 视频审阅协作平台

基于 React 和 Supabase 的视频上传、时间点评论和分享审阅工具。

## 本地运行

请使用测试账号和样例视频。头像由 DiceBear 生成，浏览器会向其发送用户 ID 或随机值作为种子。

准备自己的 Supabase 测试项目，复制前端配置模板。

```sh
cp src/supabase/deployment.example.ts src/supabase/deployment.local.ts
```

在本地配置中填写项目的 `supabaseUrl` 和浏览器可用的 publishable key 或 anon key。通过同源反向代理（`/sb-api`）访问时，URL 可留空。密钥随前端打包，管理员密钥只能配置在服务端。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 <http://localhost:3266>。生产构建使用 `pnpm build`，文件输出到 `dist/`。更换前端配置后需要重新构建。

## 后端与上线前权限

`migrations/` 保存数据库和存储迁移，`functions/` 保存两个云函数。当前配置适合隔离测试。接入真实用户数据前需完成以下修改。

- 移除项目、视频、评论等表的匿名全表读写策略，按所有者和协作者授权。限制用户资料读取，保护邮箱。
- 限制分享记录的读取，仅允许持有有效令牌的人访问对应视频，并在服务端校验到期和撤销状态。
- 收紧视频、缩略图和头像的存储权限。私有视频改用按授权签发的限时链接，限制文件写入和删除。
- 为上传和时长更新函数启用身份验证，校验调用者对目标视频的权限，并限制管理员权限的使用范围。

若已有部署，应在该环境核对实际生效的策略。

## 许可证

[MIT License](./LICENSE) © 2026 Video Review Contributors
