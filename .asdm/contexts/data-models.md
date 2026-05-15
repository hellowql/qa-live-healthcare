# 数据模型文档

## 概述

本文档定义了 QA Live Healthcare 系统的核心数据模型，包括医生、患者和问诊三个主要实体及其关系。

## 实体关系图

```mermaid
erDiagram
    DOCTOR ||--o{ QUESTION : "接收"
    PATIENT ||--o{ QUESTION : "发起"
    
    DOCTOR {
        string id PK
        string username UK
        string password
        string name
        string title
        string department
        string avatar
        string experience
        string[] specialties
        boolean isActive
    }
    
    PATIENT {
        string id PK
        string name
        string birthday
        string phone
        string gender
    }
    
    QUESTION {
        string id PK
        string patientId FK
        string patientName
        string doctorId FK
        string doctorName
        string question
        string submitTime
        enum status
        string answer
        string answerTime
    }
```

## 医生模型 (Doctor)

### TypeScript 接口定义

```typescript
export interface Doctor {
  id: string;
  username: string;
  password: string;
  name: string;
  title: string;
  department: string;
  avatar: string;
  experience: string;
  specialties: string[];
  isActive: boolean;
}
```

### 字段说明

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | string | 是 | 医生唯一标识符，格式：`doc` + 序号 |
| username | string | 是 | 登录用户名，用于医生端登录 |
| password | string | 是 | 登录密码 |
| name | string | 是 | 医生姓名 |
| title | string | 是 | 职称（如：主任医师、副主任医师、主治医师） |
| department | string | 是 | 所属科室（如：心内科、儿科、骨科） |
| avatar | string | 是 | 头像图片 URL |
| experience | string | 是 | 临床经验年限描述 |
| specialties | string[] | 是 | 专长领域数组 |
| isActive | boolean | 是 | 是否在线/可接诊 |

### 示例数据

```json
{
  "id": "doc001",
  "username": "dr-zhang-wei",
  "password": "123456",
  "name": "张伟医生",
  "title": "主任医师",
  "department": "心内科",
  "avatar": "https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg",
  "experience": "15年临床经验",
  "specialties": ["高血压", "冠心病", "心律失常"],
  "isActive": true
}
```

### 业务规则

- `username` 在系统中唯一
- `isActive` 为 `true` 时表示医生当前在线，可以接收新的问诊
- `specialties` 数组至少包含一个专长领域

---

## 患者模型 (Patient)

### TypeScript 接口定义

```typescript
export interface Patient {
  id: string;
  name: string;
  birthday: string;
  phone: string;
  gender: string;
}
```

### 字段说明

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | string | 是 | 患者唯一标识符，格式：`patient` + 序号或时间戳 |
| name | string | 是 | 患者姓名 |
| birthday | string | 是 | 出生日期，格式：`YYYY-MM-DD` |
| phone | string | 否 | 联系电话（已脱敏） |
| gender | string | 是 | 性别（男/女） |

### 示例数据

```json
{
  "id": "patient001",
  "name": "赵明",
  "birthday": "1985-03-15",
  "phone": "138****1234",
  "gender": "男"
}
```

### 业务规则

- 患者无需登录，通过姓名 + 出生日期进行身份验证
- 首次问诊时自动创建患者档案
- `phone` 字段存储时进行脱敏处理

---

## 问诊模型 (Question)

### TypeScript 接口定义

```typescript
export interface Question {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  question: string;
  submitTime: string;
  status: 'pending' | 'answered';
  answer: string | null;
  answerTime: string | null;
}
```

### 字段说明

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | string | 是 | 问诊记录唯一标识符，格式：`q` + 时间戳 |
| patientId | string | 是 | 关联的患者 ID |
| patientName | string | 是 | 患者姓名（冗余存储） |
| doctorId | string | 是 | 关联的医生 ID |
| doctorName | string | 是 | 医生姓名（冗余存储） |
| question | string | 是 | 患者提交的问题内容 |
| submitTime | string | 是 | 问题提交时间，ISO 8601 格式 |
| status | enum | 是 | 问诊状态：`pending`（待回复）或 `answered`（已回复） |
| answer | string | 否 | 医生回复内容 |
| answerTime | string | 否 | 医生回复时间，ISO 8601 格式 |

### 示例数据

```json
{
  "id": "q001",
  "patientId": "patient001",
  "patientName": "赵明",
  "doctorId": "doc001",
  "doctorName": "张伟医生",
  "question": "最近总是感觉胸闷气短,特别是爬楼梯的时候,这是什么原因?",
  "submitTime": "2025-11-02T09:30:00",
  "status": "answered",
  "answer": "根据您的描述,可能是心脏功能问题。建议您做个心电图和心脏彩超检查。",
  "answerTime": "2025-11-02T09:45:00"
}
```

### 问诊状态流转

```mermaid
stateDiagram-v2
    [*] --> 待回复: 提交问题
    待回复 --> 已回复: 医生回复
    已回复 --> [*]
```

### 业务规则

- 一条问诊记录只关联一个患者和一个医生
- `status` 为 `pending` 时，`answer` 和 `answerTime` 必须为 `null`
- `status` 为 `answered` 时，`answer` 和 `answerTime` 必须有值
- 按 `submitTime` 降序排列显示

---

## 数据操作方法

### Store 方法汇总

```typescript
// 医生相关
loginDoctor(username: string, password: string): Doctor | null
logoutDoctor(): void
getDoctorByUsername(username: string): Doctor | undefined
getActiveDoctors(): Doctor[]

// 患者相关
verifyPatient(name: string, birthday: string): Patient
logoutPatient(): void

// 问诊相关
addQuestion(question: Omit<Question, ...>): Question
answerQuestion(questionId: string, answer: string): void
getQuestionsByDoctor(doctorId: string): Question[]
getQuestionsByPatient(patientId: string): Question[]
markQuestionAsAnswered(questionId: string): void

// 统计
getStatistics(): {
  totalDoctors: number;
  totalQuestions: number;
  activeSessions: number;
  totalSessions: number;
}
```

### 数据加载流程

```mermaid
sequenceDiagram
    participant App
    participant Store
    participant JSON Files
    
    App->>Store: 初始化
    Store->>JSON Files: 加载医生数据
    Store->>JSON Files: 加载患者数据
    Store->>JSON Files: 加载问诊数据
    JSON Files-->>Store: 返回数据
    Store-->>App: 响应式状态就绪
```

---

## 科室与专长映射

| 科室 | 医生 | 专长领域 |
|------|------|----------|
| 心内科 | 张伟医生 | 高血压、冠心病、心律失常 |
| 儿科 | 李娜医生 | 儿童感冒、儿童发育、疫苗接种 |
| 骨科 | 王强医生 | 骨折、关节炎、运动损伤 |
| 妇产科 | 刘敏医生 | 孕期保健、妇科炎症、产后恢复 |
| 消化内科 | 陈杰医生 | 胃炎、肠道疾病、肝病 |

---

## 相关文件

| 文件 | 说明 |
|------|------|
| [index.md](./index.md) | 工作区索引 |
| [standard-project-structure.md](./standard-project-structure.md) | 项目结构规范 |
| [standard-coding-style.md](./standard-coding-style.md) | 编码规范 |
| [api.md](./api.md) | API 接口文档 |
| [deployment.md](./deployment.md) | 部署配置 |
| [architecture.md](./architecture.md) | 系统架构 |
| `src/store/index.ts` | 数据模型实现 |
| `src/data/doctor-user-list.json` | 医生数据 |
| `src/data/patient-user.json` | 患者数据 |
| `src/data/question-list.json` | 问诊数据 |
