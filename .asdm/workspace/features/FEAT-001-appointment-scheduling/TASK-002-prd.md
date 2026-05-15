# Task PRD: 创建预约 Store 模块

**Feature ID**: FEAT-001-appointment-scheduling
**Feature Name**: 预约挂号功能
**Task ID**: TASK-002
**创建日期**: 2026-05-15
**状态**: TODO
**语言**: zh

---

## 1. 任务概述

### 1.1 任务摘要

在 Pinia Store 中添加预约相关的状态管理和数据操作方法，包括门诊排班管理和预约记录管理。

### 1.2 任务目标

- 在 store 中添加 schedules 状态
- 在 store 中添加 appointments 状态
- 实现排班管理方法（添加、编辑、删除）
- 实现预约管理方法（创建、取消、查询）

### 1.3 关联功能需求

- 需求 REQ-001: 门诊排班管理
- 需求 REQ-002: 预约时间选择
- 需求 REQ-003: 预约名额控制
- 需求 REQ-004: 预约记录管理
- 需求 REQ-005: 医生预约看板

---

## 2. 详细需求

### 2.1 功能需求

#### 状态定义

```typescript
// 在 State 接口中添加
schedules: Schedule[];           // 门诊排班列表
appointments: Appointment[];     // 预约记录列表
currentSchedule: Schedule | null; // 当前选中的排班
```

#### 排班管理方法

```typescript
// 添加排班
addSchedule(schedule: Omit<Schedule, 'id' | 'createdAt' | 'updatedAt'>): Schedule

// 更新排班
updateSchedule(scheduleId: string, updates: Partial<Schedule>): void

// 删除排班
deleteSchedule(scheduleId: string): void

// 获取医生的排班
getSchedulesByDoctor(doctorId: string): Schedule[]

// 获取可用排班
getAvailableSchedules(): Schedule[]
```

#### 预约管理方法

```typescript
// 创建预约
createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Appointment

// 取消预约
cancelAppointment(appointmentId: string, reason?: string): void

// 标记已完成
completeAppointment(appointmentId: string): void

// 获取患者的预约
getAppointmentsByPatient(patientId: string): Appointment[]

// 获取医生的预约
getAppointmentsByDoctor(doctorId: string): Appointment[]

// 获取排班的预约数
getAppointmentCount(scheduleId: string): number
```

### 2.2 技术需求

- 遵循现有的 Store 模式（使用 reactive）
- 方法命名遵循 camelCase 规范
- 自动更新 bookedCount（预约时+1，取消时-1）
- 自动更新 Schedule 状态（满员时设为 FULL）

### 2.3 约束

- 预约名额已满时不能创建预约
- 已取消的预约不能再次取消
- 已完成的预约不能取消

---

## 3. 实现方案

### 3.1 推荐方法

参考现有的 store 实现方式，使用 reactive 状态和对象方法。

### 3.2 实现步骤

1. 读取现有的 `src/store/index.ts`
2. 添加 Schedule 和 Appointment 类型导入
3. 在 State 接口中添加新的状态字段
4. 实现排班管理方法
5. 实现预约管理方法
6. 添加数据初始化（加载静态数据）

### 3.3 技术考虑

- 保持与现有代码风格一致
- 方法内部自动更新关联状态
- 提供清晰的错误处理

### 3.4 参考项目上下文

- `.asdm/contexts/standard-coding-style.md`: Store 规范
- `src/store/index.ts`: 现有 Store 实现

---

## 4. 验收标准

### 4.1 主要标准

- **标准 1**: 排班 CRUD 操作正常工作
  - 验证方法: 测试添加、更新、删除排班
  - 验证工具: `npm run build` + 手动测试

- **标准 2**: 预约创建自动更新排班名额
  - 验证方法: 创建预约后检查 bookedCount 和 status
  - 验证工具: 手动测试

- **标准 3**: 预约取消自动释放名额
  - 验证方法: 取消预约后检查 bookedCount 和 status
  - 验证工具: 手动测试

- **标准 4**: 名额已满时拒绝新预约
  - 验证方法: 尝试预约满员排班应失败
  - 验证工具: 手动测试

### 4.2 边界情况

- 取消不存在的预约
- 重复取消同一预约
- 预约已完成的排班

### 4.3 负面测试

- 名额已满时创建预约应抛出错误
- 无效的排班ID操作应处理

---

## 5. 依赖关系

### 5.1 任务依赖

- **依赖**: TASK-001（需要预约数据类型）
- **阻塞**: TASK-004, TASK-005, TASK-006, TASK-007

### 5.2 外部依赖

- 无

### 5.3 前置条件

- TASK-001 完成（数据类型已定义）

---

## 6. 预计工作量

### 6.1 工作量估算

- **预计工时**: 30 分钟
- **复杂度**: Medium
- **风险**: Low

### 6.2 工作量因素

- 需要理解现有 Store 模式
- 涉及多个方法实现

---

## 7. 测试策略

### 7.1 自动验证（必需）

- **构建验证**: `npm run build` - 验证 TypeScript 编译通过
- **类型检查**: `npx tsc --noEmit` - 验证类型正确

### 7.2 手动测试

- 手动测试排班 CRUD
- 手动测试预约流程
- 手动测试边界情况

---

## 8. 实现备注

- Store 方法命名应与 Feature PRD 中的"数据操作方法"保持一致
- 预约创建时需要检查排班状态
- 取消预约需要更新排班的 bookedCount

---

## 9. 风险和缓解

### 风险 1: 并发预约导致超卖

- **描述**: 多个用户同时预约同一名额
- **影响**: High
- **缓解**: 前端限制名额显示，后端需加锁（当前为静态数据，暂不处理）

---

## 10. 交付物

| 交付物 | 描述 |
|--------|------|
| Store 模块 | 新增的预约状态和方法 |
| 静态数据加载 | 初始化的预约和排班数据 |

**必需交付物**: 验证结果

- **构建输出**: TypeScript 编译成功
- **功能验证**: 手动测试通过
