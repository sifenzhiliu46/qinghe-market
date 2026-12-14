# 青禾集市 · 校园二手交易平台

《软件工程专业导论》课程大作业网站，使用 HTML5 + CSS3 + 原生 JavaScript 完成，已部署到 GitHub Pages。

- 线上地址：<https://sifenzhiliu46.github.io/qinghe-market/>
- 仓库地址：<https://github.com/sifenzhiliu46/qinghe-market>
- 作者：密起源 · 软件工程 2601B · 2026250361037

> 本站为课程演示项目，商品、卖家与联系方式均为演示数据，不构成真实交易。

## 仓库说明

本仓库**只包含可部署的网站源码**：

```
.
├── .github/workflows/pages.yml   # GitHub Pages 自动部署
├── .gitignore
├── README.md
└── website/
    ├── index.html                # 首页
    ├── market.html               # 集市页
    ├── about.html                # 关于页
    ├── 404.html                  # 404 兜底
    ├── .nojekyll                 # 关闭 Jekyll
    ├── robots.txt
    └── assets/
        ├── css/style.css         # 设计变量、组件、响应式、暗色主题
        ├── js/data.js            # 商品与分类数据
        ├── js/main.js            # 渲染、收藏、详情、主题
        ├── js/market.js          # 筛选、排序、分页、发布
        ├── js/about.js           # FAQ、留言
        └── img/favicon.svg
```

实验报告、答辩 PPT、朗读版 PPT、逐字稿、截图等课程材料保存在本地 `deliverables/` 与 `screenshots/`，未随本仓库公开。

## 本地预览

站点零依赖，不需要安装任何东西。任选一种方式：

```bash
# 方式 1：任何静态服务器
npx serve website

# 方式 2：VS Code 安装 Live Server，右键 website/index.html → Open with Live Server
```

请使用 HTTP 方式预览，不要直接双击 `index.html`；`localStorage` 与 `history.replaceState` 在 `file://` 下可能受限。

## 功能

- **首页**：品牌首屏、搜索、分类入口、本周精选、交易流程、可持续数据、面交安全提示
- **集市**：关键词搜索、分类 / 成色 / 价格筛选、三种排序、每次加载 6 件、空状态
- **详情**：大图、价格、成色、标签、描述、卖家信息、复制联系方式、收藏
- **发布**：分组表单、逐字段校验、字数提示、写入 localStorage、列表即时更新、下架
- **收藏**：列表 / 详情 / 抽屉三处联动，角标计数，刷新后保留
- **主题**：浅色 / 暗色切换并持久化
- **响应式**：1060 / 900 / 640 三档断点，移动端抽屉菜单与单列布局
- **可访问性**：跳过导航、键盘打开卡片、弹窗焦点陷阱、抽屉 inert、aria-live 提示
- **关于页**：项目理念、时间线、技术说明、作者、FAQ、留言表单

## 技术

- 纯静态，无框架、无构建步骤、无运行时依赖
- 数据层 `data.js`、公共层 `main.js`、页面层 `market.js` / `about.js`
- 存储：`localStorage`（主题 / 收藏 / 发布 / 留言）
- 样式：CSS 变量、Grid / Flex、媒体查询、暗色主题、`prefers-reduced-motion`
- 自动化：Puppeteer 35 项端到端自检；Lighthouse 首页 99 / 100 / 100 / 100，集市页 100 / 100 / 100 / 100

## 部署

仓库已启用 GitHub Pages，来源为 **GitHub Actions**。推送到 `main` 后，`.github/workflows/pages.yml` 会自动发布 `website` 目录。

```bash
git add website
git commit -m "update: 修改页面"
git push
```

也可以在 Netlify 中把发布目录设置为 `website`，或把 `website` 文件夹拖入 Netlify Drop。

部署后检查：三页可打开、刷新不 404、HTTPS 下 localStorage 可用、移动端无横向滚动。
