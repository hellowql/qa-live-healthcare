# 标准项目结构文档

## 概述

本文档定义了 QA Live Healthcare 项目的标准目录结构和文件组织规范，确保代码库的一致性和可维护性。

## 目录结构总览

```
qa-live-healthcare/
├── public/                     # 公共静态资源（直接复制到构建输出）
│   └── vite.svg               # SVG 图标文件
├── src/                        # 源代码目录
│   ├── assets/                 # 需处理的静态资源
│   │   └── vue.svg           # Vue Logo
│   ├── components/            # 公共组件
│   │   ├── AppHeader.vue     # 头部导航组件
│   │   ├── AppFooter.vue     # 底部组件
│   │   └── HelloWorld.vue    # 示例组件
│   ├── views/                 # 页面视图
│   │   ├── Home.vue          # 首页
│   │   ├── Consultation.vue  # 问诊页面
│   │   ├── Doctors.vue       # 医生列表页
│   │   ├── DoctorLogin.vue   # 医生登录页
│   │   ├── DoctorRoom.vue    # 医生工作台
│   │   └── About.vue         # 关于页面
│   ├── router/               # 路由配置
│   │   └── index.ts
│   ├── store/                # 状态管理
│   │   └── index.ts
│   ├── data/                 # 静态 JSON 数据
│   │   ├── doctor-user-list.json
│   │   ├── patient-user.json
│   │   └── question-list.json
│   ├── App.vue               # 根组件
│   ├── main.ts              # 入口文件
│   ├── style.css            # 全局样式
│   └── vite-env.d.ts        # Vite 类型声明
├── .asdm/                    # ASDM 上下文目录
│   ├── contexts/            # 上下文文件
│   │   ├── index.md
│   │   ├── data-models.md
│   │   └── ...
│   └── toolsets/            # 工具集
│       └── context-builder/
├── .bolt/                   # Bolt 配置目录
├── .codebuddy/              # CodeBuddy 配置
│   └── commands/           # 快捷命令
├── index.html              # HTML 入口
├── package.json            # 项目配置
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 根配置
├── tsconfig.app.json       # Vue 应用 TypeScript 配置
└── tsconfig.node.json      # Node 环境 TypeScript 配置
```

## 目录规范

### `src/` - 源代码目录

项目的主要源代码必须放在 `src/` 目录下。所有业务逻辑、组件、视图、路由等都在此处管理。

### `src/components/` - 公共组件目录

**用途**: 存放可复用的 Vue 组件。

**命名规范**:
- 组件文件使用 PascalCase 命名法
- 示例: `AppHeader.vue`, `UserCard.vue`
- 组件内部样式建议使用 `scoped`

**规范**:
```
components/
├── AppHeader.vue      # 应用头部（导航栏）
├── AppFooter.vue      # 应用底部
└── [Feature]Card.vue  # 功能卡片组件
```

### `src/views/` - 页面视图目录

**用途**: 存放页面级组件，与路由一一对应。

**命名规范**:
- 页面组件使用 PascalCase
- 文件名应与路由名称保持一致
- 每个页面组件应职责单一

**页面清单**:

| 页面 | 文件 | 路由 | 说明 |
|------|------|------|------|
| 首页 | Home.vue | `/` | 展示平台介绍和在线医生 |
| 问诊 | Consultation.vue | `/consultation` | 患者发起问诊 |
| 医生列表 | Doctors.vue | `/doctors` | 展示所有医生 |
| 医生登录 | DoctorLogin.vue | `/doctor/login` | 医生端登录 |
| 医生工作台 | DoctorRoom.vue | `/doctor/room/:username` | 医生回复问题 |
| 关于 | About.vue | `/about` | 平台介绍 |

### `src/router/` - 路由配置目录

**文件**: `index.ts`

**职责**:
- 集中管理所有路由配置
- 使用 Vue Router 4 的类型化路由定义

**路由定义示例**:

```typescript
import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  // ... 其他路由
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
```

### `src/store/` - 状态管理目录

**文件**: `index.ts`

**职责**:
- 管理应用全局状态
- 封装数据操作方法
- 提供响应式数据访问接口

**状态管理示例**:

```typescript
import { reactive } from 'vue';

interface State {
  doctors: Doctor[];
  patients: Patient[];
  questions: Question[];
  currentDoctor: Doctor | null;
  currentPatient: Patient | null;
}

const state = reactive<State>({
  doctors: [],
  patients: [],
  questions: [],
  currentDoctor: null,
  currentPatient: null,
});

export const store = {
  state,
  // 方法...
};
```

