# 代码风格标准文档

## 概述

本文档定义了 QA Live Healthcare 项目的代码风格规范，确保代码的一致性、可读性和可维护性。

## TypeScript 规范

### 类型定义

#### 接口命名

```typescript
// ✅ 推荐：使用 PascalCase，以 Interface 后缀或实体名称命名
interface Doctor {
  id: string;
  username: string;
  name: string;
}

interface Question {
  id: string;
  patientId: string;
  question: string;
  status: 'pending' | 'answered';
}

// ✅ 推荐：使用 type 别名定义联合类型或工具类型
type QuestionStatus = 'pending' | 'answered';
type FormState = reactive<{ username: string; password: string }>;
```

#### 类型导入

```typescript
// ✅ 推荐：从 vue-router 导入类型时使用 type 关键字
import type { RouteRecordRaw } from 'vue-router';

// ✅ 推荐：项目内部导入
import { store, Doctor, Patient, Question } from '../store';
```

### 变量命名

| 类型 | 命名规范 | 示例 |
|------|----------|------|
| 变量/常量 | camelCase | `currentPatient`, `allDoctors` |
| 布尔变量 | is/has/can 前缀 | `isActive`, `hasPermission` |
| 数组变量 | 复数形式 | `doctors`, `questions` |
| 函数 | camelCase，动词开头 | `getQuestionsByDoctor` |

```typescript
// ✅ 推荐
const doctorName = '张伟医生';
const isOnline = doctor.isActive;
const activeDoctors = doctors.filter(d => d.isActive);

// ❌ 不推荐
const doctor_name = '张伟医生';
const online = doctor.isActive;
const doctorList = doctors.filter(d => d.isActive);
```

### 函数定义

```typescript
// ✅ 推荐：使用箭头函数
const getQuestionsByDoctor = (doctorId: string): Question[] => {
  return state.questions.filter(q => q.doctorId === doctorId);
};

// ✅ 推荐：async 函数用于异步操作
const onFinish = async () => {
  loading.value = true;
  try {
    const result = await fetchData();
    // 处理结果
  } finally {
    loading.value = false;
  }
};

// ✅ 推荐：函数命名应清晰表达意图
const verifyPatient = (name: string, birthday: string): Patient => {};

// ❌ 不推荐
const fn = (id) => state.questions.filter(q => q.doctorId === id);
```

## Vue 3 规范

### Composition API (script setup)

```vue
<script setup lang="ts">
// 1. Vue 核心导入
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

// 2. 第三方库导入
import { message } from 'ant-design-vue';
import dayjs from 'dayjs';

// 3. 图标导入
import { UserOutlined, PlusOutlined } from '@ant-design/icons-vue';

// 4. 项目内部导入
import { store, Doctor } from '../store';
import AppHeader from '../components/AppHeader.vue';

// 5. Props 和 Emits 定义
interface Props {
  title: string;
  disabled?: boolean;
}
const props = withDefaults(defineProps<Props>(), {
  disabled: false,
});
const emit = defineEmits<{
  (e: 'submit', data: string): void;
  (e: 'cancel'): void;
}>();

// 6. 响应式状态
const loading = ref(false);
const formState = reactive({
  username: '',
  password: '',
});

// 7. 计算属性
const isValid = computed(() => formState.username && formState.password);
const filteredList = computed(() => {
  return list.value.filter(item => item.active);
});

// 8. 生命周期钩子
onMounted(() => {
  initData();
});

// 9. 方法
const submit = () => {
  emit('submit', formState.username);
};
</script>
```

### 模板规范

#### 指令使用

```vue
<!-- ✅ 推荐：使用 v-if 而非 v-show 处理条件渲染 -->
<div v-if="isLoggedIn">欢迎回来</div>
<div v-else>请登录</div>

<!-- ✅ 推荐：使用 v-for 时提供 key -->
<a-card
  v-for="doctor in doctors"
  :key="doctor.id"
  class="doctor-card"
>
  {{ doctor.name }}
</a-card>

<!-- ✅ 推荐：布尔属性绑定 -->
<a-button type="primary" :disabled="!isValid">提交</a-button>

<!-- ✅ 推荐：动态样式使用对象或数组语法 -->
<div :class="['base-class', { 'active': isActive }]"></div>
<div :style="{ color: themeColor, fontSize: fontSize + 'px' }"></div>
```

#### 事件处理

```vue
<!-- ✅ 推荐：方法绑定 -->
<a-button @click="handleSubmit">提交</a-button>

<!-- ✅ 推荐：传递参数 -->
<a-button @click="deleteItem(item.id)">删除</a-button>

<!-- ✅ 推荐：事件修饰符 -->
<form @submit.prevent="onSubmit">...</form>
```

### 响应式数据

```typescript
// ✅ 推荐：ref 用于基本类型
const count = ref(0);
const name = ref<string>('');

// ✅ 推荐：reactive 用于对象
const formState = reactive({
  username: '',
  password: '',
  remember: false,
});

// ✅ 推荐：计算属性
const fullName = computed(() => `${firstName.value} ${lastName.value}`);

// ❌ 不推荐：直接修改 reactive 对象的属性替代整个对象
// 正确做法
Object.assign(formState, { username: 'new', password: '123' });
```

## CSS 规范

### Scoped 样式

