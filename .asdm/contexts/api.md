# API 接口文档

## 概述

本文档定义了 QA Live Healthcare 系统的接口规范。由于当前系统使用静态 JSON 数据模拟后端 API，所有接口均为前端 Store 方法调用。

## 基础信息

| 项目 | 说明 |
|------|------|
| 数据存储 | 内存中的响应式状态 (reactive) |
| 数据来源 | `src/data/` 目录下的 JSON 文件 |
| 状态管理 | Vue 3 Composition API + reactive |
| 模拟延迟 | 500ms (用于模拟网络请求) |

## 接口调用方式

```typescript
import { store } from '@/store';

// 调用 Store 方法
const doctors = store.state.doctors;
const doctor = store.loginDoctor(username, password);
```

## 医生相关接口

### 医生登录

**方法**: `store.loginDoctor(username: string, password: string)`

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 医生用户名 |
| password | string | 是 | 医生密码 |

**返回类型**: `Doctor | null`

**返回说明**:
- 登录成功：返回医生对象
- 登录失败：返回 `null`

**示例**:

```typescript
const doctor = store.loginDoctor('dr-zhang-wei', '123456');
if (doctor) {
  console.log('登录成功:', doctor.name);
} else {
  console.log('用户名或密码错误');
}
```

**测试账号**:

| 用户名 | 密码 | 医生姓名 | 科室 |
|--------|------|----------|------|
| dr-zhang-wei | 123456 | 张伟医生 | 心内科 |
| dr-li-na | 123456 | 李娜医生 | 儿科 |
| dr-wang-qiang | 123456 | 王强医生 | 骨科 |
| dr-liu-min | 123456 | 刘敏医生 | 妇产科 |
| dr-chen-jie | 123456 | 陈杰医生 | 消化内科 |

---

### 医生登出

**方法**: `store.logoutDoctor()`

**返回类型**: `void`

**示例**:

```typescript
store.logoutDoctor();
```

---

### 获取医生（通过用户名）

**方法**: `store.getDoctorByUsername(username: string)`

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 医生用户名 |

**返回类型**: `Doctor | undefined`

**示例**:

```typescript
const doctor = store.getDoctorByUsername('dr-zhang-wei');
if (doctor) {
  console.log(doctor.name);
}
```

---

### 获取在线医生

**方法**: `store.getActiveDoctors()`

**返回类型**: `Doctor[]`

**返回说明**: 返回所有 `isActive` 为 `true` 的医生列表

**示例**:

```typescript
const activeDoctors = store.getActiveDoctors();
console.log(`当前在线医生数量: ${activeDoctors.length}`);
```

---

## 患者相关接口

### 患者身份验证

**方法**: `store.verifyPatient(name: string, birthday: string)`

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 患者姓名 |
| birthday | string | 是 | 出生日期 (YYYY-MM-DD) |

**返回类型**: `Patient`

**业务规则**:
- 首次验证：自动创建患者档案
- 再次验证：返回已存在的患者信息

**示例**:

```typescript
const patient = store.verifyPatient('赵明', '1985-03-15');
console.log(patient.id); // 如果是新用户，返回新创建的ID
```

---

### 患者登出

**方法**: `store.logoutPatient()`

**返回类型**: `void`

**示例**:

```typescript
store.logoutPatient();
```

---

## 问诊相关接口

### 添加问诊

**方法**: `store.addQuestion(question: AddQuestionParams)`

**请求参数**:

```typescript
interface AddQuestionParams {
  patientId: string;    // 患者ID
  patientName: string;  // 患者姓名
  doctorId: string;    // 医生ID
  doctorName: string;  // 医生姓名
  question: string;     // 问题内容
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| patientId | string | 是 | 患者ID |
| patientName | string | 是 | 患者姓名 |
| doctorId | string | 是 | 医生ID |
| doctorName | string | 是 | 医生姓名 |
| question | string | 是 | 问题内容 |

**返回类型**: `Question`

**示例**:

```typescript
const newQuestion = store.addQuestion({
  patientId: 'patient001',
  patientName: '赵明',
  doctorId: 'doc001',
  doctorName: '张伟医生',
  question: '最近总是感觉胸闷，这是什么原因？',
});

