# Task PRD: 添加预约静态数据

**Feature ID**: FEAT-001-appointment-scheduling
**Feature Name**: 预约挂号功能
**Task ID**: TASK-008
**创建日期**: 2026-05-15
**状态**: TODO
**语言**: zh

---

## 1. 任务概述

### 1.1 任务摘要

创建预约相关的静态 JSON 数据文件，用于模拟后端 API 返回的数据。

### 1.2 任务目标

- 创建门诊排班静态数据
- 创建预约记录静态数据
- 提供示例数据供开发测试

### 1.3 关联功能需求

- 所有预约相关功能都需要数据支持

---

## 2. 详细需求

### 2.1 功能需求

#### schedule-list.json

```json
[
  {
    "id": "sch001",
    "doctorId": "doc001",
    "doctorName": "张伟医生",
    "scheduleDate": "2026-05-18",
    "startTime": "09:00",
    "endTime": "10:00",
    "maxAppointments": 10,
    "bookedCount": 5,
    "status": "available",
    "createdAt": "2026-05-01T10:00:00",
    "updatedAt": "2026-05-15T08:00:00"
  }
]
```

#### appointment-list.json

```json
[
  {
    "id": "apt001",
    "patientId": "patient001",
    "patientName": "赵明",
    "doctorId": "doc001",
    "doctorName": "张伟医生",
    "scheduleId": "sch001",
    "appointmentDate": "2026-05-18",
    "appointmentTime": "09:30",
    "status": "confirmed",
    "createdAt": "2026-05-15T09:00:00"
  }
]
```

### 2.2 技术需求

- 使用 JSON 格式
- 文件名使用 kebab-case
- 数据应符合 TypeScript 接口定义
- 包含足够的示例数据

### 2.3 约束

- doctorId 需引用现有的医生
- scheduleId 需引用现有的排班
- 数据量适中（每类 3-5 条）

---

## 3. 实现方案

### 3.1 推荐方法

在 `src/data/` 目录下创建新的 JSON 文件。

### 3.2 实现步骤

1. 创建 `src/data/schedule-list.json`
2. 创建 `src/data/appointment-list.json`
3. 填充示例数据
4. 验证数据格式

### 3.3 技术考虑

- 复用现有的 JSON 文件风格
- 参考 doctor-user-list.json 的格式

### 3.4 参考项目上下文

- `src/data/doctor-user-list.json`: 现有数据文件
- `src/data/question-list.json`: 现有数据文件

---

## 4. 验收标准

### 4.1 主要标准

- **标准 1**: JSON 文件格式正确
  - 验证方法: 检查 JSON 语法
  - 验证工具: 浏览器控制台或 JSON 验证器

- **标准 2**: 数据符合接口定义
  - 验证方法: 检查字段完整性
  - 验证工具: `npm run build`

- **标准 3**: 引用关系正确
  - 验证方法: doctorId 和 scheduleId 引用存在
  - 验证工具: 手动检查

### 4.2 边界情况

- 无

### 4.3 负面测试

- JSON 语法错误

---

## 5. 依赖关系

### 5.1 任务依赖

- **依赖**: TASK-001（需要接口定义）
- **阻塞**: 无

### 5.2 外部依赖

- 无

### 5.3 前置条件

- TASK-001 完成（接口已定义）

---

## 6. 预计工作量

### 6.1 工作量估算

- **预计工时**: 15 分钟
- **复杂度**: Low
- **风险**: Low

### 6.2 工作量因素

- 数据量较小

---

## 7. 测试策略

### 7.1 自动验证（必需）

- **构建验证**: `npm run build` - 验证数据加载正常

### 7.2 手动测试

- 检查 JSON 文件可正常读取

---

## 8. 实现备注

- 数据将在 TASK-002 的 Store 中加载

---

## 9. 风险和缓解

### 风险 1: 数据与接口不匹配

- **描述**: JSON 数据可能与接口定义不一致
- **影响**: Medium
- **缓解**: 仔细对照接口定义编写

---

## 10. 交付物

| 交付物 | 描述 |
|--------|------|
| 排班数据 | `src/data/schedule-list.json` |
| 预约数据 | `src/data/appointment-list.json` |

**必需交付物**: 验证结果

- **构建输出**: TypeScript 编译成功
