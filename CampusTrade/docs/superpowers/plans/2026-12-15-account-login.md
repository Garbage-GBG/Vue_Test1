# Account Login Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 六个原有账号都必须凭密码登录。

**Architecture:** 沿用 PBKDF2 校验。原存储键原地迁移，升级旧会话而不重置数据。

**Tech Stack:** Vue, Ant Design Vue, Node tests, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-15-account-login-design.md`

## Review Focus

- 原存储中管理员已登录：升级后是游客，业务数据不变。
- 密码错误、禁用账号和学生访问工作台均不得获得运营权限。

- [x] `tests/domain.test.js` 验证游客初始状态、六个账号登录和 v1 迁移，记录失败后修改 `seed.js`、`domain.js`、`store.js`。
- [x] `tests/browser.spec.js` 验证登录、工作台与两方交易；移除 `Identity.vue`、`Admin.vue` 的快捷入口，统一表单标签，更新 `Account.vue` 与截图脚本。
- [x] 更新 README，运行单元测试、浏览器测试、构建与截图验证。

验证记录：规则测试 12/12，Edge 端到端测试 6/6；生产构建和 6 张截图重录成功。沿用指定项目路径和已有未提交工作树，未创建或合并分支。

## 独立复审跟进

- [x] 验证账号变化后发布表单不再保留；浏览器回归测试先红后绿。
- [x] 验证首次加载将旧会话迁移写回，保留原数据；浏览器回归测试先红后绿。
- [x] 重跑领域测试（12/12）、浏览器测试（8/8）和构建；更新 6 张截图。
