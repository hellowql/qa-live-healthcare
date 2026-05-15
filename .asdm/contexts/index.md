# QA Live Healthcare - 工作区索引

## 项目概述

**项目名称**: QA Live Healthcare (线上问诊系统)

**项目类型**: 医疗健康在线咨询平台

**核心功能**: 患者与医生之间的在线问诊系统，支持患者发起问诊、医生回复、管理咨询记录等功能。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 + TypeScript |
| 构建工具 | Vite |
| UI 组件库 | Ant Design Vue |
| 路由管理 | Vue Router |
| 状态管理 | Pinia (Vue Store) |
| 开发语言 | TypeScript |

## 项目结构

```
qa-live-healthcare/
├── src/
│   ├── components/          # 公共组件
│   │   ├── AppHeader.vue    # 应用头部导航
│   │   ├── AppFooter.vue    # 应用底部
│   │   └── HelloWorld.vue   # 示例组件
│   ├── views/               # 页面视图
│   │   ├── Home.vue         # 首页
│   │   ├── Consultation.vue # 问诊页面
│   │   ├── Doctors.vue      # 医生列表
│   │   ├── DoctorLogin.vue  # 医生登录
│   │   ├── DoctorRoom.vue   # 医生工作台
│   │   └── About.vue        # 关于页面
│   ├── router/              # 路由配置
│   │   └── index.ts
│   ├── store/               # 状态管理
│   │   └── index.ts
│   ├── data/                # 静态数据
│   │   ├── doctor-user-list.json
│   │   ├── patient-user.json
│   │   └── question-list.json
│   ├── assets/              # 静态资源
│   ├── App.vue              # 根组件
│   └── main.ts              # 入口文件
├── public/                  # 公共资源
├── .asdm/                   # ASDM 上下文目录
│   ├── contexts/            # 上下文文件
│   └── toolsets/            # 工具集
└── package.json
```

## 路由结构

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | Home | 首页，展示平台介绍 |
| `/consultation` | Consultation | 问诊页面 |
| `/consultation/:doctorUsername` | Consultation | 指定医生的问诊页面 |
| `/doctors` | Doctors | 医生列表 |
| `/about` | About | 关于页面 |
| `/doctor/login` | DoctorLogin | 医生登录页 |
| `/doctor/room/:username` | DoctorRoom | 医生工作台 |

## 核心数据模型

### 医生 (Doctor)
- 用户名、密码、姓名
- 职称、科室、头像
- 临床经验年限
- 专长领域列表
- 在线状态

### 患者 (Patient)
- 姓名、出生日期
- 电话、性别

### 问诊 (Question)
- 患者信息、医生信息
- 问题内容、提交时间
- 回复状态（待回复/已回复）
- 回复内容、回复时间

## 用户流程

```mermaid
graph TD
    A[患者访问首页] --> B[浏览医生列表]
    B --> C[选择医生发起问诊]
    C --> D{医生是否在线}
    D -->|在线| E[实时咨询]
    D -->|离线| F[提交问题等待回复]
    E --> G[问诊完成]
    F --> H[医生登录后台]
    H --> I[回复患者问题]
    I --> G
```

### 患者端流程
1. 首页浏览医生信息
2. 进入医生详情页发起问诊
3. 提交问题，等待医生回复
4. 查看回复内容

### 医生端流程
1. 医生登录 (`/doctor/login`)
2. 进入医生工作台 (`/doctor/room/:username`)
3. 查看待回复问题列表
4. 回复患者咨询

## 上下文文件导航

生成上下文文件后，可通过以下链接访问：

| 文件 | 描述 |
|------|------|
| [standard-project-structure.md](./standard-project-structure.md) | 项目结构规范 |
| [standard-coding-style.md](./standard-coding-style.md) | 编码规范 |
| [data-models.md](./data-models.md) | 数据模型定义 |
| [api.md](./api.md) | API 接口文档 |
| [deployment.md](./deployment.md) | 部署配置 |
| [architecture.md](./architecture.md) | 系统架构 |

## 开发命令

```bash
# 安装依赖
npm install

# 开发模式启动
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

## 联系方式

如需了解更多关于此项目的信息，请查看：
- 源代码文件: `src/` 目录
- 数据模型: `src/store/index.ts`
- 路由配置: `src/router/index.ts`