```vue
<style scoped>
/* ✅ 推荐：使用 scoped 隔离样式 */
.component {
  padding: 16px;
}

/* ✅ 推荐：使用有意义的类名 */
.header { }
.card-body { }
.doctor-avatar { }

/* ✅ 推荐：BEM 命名法（可选） */
.card__header { }
.card__body { }
.card--active { }
</style>
```

### 命名规范

```css
/* ✅ 推荐：kebab-case */
.doctor-card { }
.page-header { }
.main-content { }

/* ✅ 推荐：组件特有前缀 */
.doctors-page { }
.consultation-container { }

/* ✅ 推荐：状态类名 */
.is-active { }
.is-disabled { }
.has-error { }
```

### 样式组织

```css
/* 1. 布局相关 */
.header { }
.container { }
.grid { }

/* 2. 元素样式 */
.title { }
.description { }
.avatar { }

/* 3. 状态样式 */
.active { }
.disabled { }

/* 4. 响应式 */
@media (max-width: 768px) {
  .header { }
}
```

### 颜色使用

```css
/* ✅ 推荐：使用 Ant Design 主色调 */
background: #1890ff;   /* 主色 */
color: #52c41a;        /* 成功色 */
color: #faad14;        /* 警告色 */
color: #f5222d;        /* 危险色 */

/* ✅ 推荐：使用渐变色 */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* ✅ 推荐：使用透明色 */
background: rgba(255, 255, 255, 0.95);
```

### 响应式断点

| 断点 | 屏幕尺寸 | 用途 |
|------|---------|------|
| `max-width: 768px` | 平板/手机 | 移动端适配 |
| `max-width: 1024px` | 小屏电脑 | 平板横屏 |
| `max-width: 1200px` | 标准电脑 | 桌面端 |

```css
@media (max-width: 768px) {
  .hero h1 {
    font-size: 32px;
  }

  .doctors-grid {
    grid-template-columns: 1fr;
  }
}
```

## 组件规范

### 组件文件结构

```vue
<template>
  <!-- 1. 根元素 -->
  <div class="component-name">
    <!-- 2. 主要内容区域 -->
    <header>...</header>
    <main>...</main>
    <footer>...</footer>

    <!-- 3. 弹窗/模态框 -->
    <a-modal>...</a-modal>
  </div>
</template>

<script setup lang="ts">
// 脚本逻辑
</script>

<style scoped>
/* 样式 */
</style>
```

### Props 定义

```typescript
// ✅ 推荐：使用 withDefaults 提供默认值
interface Props {
  title: string;
  items?: string[];
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  disabled: false,
});

// ❌ 不推荐：使用可选属性而非默认值
// defineProps<{ title?: string }>();
```

## Router 规范

```typescript
import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import Home from '../views/Home.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  {
    path: '/consultation/:doctorUsername?',
    name: 'Consultation',
    component: () => import('../views/Consultation.vue'), // 懒加载
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
```

## Store 规范

```typescript
import { reactive } from 'vue';
import doctorData from '../data/doctor-user-list.json';

interface State {
  doctors: Doctor[];
  currentDoctor: Doctor | null;
}

// 1. 定义状态接口
interface State { }

// 2. 创建响应式状态
const state = reactive<State>({
  doctors: doctorData as Doctor[],
  currentDoctor: null,
});

// 3. 导出 store 对象
export const store = {
  state,

  // 4. 方法命名：动词 + 名词
  loginDoctor(username: string, password: string): Doctor | null {
    const doctor = state.doctors.find(
      d => d.username === username && d.password === password
    );
    if (doctor) {
      state.currentDoctor = doctor;
      return doctor;
    }
    return null;
  },

  logoutDoctor() {
    state.currentDoctor = null;
  },

  // 5. Getter 方法使用 get 前缀
  getActiveDoctors(): Doctor[] {
    return state.doctors.filter(d => d.isActive);
  },
};
```

## JSON 数据规范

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

### 命名规范

- **字段名**：使用 camelCase 或 kebab-case
- **ID 字段**：使用有意义的格式（如 `doc001`, `patient001`）
- **布尔值**：使用 `is`/`has`/`can` 前缀
- **时间字段**：ISO 8601 格式（如 `2025-11-02T09:30:00`）

## Git 提交规范

```
<type>(<scope>): <subject>

# 示例
feat(consultation): 添加问诊页面患者身份验证功能
fix(doctor): 修复医生登录页密码验证问题
style(header): 优化导航栏样式
refactor(store): 重构状态管理代码
docs(readme): 更新项目文档
```

### Type 类型

| Type | 说明 |
|------|------|
| feat | 新功能 |
| fix | Bug 修复 |
| docs | 文档更新 |
| style | 代码格式（不影响功能） |
| refactor | 重构 |
| test | 测试相关 |
| chore | 构建/工具相关 |

## 相关文件

| 文件 | 说明 |
|------|------|
| [index.md](./index.md) | 工作区索引 |
| [data-models.md](./data-models.md) | 数据模型定义 |
| [standard-project-structure.md](./standard-project-structure.md) | 项目结构规范 |
| [api.md](./api.md) | API 接口文档 |
| [deployment.md](./deployment.md) | 部署配置 |
| [architecture.md](./architecture.md) | 系统架构 |
