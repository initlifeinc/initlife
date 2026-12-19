# InitLife 名片版

本分支 codex/card 维护名片版 dist。手记版在 main 独立开发，原版快照保留在 codex/homepage-20261021。请从主线执行[双版本发布流程](https://github.com/initlifeinc/initlife/blob/main/docs/DEPLOYMENT.md)，按需移植单独的公共修复。原始快照保留名片版原始说明。

## 博客更新

名片使用 `index.html` 和 `assets/home.css`。导航由 `assets/site.js` 统一提供。中英文博客列表使用 `journal.html`，月度归档继续使用 `blog.html`，原有文章路径保持不变。

在主线维护文章、首页列表、归档和 sitemap 后，在干净的本分支克隆中执行以下命令。

```sh
git fetch origin
python3 ops/sync-blog.py origin/main
git status --short
```

脚本从指定提交读取中英文内容、博客样式和插画。新增图片、删除的旧文件与公共脚本改动请单独核对。检查两种语言的列表、分类、文章和返回链接后提交并推送本分支。再从主线执行发布脚本。

initlife 品牌官网源码与部署文档。网站为无构建依赖的纯静态 HTML/CSS/JavaScript，生产环境由 Nginx 提供服务。

计划使用的 GitHub 仓库：<https://github.com/initlifeinc/initlife>

## 项目文档

- [项目分析与实施方案](docs/PROJECT_PLAN.md)
- [内容与资料清单](docs/CONTENT_INVENTORY.md)
- [部署说明](docs/DEPLOYMENT.md)

Linear 项目：[initlife 官网](https://linear.app/secretbankx/project/initlife-%E5%AE%98%E7%BD%91-aa980e8afd7d)

> 本仓库及未来发布的网站均按公开环境管理。禁止提交密码、API Key、访问令牌、证书、私钥、个人隐私或其他敏感信息。

## 两个站点

- `dist/`：个人数字名片，发布到 `https://initlife.com/`，中文 `/`、英文 `/en/`。
- `app-website/`：产品展示站 Git submodule，远程 `git@github.com:initlifeinc/app-website.git`，GitHub Pages 从该仓库 `main` 根目录发布到 `https://app.initlife.com/`。

首次克隆使用 `git clone --recurse-submodules`；已有克隆执行 `git submodule update --init --recursive`。更新产品站时，先在 submodule 内提交并推送，再在本仓库提交新的 submodule 指针。主站发布只上传 `dist/`，不包含子仓库源码与 Git 元数据。

## 本地预览

```bash
python3 -m http.server 4173 --directory dist
```

中文首页位于 `/`，英文首页位于 `/en/`。页头语言菜单会切换到对应地址，并保留“关于”或“记录”的锚点位置。