console.log(`问题ID: ${newQuestion.id}`);
console.log(`提交时间: ${newQuestion.submitTime}`);
```

---

### 回复问诊

**方法**: `store.answerQuestion(questionId: string, answer: string)`

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| questionId | string | 是 | 问诊记录ID |
| answer | string | 是 | 回复内容 |

**返回类型**: `void`

**副作用**:
- 更新 `question.status` 为 `'answered'`
- 设置 `question.answer` 为回复内容
- 设置 `question.answerTime` 为当前时间

**示例**:

```typescript
store.answerQuestion('q001', '根据您的描述，可能是心脏功能问题，建议做个心电图检查。');
```

---

### 标记为已解答

**方法**: `store.markQuestionAsAnswered(questionId: string)`

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| questionId | string | 是 | 问诊记录ID |

**返回类型**: `void`

**副作用**:
- 更新 `question.status` 为 `'answered'`
- 设置默认回复内容为 `'已口述解答'`

**示例**:

```typescript
store.markQuestionAsAnswered('q002');
```

---

### 获取医生的问诊列表

**方法**: `store.getQuestionsByDoctor(doctorId: string)`

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| doctorId | string | 是 | 医生ID |

**返回类型**: `Question[]`

**示例**:

```typescript
const questions = store.getQuestionsByDoctor('doc001');
const pending = questions.filter(q => q.status === 'pending');
const answered = questions.filter(q => q.status === 'answered');
```

---

### 获取患者的问诊列表

**方法**: `store.getQuestionsByPatient(patientId: string)`

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| patientId | string | 是 | 患者ID |

**返回类型**: `Question[]`

**示例**:

```typescript
const myQuestions = store.getQuestionsByPatient('patient001');
console.log(`我的问诊记录: ${myQuestions.length} 条`);
```

---

## 统计接口

### 获取统计数据

**方法**: `store.getStatistics()`

**返回类型**:

```typescript
interface Statistics {
  totalDoctors: number;     // 医生总数
  totalQuestions: number;   // 问诊总数
  activeSessions: number;   // 待响应问题数
  totalSessions: number;    // 在线诊室数
}
```

**示例**:

```typescript
const stats = store.getStatistics();
console.log(`
  医生总数: ${stats.totalDoctors}
  问诊总数: ${stats.totalQuestions}
  待响应: ${stats.activeSessions}
  在线诊室: ${stats.totalSessions}
`);
```

---

## 状态访问

### 获取状态对象

**方法**: `store.state`

**返回类型**:

```typescript
interface State {
  doctors: Doctor[];
  patients: Patient[];
  questions: Question[];
  currentDoctor: Doctor | null;
  currentPatient: Patient | null;
}
```

**示例**:

```typescript
// 直接访问状态
console.log(store.state.doctors);
console.log(store.state.questions.length);
console.log(store.state.currentDoctor);
```

---

## 数据模型参考

### Doctor

```typescript
interface Doctor {
  id: string;           // 医生ID (如: doc001)
  username: string;      // 用户名 (如: dr-zhang-wei)
  password: string;       // 密码
  name: string;          // 姓名 (如: 张伟医生)
  title: string;         // 职称 (如: 主任医师)
  department: string;     // 科室 (如: 心内科)
  avatar: string;        // 头像URL
  experience: string;    // 临床经验 (如: 15年临床经验)
  specialties: string[];  // 专长领域
  isActive: boolean;     // 是否在线
}
```

### Patient

```typescript
interface Patient {
  id: string;      // 患者ID (如: patient001)
  name: string;    // 姓名
  birthday: string; // 出生日期 (YYYY-MM-DD)
  phone: string;   // 电话（脱敏）
  gender: string;  // 性别
}
```

### Question

```typescript
interface Question {
  id: string;           // 问诊ID (如: q001)
  patientId: string;     // 患者ID
  patientName: string;  // 患者姓名
  doctorId: string;      // 医生ID
  doctorName: string;    // 医生姓名
  question: string;      // 问题内容
  submitTime: string;    // 提交时间 (ISO 8601)
  status: 'pending' | 'answered';  // 状态
  answer: string | null; // 回复内容
  answerTime: string | null;       // 回复时间
}
```

---

## 路由与页面映射

| 路由 | 页面组件 | 主要 API 调用 |
|------|----------|--------------|
| `/` | Home.vue | `store.getActiveDoctors()`, `store.getStatistics()` |
| `/consultation` | Consultation.vue | `store.verifyPatient()`, `store.addQuestion()` |
| `/consultation/:doctorUsername` | Consultation.vue | `store.getDoctorByUsername()` |
| `/doctors` | Doctors.vue | `store.state.doctors` |
| `/doctor/login` | DoctorLogin.vue | `store.loginDoctor()` |
| `/doctor/room/:username` | DoctorRoom.vue | `store.getQuestionsByDoctor()`, `store.answerQuestion()` |
| `/about` | About.vue | 无数据调用 |

---

## 未来 API 扩展方向

当系统需要对接真实后端时，可按以下方式扩展：

### RESTful API 设计

```
# 医生相关
GET    /api/doctors              # 获取医生列表
GET    /api/doctors/:id          # 获取医生详情
POST   /api/auth/doctor/login    # 医生登录
POST   /api/auth/doctor/logout   # 医生登出

# 患者相关
POST   /api/auth/patient/verify # 患者身份验证
POST   /api/auth/patient/logout  # 患者登出

# 问诊相关
GET    /api/questions            # 获取问诊列表
POST   /api/questions            # 创建问诊
GET    /api/questions/:id        # 获取问诊详情
PUT    /api/questions/:id/answer # 回复问诊
```

### 请求/响应格式

```typescript
// 请求
interface ApiRequest<T = any> {
  data?: T;
  timestamp: string;
}

// 响应
interface ApiResponse<T = any> {
  code: number;      // 状态码 (0: 成功, 其他: 错误)
  message: string;   // 消息
  data?: T;          // 数据
  timestamp: string;
}

// 示例：登录响应
interface LoginResponse {
  token: string;
  doctor: Doctor;
}
```

---

## 相关文件

| 文件 | 说明 |
|------|------|
| [index.md](./index.md) | 工作区索引 |
| [data-models.md](./data-models.md) | 数据模型定义 |
| [standard-project-structure.md](./standard-project-structure.md) | 项目结构规范 |
| [standard-coding-style.md](./standard-coding-style.md) | 编码规范 |
| [deployment.md](./deployment.md) | 部署配置 |
| [architecture.md](./architecture.md) | 系统架构 |
| `src/store/index.ts` | Store 实现 |
| `src/data/doctor-user-list.json` | 医生数据 |
| `src/data/patient-user.json` | 患者数据 |
| `src/data/question-list.json` | 问诊数据 |