### `src/data/` - 静态数据目录

**用途**: 存放 JSON 格式的静态数据文件。

**文件规范**:
- 使用 `.json` 扩展名
- 文件名使用 kebab-case
- 数据应符合 TypeScript 接口定义

**数据文件清单**:

| 文件 | 内容 | 用途 |
|------|------|------|
| `doctor-user-list.json` | 医生用户列表 | 预置医生数据 |
| `patient-user.json` | 患者用户列表 | 预置患者数据 |
| `question-list.json` | 问诊记录列表 | 预置问诊数据 |

### `src/assets/` - 资源目录

**用途**: 存放需要 Vite 处理的静态资源，如图片、字体等。

**规范**:
- 图片建议使用 WebP 格式以优化加载
- 大文件资源应考虑 CDN 托管

### `public/` - 公共资源目录

**用途**: 存放直接复制到构建输出的静态文件。

**规范**:
- 文件会原封不动地复制到 `dist/` 目录
- 适用于 favicon、robots.txt 等静态文件
- 不经过 Vite 处理

### `.asdm/` - ASDM 上下文目录

**用途**: 存储 ASDM 工具集和生成的上下文文件。

**结构**:
```
.asdm/
├── contexts/           # 上下文文档
│   ├── index.md
│   ├── data-models.md
│   ├── standard-project-structure.md
│   ├── standard-coding-style.md
│   ├── deployment.md
│   ├── api.md
│   └── architecture.md
└── toolsets/          # 工具集
    └── context-builder/
```

## 配置文件规范

### `package.json` - 项目依赖配置

```json
{
  "name": "vite-vue-typescript-starter",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "ant-design-vue": "^4.2.6",
    "dayjs": "^1.11.19",
    "vue": "^3.5.10",
    "vue-router": "^4.6.3"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.1.4",
    "typescript": "^5.5.3",
    "vite": "^5.4.8",
    "vue-tsc": "^2.1.6"
  }
}
```

### `vite.config.ts` - Vite 构建配置

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
})
```

### TypeScript 配置

| 文件 | 用途 |
|------|------|
| `tsconfig.json` | TypeScript 根配置，引用子配置 |
| `tsconfig.app.json` | Vue 应用编译配置 |
| `tsconfig.node.json` | Node 环境编译配置 |

## 文件命名规范

### Vue 组件

| 类型 | 命名法 | 示例 |
|------|--------|------|
| 页面组件 | PascalCase | `Home.vue`, `DoctorRoom.vue` |
| 公共组件 | PascalCase | `AppHeader.vue`, `UserCard.vue` |
| 业务组件 | PascalCase | `DoctorList.vue` |

### 其他文件

| 类型 | 命名法 | 示例 |
|------|--------|------|
| 路由文件 | kebab-case | `index.ts` |
| 样式文件 | kebab-case | `style.css` |
| 配置文件 | kebab-case | `vite.config.ts` |
| 数据文件 | kebab-case | `doctor-user-list.json` |

## Vue SFC (单文件组件) 结构规范

```vue
<template>
  <!-- HTML 模板 -->
  <div class="component">
    <!-- 内容 -->
  </div>
</template>

<script setup lang="ts">
// TypeScript 逻辑
import { ref, computed } from 'vue';

const count = ref(0);
const doubled = computed(() => count.value * 2);

const increment = () => {
  count.value++;
};
</script>

<style scoped>
/* 组件样式（scoped 隔离） */
.component {
  padding: 16px;
}
</style>
```

## 模块导入顺序规范

```typescript
// 1. Vue 核心库
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';

// 2. 第三方组件库
import { message } from 'ant-design-vue';
import dayjs from 'dayjs';

// 3. 第三方图标
import { UserOutlined, PlusOutlined } from '@ant-design/icons-vue';

// 4. 项目内部导入
import { store, Doctor, Patient } from '../store';
import AppHeader from '../components/AppHeader.vue';

// 5. 类型导入
import type { RouteRecordRaw } from 'vue-router';
```

## 相关文件

| 文件 | 说明 |
|------|------|
| [index.md](./index.md) | 工作区索引 |
| [data-models.md](./data-models.md) | 数据模型定义 |
| [standard-coding-style.md](./standard-coding-style.md) | 编码规范 |
| [api.md](./api.md) | API 接口文档 |
| [deployment.md](./deployment.md) | 部署配置 |
| [architecture.md](./architecture.md) | 系统架构 |
