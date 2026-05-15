# Task PRD: 设计预约数据模型

**Feature ID**: FEAT-001-appointment-scheduling
**Feature Name**: 预约挂号功能
**Task ID**: TASK-001
**创建日期**: 2026-05-15
**状态**: TODO
**语言**: zh

---

## 1. 任务概述

### 1.1 任务摘要

设计并定义预约挂号功能的 TypeScript 数据模型接口，包括门诊排班(Schedule)和预约记录(Appointment)两个核心实体。

### 1.2 任务目标

- 定义 Schedule 接口（门诊排班）
- 定义 Appointment 接口（预约记录）
- 定义相关枚举类型（ScheduleStatus, AppointmentStatus）

### 1.3 关联功能需求

- 需求 REQ-001: 门诊排班管理
- 需求 REQ-003: 预约名额控制
- Feature PRD Section 8: 实现备注中的数据模型定义

---

## 2. 详细需求

### 2.1 功能需求

#### Schedule 接口（门诊排班）

```typescript
interface Schedule {
  id: string;                    // 排班唯一标识
  doctorId: string;              // 医生ID
  doctorName: string;            // 医生姓名
  scheduleDate: string;         // 排班日期 YYYY-MM-DD
  startTime: string;            // 开始时间 HH:mm
  endTime: string;              // 结束时间 HH:mm
  maxAppointments: number;      // 最大预约名额
  bookedCount: number;          // 已预约人数
  status: ScheduleStatus;       // 排班状态
  createdAt: string;            // 创建时间
  updatedAt: string;             // 更新时间
}

enum ScheduleStatus {
  AVAILABLE = 'available',      // 可预约
  FULL = 'full',                // 已满员
  CLOSED = 'closed'            // 已关闭
}
```

#### Appointment 接口（预约记录）

```typescript
interface Appointment {
  id: string;                    // 预约唯一标识
  patientId: string;             // 患者ID
  patientName: string;          // 患者姓名
  doctorId: string;             // 医生ID
  doctorName: string;           // 医生姓名
  scheduleId: string;           // 关联排班ID
  appointmentDate: string;      // 预约日期
  appointmentTime: string;      // 预约时间
  status: AppointmentStatus;    // 预约状态
  createdAt: string;            // 创建时间
  cancelledAt?: string;         // 取消时间
  cancelReason?: string;        // 取消原因
}

enum AppointmentStatus {
  PENDING = 'pending',          // 待确认
  CONFIRMED = 'confirmed',      // 已确认
  CANCELLED = 'cancelled',     // 已取消
  COMPLETED = 'completed'       // 已完成
}
```

### 2.2 技术需求

- 使用 TypeScript 接口定义
- 遵循项目现有的编码规范
- 使用 `enum` 定义枚举类型
- 时间字段使用 ISO 8601 格式

### 2.3 约束

- ID 格式：Schedule 使用 `sch` 前缀，Appointment 使用 `apt` 前缀
- 状态字段必须有明确的枚举值
- 时间格式：日期 YYYY-MM-DD，时间 HH:mm

---

## 3. 实现方案

### 3.1 推荐方法

在 `src/store/index.ts` 文件中添加预约相关的数据模型定义，与现有的 Doctor、Patient、Question 接口保持一致。

### 3.2 实现步骤

1. 读取现有的 `src/store/index.ts` 文件
2. 添加 Schedule 接口定义
3. 添加 Appointment 接口定义
4. 添加相关枚举类型
5. 导出新增的类型定义

### 3.3 技术考虑

- 保持与现有数据模型风格一致
- 使用 `export` 导出接口供其他模块使用
- 考虑未来可能的扩展字段

### 3.4 参考项目上下文

- `.asdm/contexts/data-models.md`: 现有数据模型定义
- `.asdm/contexts/standard-coding-style.md`: 编码规范

---

## 4. 验收标准

### 4.1 主要标准

- **标准 1**: Schedule 接口包含所有必需字段
  - 验证方法: 检查接口定义是否完整
  - 验证工具: TypeScript 编译检查

- **标准 2**: Appointment 接口包含所有必需字段
  - 验证方法: 检查接口定义是否完整
  - 验证工具: TypeScript 编译检查

- **标准 3**: 枚举类型定义正确
  - 验证方法: 检查枚举值是否与需求一致
  - 验证工具: TypeScript 编译检查

### 4.2 边界情况

- 预约取消时可选项字段的处理

### 4.3 负面测试

- 接口字段缺失时的编译错误检测

---

## 5. 依赖关系

### 5.1 任务依赖

- **依赖**: 无
- **阻塞**: TASK-002, TASK-003, TASK-008

### 5.2 外部依赖

- 无

### 5.3 前置条件

- 无

---

## 6. 预计工作量

### 6.1 工作量估算

- **预计工时**: 30 分钟
- **复杂度**: Low
- **风险**: Low

### 6.2 工作量因素

- 主要是定义类型，工作量较小

---

## 7. 测试策略

### 7.1 自动验证（必需）

- **构建验证**: `npm run build` - 验证 TypeScript 编译通过
- **类型检查**: `npx tsc --noEmit` - 验证类型定义正确

### 7.2 单元测试

- 不需要（类型定义无逻辑）

### 7.3 手动测试

- 无

---

## 8. 实现备注

- 建议将类型定义放在 `src/store/index.ts` 的顶部
- 使用统一的命名规范

---

## 9. 风险和缓解

### 风险 1: 类型与后端不一致

- **描述**: 前端定义的类型可能与后端 API 返回的数据结构不一致
- **影响**: Medium
- **缓解**: 参考 Feature PRD 中的数据模型定义

---

## 10. 交付物

| 交付物 | 描述 |
|--------|------|
| 类型定义 | 在 store/index.ts 中添加的接口和枚举 |
| 导出语句 | 确保新类型可被其他模块导入使用 |

**必需交付物**: 验证结果

- **构建输出**: TypeScript 编译成功（exit code 0）
- **类型检查**: `tsc --noEmit` 无错误
