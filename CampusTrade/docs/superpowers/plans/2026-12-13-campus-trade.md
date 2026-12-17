# CampusTrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 交付浏览器中可完整演示的旗舰校园二手系统。

**Architecture:** 独立纯函数管理数据与工作流，Vue reactive 适配持久化。市集、个人中心、运营工作台共享同一数据源。

**Tech Stack:** Vue 3, Ant Design Vue, Vue Router, Vite, Node test, Playwright。

**Spec:** `docs/superpowers/specs/2026-12-13-campus-trade-design.md`

## Global Constraints

仅本地演示、默认市集、提供移动适配和减少动态效果；不调用支付、校园认证或真实外部业务服务。

## Review Focus

- 两人对同一商品出价：接受一单并关闭其余报价（任务 1）。
- 未审核商品不能搜索到；编辑重新排队（任务 1）。
- 无权限的身份不能审核；停用账号不再有效（任务 1）。
- 搜索无结果与移动端横向溢出（任务 2）。
- 重置确认和刷新持久化（任务 3）。

### Task 1: Workflow and seed
- [x] `tests/domain.test.js` 验证发布、审核、交易、举报、账号与权限，运行 `node --test` 看 RED。
- [x] 实现 `src/domain.js` 的 `act(state, command, payload)`、`browse(state, filters)`、`can(state, permission)`，`src/seed.js` 提供 `seed()`；重跑 Node suite。

### Task 2: Storefront
- [x] 创建浏览器测试覆盖商品快览、搜索无结果和 390px 页面宽度。
- [x] `src/App.vue`、`src/Market.vue`、`src/ProductCard.vue`、`src/market.css` 交付主题首页、搜索、分类、收藏、发布和详情；`src/store.js` 适配本地保存。
- [x] 浏览器测试、截图并修正布局。

### Task 3: Account and operations
- [x] 添加浏览器测试：发布 → 管理员批准 → 学生可筛出，刷新和重置，报价 → 卖家同意 → 确认完成。
- [x] `src/Account.vue` 交付身份、个人发布、订单和消息；`src/Admin.vue` 交付指标、审核、商品、用户与角色、举报和日志。
- [x] 跑完整测试、生产构建、独立审查；记录运行步骤、截图、模拟边界。
