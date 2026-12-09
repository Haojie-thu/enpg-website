# ENPG 课题组主页共同维护与协作指南（Contributing Guide）

欢迎 ENPG 课题组各位老师和同学通过 **Pull Request (PR)** 共同维护和丰富我们的主页！

## 1. 常见内容维护位置（无需懂前端框架）
- **更新个人简介 / 头像 / 主页链接**：
  - 将个人照片放入 `public/photos/`（如 `public/photos/your-name.jpg`）；
  - 编辑 `src/data/members.ts`，修改对应条目或添加新成员。
- **添加新发表论文**：
  - 编辑 `src/data/publications.ts`，按格式补充年份、标题、作者、期刊与 DOI。
- **上传新照片到照片墙**：
  - 将照片放入 `public/gallery/`；
  - 在 `src/data/gallery.ts` 中新增一条记录。
- **补充知识库（课件 / 报告 / 教材）**：
  - 编辑 `src/data/knowledge.ts`。

## 2. 通过 Pull Request 协作流程
1. **被邀请为 Collaborator 后**（或 Fork 本仓库）：
   ```bash
   git clone https://github.com/Haojie-thu/enpg-website.git
   cd enpg-website
   git checkout -b feat/update-my-profile
   ```
2. 本地修改并预览（可选）：
   ```bash
   npm install
   npm run dev
   ```
3. 提交并推送分支，在 GitHub 仓库发起 **Pull Request** 到 `main` 分支：
   ```bash
   git add .
   git commit -m "Update profile / add photos"
   git push -u origin feat/update-my-profile
   ```
4. 审核合并 PR 后，维护者打包 `dist/` 同步至 `gh-pages` 分支即可更新公网页面。
