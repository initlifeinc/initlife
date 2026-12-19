# 主站双版本维护与发布

| 版本 | 开发分支 | 部署名称 | 初始可回滚版本 |
| --- | --- | --- | --- |
| 个人手记 | `main` | `journal` | `758bcf3` |
| 名片与博客 | `codex/card` | `card` | `352c49c` |

`codex/homepage-20261021` 留作原名片快照。两个开发分支分别维护各自的 `dist/`，共用一个生产域名，同一时间全站只有一个生效版本。两个产品子站独立发布。

## 名片版博客

名片版从 57ba495 开始在首页导航提供 [博客](https://initlife.com/journal.html)，[按月归档](https://initlife.com/blog.html) 和文章地址沿用手记版。352c49c 仅保留原始名片，切回该快照会缺少新增文章。手记版以根路径作为文章列表。

新增 AI 编程笔记时，先在 main 维护文章和中英文列表、归档、分类计数与 sitemap，提交并推送。然后在干净的 codex/card 克隆执行 `git fetch origin` 和 `python3 ops/sync-blog.py origin/main`。脚本把手记首页复制为两种语言的 journal.html 并改写链接，保留名片首页和独立导航。核对新增图片、已删除页面、导航脚本与书签，测试后推送 codex/card。按下文从主线发布目标分支，验收后更新版本表。同步文章不自动上线。

## 分开迭代

- 在对应分支上修改和测试。可用两个独立克隆分别预览，避免切分支时影响本地子模块。旧分支基于 352c49c，早于 SecretBankX 子模块接入。
- 首页、文章、样式与导航按版本维护。备案、公共资源或兼容性修复单独提交，在另一分支用 `git cherry-pick -x <提交号>` 按需移植，再核对两边的路径与交互。避免把整个分支合并到另一版。
- 为改动的 CSS、JS 和图片更新引用版本或文件名。两个版本共用域名，浏览器可能保留上次访问的资源。
- 发布工具和版本表只在主线维护。在主线克隆中运行以下命令，不必切换工作区。先推送目标分支，再执行 `git fetch origin`。

## 准备新版本

以名片版为例，手记版改用 `origin/main`。先确认提交和差异，按该提交的 dist 发布。纯文档、工具或子模块变更无需重新发布。

```sh
git log -1 --oneline origin/codex/card
./ops/stage-release.sh origin/codex/card
```

脚本只上传指定提交中的 dist，先在临时目录解包并校验，通过后生成独立的 releases 目录。已存在的版本不会被覆盖，current 保持原样。记下打印的版本号。已有版本可直接使用。

## 全站切换与回滚

先记下当前版本。新版本首次上线执行 `./ops/activate-release.sh <版本号>`，检查 `nginx -t`、线上中英文首页、随笔、文章、备案链接、静态资源和深层 404。测试通过后，在主线 [版本表](../ops/releases.conf) 只更新对应一行并提交。失败时按原版本号切回。切勿用尚未部署的分支最新提交替代已验证的版本号。

日常切换时在主线使用以下命令之一。切换前拉取最新版本表，确认目标已部署。切换不会修改 Nginx 配置。

```sh
./ops/activate-release.sh journal
./ops/activate-release.sh card
```

回滚到指定版本可直接传入提交号。服务器目录为 `root@aliyun_server:/root/workspace/initlife_website/releases/<short-sha>`，`current` 通过相对符号链接原子切换。保留旧目录，尤其是版本表和回滚记录引用的目录。

---

# 历史发布结构（2026-10-21）

- 个人站：`initlife.com`，`main` 分支 `dist/`，阿里云 Nginx 静态托管，原子发布目录 `/root/workspace/initlife_website/releases/<short-sha>`，切换 `current`。
- 产品站：`app.initlife.com`，独立仓库 `initlifeinc/app-website` 的 `main` 根目录，经 GitHub Pages 发布；DNS `app` CNAME 指向 `initlifeinc.github.io`。CNAME 指向账号域名，不包含仓库路径。
- 主仓库通过 `app-website/` 和 `secretbankx-website/` 两个 submodule 分别锁定产品集合站与 SecretBankX 官网提交；更新子仓库后须显式提交父仓库指针。SecretBankX 官网继续由独立仓库 `initlifeinc/secretbankx-website` 的 `main` 根目录发布到 `secretbankx.initlife.com`。
- 产品站从 `app_webpage` 的 `dist/` 导出，源提交 `64af5cda08da77c666de44987f3265ae3c02911f`，保留该目录的提交历史；原分支不删除。
- 首次配置 GitHub Pages 域名后需等待证书签发，再开启强制 HTTPS。验证要求：权威 DNS 的 CNAME、GitHub Pages 构建、HTTPS 页面及静态资源、主站到产品站入口。
- 本次不改动 Nginx 配置；旧 release 保留，可切换 `current` 回滚。GitHub Pages 可通过回退产品仓库提交回滚。

## 本次上线验收：通过

- 个人名片 release：`0af4131`，中英文 HTML 与 CSS/JS 均与本地发布源逐字节一致，Nginx 配置检查通过。
- 产品仓库：`https://github.com/initlifeinc/app-website`，GitHub Pages 构建成功，域名 `app.initlife.com`，强制 HTTPS 已开启。父仓库 submodule 锁定 GitHub 域名设置产生的最终提交 `487328d`。
- DNS：`app` 从旧 A 记录改为 `initlifeinc.github.io` 的 CNAME，TTL 600 秒；公共 DNS 与 GitHub DNS 检查均通过。主域名和 `secretbankx` 的解析未改动。
- 两站 HTTPS 页面、全部引用静态资源、深层不存在路径的 404、备案链接均验证通过；产品站 HTTP 返回 301 至 HTTPS。
- 原 `secretbankx.initlife.com` 的 Pages 绑定、构建和强制 HTTPS 仍正常。
- 回滚主站可将 `current` 切回 `releases/a5343fe`。产品页面可回退子仓库提交；如需恢复迁移前的 `app` DNS，原记录为默认线路 A `47.99.134.247`、TTL 600 秒。

以下为首次部署时的历史记录，当前状态以上述结构和实时查询为准。

---

# initlife 官网：部署说明

> 状态：HTTP 部署完成，等待 DNS 生效后配置 HTTPS。
>
> 核验日期：2026-09-20

## 1. 已确认的部署目标

- SSH：`root@aliyun_server`
- 操作系统：Alibaba Cloud Linux 3
- 网站文件目录：`/root/workspace/initlife_website`
- 正式域名：`initlife.com`
- GitHub 源码仓库：`https://github.com/initlifeinc/initlife`
- DNS：由网站所有者在阿里云侧将 `initlife.com` 指向服务器
- 服务器配置、HTTPS 和站点发布：由开发侧完成
- Nginx 读取路径：`/var/www/initlife`，由 `/root/workspace/initlife_website` 只读绑定挂载；发布文件仍只维护在约定的 `/root/workspace/initlife_website` 下

## 2. 当前服务器状态

- SSH 连接正常。
- Nginx 1.24.0 已安装、启用并监听公网 80 端口。
- 当前发布版本位于 `/root/workspace/initlife_website/releases/2309c7a`。
- `/root/workspace/initlife_website/current` 使用相对符号链接指向当前版本。
- `/var/www/initlife` 是网站根目录的只读 bind mount，供 Nginx 读取。
- 原 SecretBankX Echo API 已调整为仅监听 `127.0.0.1:8080`，由 Nginx 默认虚拟主机代理。
- `firewalld` 当前未启用；云安全组状态无法仅从服务器内部确认。
- 尚未安装证书工具或启用 443，等待真实 DNS 生效后处理。
- 服务器网卡显示内网地址；公网地址和 DNS 生效结果以上线时的外部检查为准。

## 3. 部署设计约束

- 不直接覆盖或停止现有 SecretBankX 服务，除非上线前明确确认其迁移方式。
- 因 80 端口已有服务，正式部署需要先引入统一反向代理，再按域名转发现有服务并托管 initlife 静态站点。
- `/root` 目录不会为了 Nginx 放宽权限；使用只读 bind mount 将网站目录暴露给 Nginx。
- `initlife.com` 与 `www.initlife.com` 的取舍、跳转规则在 DNS 配置时确认。
- DNS 生效且 80/443 可从公网访问后，再申请并启用 HTTPS 证书。
- HTTP 应跳转到 HTTPS；证书续期应自动化。
- 发布过程应支持原子切换与快速回滚，避免直接在当前版本目录中逐文件覆盖。

## 4. 建议的服务器目录

```text
/root/workspace/initlife_website/
├── releases/
│   └── <release-id>/
├── current -> releases/<release-id>
└── shared/
```

`current` 使用相对链接指向当前生效版本。新版本先完整上传至独立 release 目录，通过切换符号链接发布；回滚时切回上一个 release。

## 5. 当前服务拓扑

```text
公网 :80
└── nginx.service
    ├── Host: initlife.com / www.initlife.com
    │   └── /var/www/initlife/current（只读静态文件）
    └── 默认主机 / IP 访问
        └── 127.0.0.1:8080
            └── secretbankx-echo.service
```

没有新增 Node.js、Python 应用或数据库服务；官网本身只有静态文件。

## 6. 凭证与敏感信息

- 不在源码、构建产物、服务器网站目录或 Git 历史中保存密钥、Token、Cookie、私钥或用户数据。
- SSH 私钥保留在本地安全位置，不复制进仓库。
- 服务器配置如需要秘密，只保存在受限权限的服务器配置或专用 Secrets 中。
- 前端可读取的任何值都视为公开信息，不能通过构建时环境变量“隐藏”秘密。
- 部署日志不得输出凭证或完整敏感配置。

## 7. DNS 与 HTTPS 待办

1. 网站所有者将 `initlife.com` 指向服务器公网地址。
2. 确认是否同时配置 `www.initlife.com`；若不使用，则从证书和 Nginx 配置中移除。
3. 确认阿里云安全组放行 443。
4. 外部 DNS 验证通过后申请 HTTPS 证书并配置自动续期。
5. 将 HTTP 永久跳转到 HTTPS。
6. 验证 HTTPS、静态资源、404、安全响应头和原有 API 均正常。

## 8. 本次服务器修改范围

- 安装软件包：`nginx`、`nginx-filesystem`、`alinux-logos-httpd`。
- 新增：`/etc/nginx/conf.d/initlife.conf`。
- 修改：`/etc/nginx/nginx.conf`；原文件备份为 `/etc/nginx/nginx.conf.before-initlife`。
- 新增：`/etc/systemd/system/secretbankx-echo.service.d/proxy.conf`。
- 备份：`/etc/systemd/system/secretbankx-echo.service.before-initlife`。
- 新增：`/etc/systemd/system/var-www-initlife.mount`。
- 新增并启用服务：`nginx.service`、`var-www-initlife.mount`。
- 调整现有服务：`secretbankx-echo.service` 从 `0.0.0.0:80` 改为 `127.0.0.1:8080`，服务代码未修改。
- 发布目录：`/root/workspace/initlife_website/releases/2309c7a`（当前），旧版本保留在 `releases/` 下用于回滚。
- 当前版本链接：`/root/workspace/initlife_website/current -> releases/2309c7a`。
- 新增只读挂载点：`/var/www/initlife`。
