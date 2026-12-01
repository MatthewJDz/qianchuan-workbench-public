# 千川工作台（对外版）

纯前端的工具整合入口，基于 React 19 + Vite 6 + Tailwind CSS 4 构建，使用 GitHub Pages 公开托管。页面本身不包含登录门禁、后端接口或任何密钥。

## 功能

- 顶部标题「千川工作台（对外版）」与「新窗口打开原网页」出口
- 左侧分组导航：星川工作台（2 个工具）、素材工作台（3 个工具）
- 五个工具以 iframe 方式按需挂载，切换 Tab 时保留已挂载页面状态
- 支持 Hash 深链接（如 `#insight`）与键盘导航（上下方向键、Home、End）
- 侧边栏标注「功能持续更新中···」

## 内嵌工具

| 分组 | 工具 | 地址 |
|---|---|---|
| 星川工作台 | 星川创作助手 | https://didimarco26.github.io/xingchuan-content-studio/ |
| 星川工作台 | 星川达人优选 | https://didimarco26.github.io/xingchuan-match-studio/ |
| 素材工作台 | 爆款素材洞察 | https://804607843-sudo.github.io/ |
| 素材工作台 | 优质素材参考 | https://f732e5d921b4.aime-site.bytedance.net/ |
| 素材工作台 | 素材经营计算器 | https://804607843-sudo.github.io/material-team-multi-client-calculator/lark-material-team-calculator.html |

本仓库只维护整合入口，不修改上述任何工具页面。各工具的访问与嵌入策略由其自身站点决定。

## 本地开发

```bash
npm install
npm run dev
npm run test
npm run build
```

## 发布说明

- `vite.config.js` 中设置 `base: './'`，适配 GitHub Pages 项目页的 `/<仓库名>/` 子路径
- 生产产物在 `dist/`，使用相对路径引用静态资源
- `gh-pages` 分支为孤立分支，仅包含 `index.html`、`404.html`（与 index 同内容，兼容 Hash 路由刷新）、`.nojekyll` 与 `assets/`
- GitHub 仓库 Settings → Pages 选择 `gh-pages` 分支根目录即可发布
