# 永亮的数字花园

[主页](https://jylly.top/) 是一个无需构建的静态单页。结构与文案在 `index.html`，样式在 `styles.f514ce379c56.css`，星轨、筛选、移动菜单与页脚年份在 `garden.js`。三幅插图是本地 SVG，`_headers` 保留仓库原有的响应头配置。

## 本地维护

从最新的 `main` 新建工作分支，在仓库根目录用 Python 3 启动预览。

```bash
python -m http.server 8000 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8000/>。本地服务器只提供文件，不应用 `_headers`。页面使用系统字体。

1. 在桌面和手机宽度下检查星轨、筛选、展开阅读和页脚。宽度不超过 760 像素时，展开菜单并依次测试「主题索引」「工具箱」「关于我」的定位和菜单收起。
2. 检查样式表加载、GitHub 外链和控制台。运行 `git diff --check`，仅提交相关源码，通过 PR 审查。备份包、登录信息和第三方字体副本留在仓库之外。

改动样式时，以 Git 中样式文件的 SHA-256 前 12 位更新文件名，同时更新本说明、`index.html` 及兼容入口 `styles.css` 中的引用。用保留旧样式缓存的浏览器重访，再阻断外部样式表检查导航和正文。

## 线上版本与部署

2026-12-28 在 Cloudflare 控制台确认，主页与 [Pages 地址](https://yjll-homepage.pages.dev/) 共用 Pages 项目 `yjll-homepage`，生产分支为 `main`，无 Git 连接。合并 PR 不会通过 Pages 的 Git 集成触发部署。

发布需单独授权。先核对当前生产部署和两个域名，保留可回退版本。将 `index.html`、`styles.f514ce379c56.css`、`styles.css`、`garden.js`、`practice.svg`、`notes.svg`、`life.svg` 和 `_headers` 放在 ZIP 根目录，解压预览后在 Pages 原项目创建生产部署并直接上传。完成后核对部署标识及两个域名的页面和资源。

## 回退

- 要撤销源码改动，从最新 `main` 新建分支，用 `git revert <提交号>` 撤销目标提交。撤销合并提交时先确认第一父提交是主线，再使用 `git revert -m 1 <合并提交号>`。预览并提交回退 PR。
- 要恢复 Orion 改版前的页面，可从 `97b4ab9` 提取 `index.html`、`styles.css` 和 `_headers` 到空目录，用离线备份的 `manifest.json` 核对前两份文件的 SHA-256。
- 如需回退生产环境，先确认实际发布渠道和上一个可用部署，获得授权后再操作。完成后复核两个域名的页面和样式。
