# Task PRD: 添加预约相关路由

**Feature ID**: FEAT-001-appointment-scheduling
**Feature Name**: 预约挂号功能
**Task ID**: TASK-003
**创建日期**: 2026-05-15
**状态**: TODO
**语言**: zh

---

## 1. 任务概述

### 1.1 任务摘要

在 Vue Router 中添加预约功能相关的页面路由配置。

### 1.2 任务目标

- 添加患者端预约列表路由 `/appointments`
- 添加患者端预约医生路由 `/appointments/book/:doctorId`
- 添加医生端门诊管理路由 `/doctor/schedule`
- 添加医生端预约看板路由 `/doctor/appointments`

### 1.3 关联功能需求

- 需求 REQ-002: 预约时间选择
- 需求 REQ-004: 预约记录管理
- 需求 REQ-005: 医生预约看板

---

## 2. 详细需求

### 2.1 功能需求

#### 路由配置

```typescript
const routes: RouteRecordRaw[] = [
  // ... 现有路由

  // 患者端预约路由
  {
    path: '/appointments',
    name: 'Appointments',
    component: () => import('../views/Appointments.vue'),
    meta: { requiresAuth: false, role: 'patient' }
  },
  {
    path: '/appointments/book/:doctorId',
    name: 'BookAppointment',
    component: () => import('../views/BookAppointment.vue'),
    meta: { requiresAuth: false, role: 'patient' }
  },

  // 医生端预约路由
  {
    path: '/doctor/schedule',
    name: 'DoctorSchedule',
    component: () => import('../views/DoctorSchedule.vue'),
    meta: { requiresAuth: true, role: 'doctor' }
  },
  {
    path: '/doctor/appointments',
    name: 'DoctorAppointments',
    component: () => import('../views/DoctorAppointments.vue'),
    meta: { requiresAuth: true, role: 'doctor' }
  }
];
```

### 2.2 技术需求

- 使用懒加载（`() => import()`）
- 添加路由元信息（meta）用于权限控制
- 路由名称使用 PascalCase
- 路由路径使用 kebab-case

### 2.3 约束

- 路由路径不能与现有路由冲突
- 医生端路由需要登录验证
- 患者端路由无需登录（使用姓名+生日验证）

---

## 3. 实现方案

### 3.1 推荐方法

在现有的 `src/router/index.ts` 文件中添加新路由。

### 3.2 实现步骤

1. 读取现有的 `src/router/index.ts`
2. 在 routes 数组中添加新的路由配置
3. 确保路由顺序正确
4. 更新路由注释（如果需要）

### 3.3 技术考虑

- 使用动态导入实现懒加载
- 添加 meta 信息用于后续权限控制
- 保持与现有路由风格一致

### 3.4 参考项目上下文

- `.asdm/contexts/index.md`: 现有路由结构
- `src/router/index.ts`: 现有路由实现

---

## 4. 验收标准

### 4.1 主要标准

- **标准 1**: 新路由配置正确
  - 验证方法: 检查路由配置完整性
  - 验证工具: `npm run build`

- **标准 2**: 路由路径可访问
  - 验证方法: 手动访问 `/appointments` 等路径
  - 验证工具: 浏览器访问（页面 404 正常，等待 TASK-004）

- **标准 3**: 懒加载配置正确
  - 验证方法: 检查网络请求是否按需加载
  - 验证工具: 浏览器开发者工具

### 4.2 边界情况

- 无效的 doctorId 参数
- 未登录访问医生端路由

### 4.3 负面测试

- 访问不存在的路由

---

## 5. 依赖关系

### 5.1 任务依赖

- **依赖**: TASK-001（类型定义）
- **阻塞**: TASK-004, TASK-005, TASK-006, TASK-007

### 5.2 外部依赖

- Vue Router

### 5.3 前置条件

- Vue Router 已安装（项目已有）

---

## 6. 预计工作量

### 6.1 工作量估算

- **预计工时**: 15 分钟
- **复杂度**: Low
- **风险**: Low

### 6.2 工作量因素

- 主要是配置工作

---

## 7. 测试策略

### 7.1 自动验证（必需）

- **构建验证**: `npm run build` - 验证路由配置正确

### 7.2 手动测试

- 手动访问新路由验证配置

---

## 8. 实现备注

- 页面组件将在其他任务中实现
- 当前路由配置即可，不需要创建组件文件

---

## 9. 风险和缓解

### 风险 1: 路由冲突

- **描述**: 新路由可能与现有路由冲突
- **影响**: Low
- **缓解**: 检查现有路由，确保路径唯一

---

## 10. 交付物

| 交付物 | 描述 |
|--------|------|
| 路由配置 | 更新后的 router/index.ts |

**必需交付物**: 验证结果

- **构建输出**: TypeScript 编译成功
