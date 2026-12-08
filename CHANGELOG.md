# Changelog

本项目遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [0.1.0] - 2026-12-08

首个可用版本。

### Added

- 身体档案：Mifflin-St Jeor 计算 BMR / TDEE，按目标拆解宏量营养素
- 训练计划：全身 / 上下肢 / 推拉腿三种分化，按器械、经验、每周天数自动排程；组数、次数区间、组间休息、RPE；每肌群每周容量校验与提示
- 动作库：52 个动作，含要点、常见错误、替代动作、SVG 肌群示意图
- 器械指南：11 类器械的用途、调整、安全要点与相关动作
- 饮食：一日四餐（含加餐）自动配比、等价交换表、食堂与外食建议、素食模式
- 记录：动作级本周打卡与完成度
- 导出：Markdown、浏览器打印为 PDF
- 构建：单文件版 `lianji.html`（自检一致性）
- 自检：`check-engine.js`（5 组典型档案）、`check-ui.js`（DOM 桩渲染，可校验单文件版）
- CI：GitHub Actions 跑自检与构建

### Known limitations

- 动作图为抽象示意，非真人示范
- 视频需手动登记，默认只提供站外搜索入口
- 仅中文，仅公制
