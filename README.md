# NÉO-IVY ÉDUCATION 官网

直接发布仓库根目录即可。访问者的浏览器只需要 HTML、CSS 和 JavaScript。

## 长期维护目标

每次官网更新都要自动完成 GitHub 同步和上线核验。将本次全部相关改动提交到 `Main`，推送触发 GitHub Pages 发布后，按完整提交号跟踪 [GitHub Actions](https://github.com/WeichenZong/neo-ivy-education/actions) 的构建、部署和适用测试，失败则排查、修复并复验直至全部通过。核对正式页面与远端提交，确认没有漏掉文件，附上运行链接。跨站改动分别在对应仓库同步并检查。具体步骤见[开发指引](AGENTS.md)。

## 预览与维护

校名按圆形校徽写作 NÉO-IVY ÉDUCATION，简称 NÉO-IVY。三语页面共用 `build.mjs` 中的校名和学校提供的原图。页眉使用 [横版字标](images/wordmark.png)，页脚、网站图标和机构资料使用 [圆形校徽](images/seal.png)，分享预览使用 [竖版字标](images/stacked.png)。生成网页后，运行 `node check-brand.mjs` 检查站点地图中的全部页面。

在仓库根目录运行 `python -m http.server 8000`，打开 http://localhost:8000/。三语入口分别为 `fr/`、`en/` 和 `zh/`。请从服务器根路径访问相应页面。

三语文案位于 content.json，每种语言以相同顺序保存各区块的标题、说明及问答。电话和邮箱位于 contact.json，已获机构确认。布局模板在 build.mjs，样式在 site.css。当前首页使用内嵌的函数图示，替换为获授权的教学照片时可将文件放在 images/。修改内容、联系方式或 CNAME 后，在根目录运行 `node build.mjs`，将生成的全部 HTML、sitemap.xml 和 robots.txt 一起提交。

## 校务系统安装入口

三语 `portal/` 页面通过 `portal.js` 在 Windows 显示桌面安装入口，手机沿用主屏幕安装说明。点击后转到教务域的同语言安装页。Windows 自启动由 Edge 确认，管理员和排课员可在教务账号设置启用 Windows Hello。官网不处理登录凭据。入口或脚本改动后运行 `node build.mjs` 和 `node check-consultations.mjs`，复查三语桌面与手机页面。

## AI 操控入口

学生、老师、家长、排课员和管理员可先看 [MCP 使用指南里的身份对照表](https://github.com/WeichenZong/neo-ivy-mcp#按身份看用法)。学生可以查课或申请预约，老师可以把手写公式排版到白板，家长可以查已绑定孩子的课表，排课员和管理员按授权办理课程和校务。连接后直接问助手即可。

> 请核对我现在的身份和权限。哪些事能直接查、哪些可以直接办、哪些需要我确认？各给一个我可以照着说的例子。先不要改动任何记录。

中文口述姓名时，助手可先在本人有权查看的资料里用拼音和近音匹配，再结合课程和时间核对。仍有歧义时再询问。只有取得本人授权的助手才能在对话中转达确认。登录和设备验证由本人完成。

[通用入口](https://www.neoivyedu.com/mcp/) 按语言偏好进入 `fr/mcp/`、`en/mcp/` 或 `zh/mcp/`。从顶部导航进入校务系统页后，可在页面内连接 AI 助手。修改三语接入说明和示例时，编辑 `mcp/content.json` 和 `mcp/page.mjs`。页面仅提供公开地址与提示复制。登录、授权、敏感操作确认和撤销都由校务系统处理。不要向官网添加个人凭据或真实校务数据。

运行 `node build.mjs`、`node check-consultations.mjs` 和 `node check-mcp.mjs`。在装有 Playwright 和 Edge 的开发环境中，可用 `node check-mcp.mjs --browser` 复查三语布局、手机菜单、复制与手动选中。该检查全部使用本机生成页面，不会登录学校或连接外部 AI 产品。

## 免费电话咨询

首页、联系页和导航使用官网自己的三语预约页。Google 地图的预约按钮连接 [通用入口](https://www.neoivyedu.com/booking)，保留这个地址。选时、提交、确认、私人链接和隐私说明均在 www 完成。通用地址默认按地图入口计，旧收藏夹也可能使用此入口。

- 在 `build.mjs` 统一维护导航、页脚和各页模板，`site.css` 定义共用样式，`site.js` 负责语言和手机菜单。校务系统页面只为已有账号提供登录和安装入口。
- `booking/booking.js` 仅调用独立的咨询接口，按需发送称呼和回电电话，不携带教务会话。访客管理密钥保存在当前标签页，可另存带片段的私人链接。请勿把密钥或联系资料写入日志或分析工具。
- 设置本地预览时在仓库根目录启动 HTTP 文件服务器，所有路径均以网站根目录为起点。线上接口只接受学校官网来源。本地预约写入测试用教务的隔离演示环境。
- 运行 `node build.mjs` 和 `node check-consultations.mjs`。发布后核验三语首页、地图按钮、空位加载和校务登录入口，正式站不创建测试预约。

## GitHub Pages 与域名

将文件推送到目标仓库，在 Settings → Pages 选择从包含这些文件的分支及根目录发布。自定义域名填 www.neoivyedu.com。DNS 服务商处将 www 的 CNAME 指向仓库所有者的 GitHub Pages 主机名（形如 OWNER.github.io，不带仓库路径）。若也使用裸域，按 GitHub Pages 的裸域配置说明设置记录。DNS 生效并完成证书签发后启用 HTTPS。

## Google 抓取

正式网址使用 https://www.neoivyedu.com/ 。各语言页包含静态正文、自指 canonical、双向 hreflang 和机构结构化数据。通用入口作为 x-default。上线后在 Google Search Console 验证域名所有权，提交 https://www.neoivyedu.com/sitemap.xml ，并用网址检查工具查看三种语言页面的抓取情况。
