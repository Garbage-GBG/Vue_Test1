# CampusTrade · 校园循环市集

> 闲置不落灰，好物再出发。

基于 **Vue 3、Vue Router、Ant Design Vue 与 Vite** 的校园二手市集本地演示。学生端和运营工作台共用商品、审核、交易和通知数据，但不连接真实交易、认证或支付服务。

## 本地启动

推荐使用 Node.js 24、npm 和 Microsoft Edge。PowerShell：

```powershell
cd C:\WorkingDirectory\test55\CampusTrade
npm ci
npm run dev
```

打开终端显示的地址（通常是 `http://localhost:5173/`）。初次打开可作为游客浏览市集；发布、收藏与议价需要登录。升级后旧登录状态会失效，但原有商品、交易和账号数据会保留。升级前已打开的旧页面请先关闭，再打开新版。图片随项目提供，运行时无需访问图片站点。

## 内置账号

| 身份 | 账号 | 初始密码 |
| --- | --- | --- |
| 林同学 | `lin` | `Lin!Cedar27` |
| 秋秋 | `qiu` | `Qiu!Lens48` |
| 小墨 | `mo` | `Mo!Maple63` |
| 何同学 | `he` | `He!Orbit52` |
| 阿南 | `an` | `An!Trail76` |
| 市集管理员 | `admin` | `Admin!Fern94` |

上述密码仅供本地测试。请勿重复使用个人密码；此项目没有服务端认证。

## 三条演示路线

| 体验 | 操作路径 |
| --- | --- |
| **一件闲置如何上架** | 登录学生账号 → `发布闲置` → 填写名称、价格和描述，可上传照片或保存草稿 → `提交审核` → `运营工作台` → 用管理员账号登录 → `商品审核` → `批准上架` → 返回市集搜索。退回时填写理由，卖家可从个人中心编辑并重提。 |
| **一笔校园面交如何完成** | 登录林同学账号并打开「复古胶片相机」→ `发起议价` → 选地点并报价 → 个人中心用秋秋账号登录 → `我的交易` → `同意报价` → 重新登录林同学账号，点 `确认面交`。 |
| **运营如何处理反馈** | `运营工作台` → `举报处理`，可查看预置举报，关闭举报或下架商品；也可查看商品状态、管理成员与角色、查看操作日志。 |

管理员可在工作台用 **数据还原** 恢复样例并退出登录；此操作需二次确认，会清除本浏览器同地址的新增数据。跨标签页共享同一登录账号；可用「切换账号」重新输入另一账号的凭证。

## 截图

[桌面市集](docs/screenshots/market-desktop.png) · [手机市集](docs/screenshots/market-mobile.png) · [登录界面](docs/screenshots/login.png) · [运营总览](docs/screenshots/operations.png) · [桌面审核](docs/screenshots/moderation.png) · [手机审核](docs/screenshots/moderation-mobile.png)

## 验证与构建

```powershell
npm test           # 业务规则单元测试
npm run test:e2e   # Edge 浏览器端到端测试
npm run build     # 生成 dist/
npm run preview   # 本地预览构建结果
```

截图重录可选用 `python -m pip install playwright`，然后在本地预览运行时执行 `python scripts/capture.py http://localhost:4173/`。样例商品照片来自 Unsplash，仅用作演示。应用没有真实后端、跨设备同步、校园身份核验或生产环境权限隔离。
