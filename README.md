# ENPG — 清华大学物理系实验核物理课题组主页

Experimental Nuclear Physics Group (ENPG), Department of Physics, Tsinghua University.

## 核心特性
- **现代科研深空科技风**：支持深色/浅色主题切换、中/英文双语切换。
- **升级版 ENPG 组徽**：保留原始 Logo 全部主体元素，升级为高清科技质感版（`public/logo-enpg-hd.png`）与矢量版（`public/logo-enpg-tech.svg`）。
- **三大主模块 + 国际合作子模块 + 知识库**：
  - **CSHINE / CSHINE+**：发展时间规划 + 实时动态粒子打靶 3D 模拟 + 悬停爆炸分解视图与子探测器详情浮窗。
  - **CEE**：基于 `CEESM/CeeRoot` 真实几何的 3D 全谱仪磁场偏转模拟 + **MWDC 多丝漂移室分层 3D 示意图**（X/U/V 立体丝面与中央避束区）。
  - **海洋中微子**：前沿方向预研模块。
  - **国际合作子模块**：日本理化所 **RIKEN SAMURAI** & 美国布鲁克海文 **RHIC STAR**。
  - **核物理知识库**：经典教材、导师课程讲义、组会技术报告与模拟框架入口。

## 本地开发与构建
```bash
npm install
npm run dev      # 本地开发预览
npm run build    # 生产构建（输出到 dist/）
```

## 内容维护（数据驱动）
- 导师信息：`src/data/advisor.ts`
- 成员名单与照片：`src/data/members.ts`（将照片放入 `public/photos/` 后设置 `photo: './photos/xxx.jpg'`）
- 论文目录：`src/data/publications.ts`
- CSHINE 时间轴：`src/data/timeline.ts`
- 知识库资源：`src/data/knowledge.ts`

## 部署到 GitHub Pages 与后续迁移学校域名
1. 在你的 GitHub 账号下新建仓库（如 `enpg-website`），推送本项目到 `main` 分支。
2. 在仓库 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**，仓库自带的 `.github/workflows/deploy.yml` 会自动构建并上线。
3. 本项目采用 `base: './'` 与 `HashRouter`，日后迁移到清华大学域名服务器时，只需将 `npm run build` 生成的 `dist/` 目录直接上传至 Web 根目录即可，无需任何代码修改。
