# 系统架构设计文档

> 本文档描述 QA Live Healthcare 线上问诊系统的技术架构设计

## 1. 整体架构概述

```mermaid
graph TB
    subgraph 客户端层
        Browser[浏览器]
    end
    
    subgraph 前端框架层
        Vue3[Vue 3 Framework]
        Router[Vue Router]
        Store[Pinia Store]
        AntDV[Ant Design Vue]
    end
    
    subgraph 构建工具层
        Vite[Vite Bundler]
        TypeScript[TypeScript Compiler]
    end
    
    subgraph 数据层
        JSON[(JSON Data Files)]
        LocalStorage[LocalStorage]
    end
    
    Browser --> Vue3
    Vue3 --> Router
    Vue3 --> Store
    Vue3 --> AntDV
    Router --> Store
    Store --> JSON
    Store --> LocalStorage
    Vite --> Vue3
    Vite --> TypeScript
```

## 2. 技术栈架构

### 2.1 核心技术栈

| 层级 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 框架 | Vue 3 | 3.x | 前端框架 |
| 语言 | TypeScript | 5.x | 类型安全 |
| 构建 | Vite | 5.x | 快速构建 |
| UI 组件库 | Ant Design Vue | 4.x | 企业级组件 |
| 路由 | Vue Router | 4.x | SPA 路由 |
| 状态管理 | Pinia | 2.x | 响应式状态 |
| 包管理 | npm | 10.x | 依赖管理 |

### 2.2 技术选型理由

| 特性 | 选型 | 理由 |
|------|------|------|
| 响应式 | Vue 3 Composition API | 更灵活的逻辑复用，更好的 TypeScript 支持 |
| 类型安全 | TypeScript | 编译时类型检查，减少运行时错误 |
| 构建速度 | Vite | 基于 ESM，开发体验极佳 |
| UI 组件 | Ant Design Vue | 符合企业级审美，减少定制成本 |
| 状态管理 | Pinia | Vue 3 官方推荐，比 Vuex 更轻量 |

## 3. 应用架构模式

### 3.1 MVVM 架构

```mermaid
graph LR
    subgraph View 视图层
        Components[Vue Components]
        Templates[HTML Templates]
    end
    
    subgraph ViewModel 视图模型
        Composables[Composables / Hooks]
        Methods[Methods]
    end
    
    subgraph Model 模型层
        Store[Pinia Store]
        JSON[JSON Data]
        Interfaces[TypeScript Interfaces]
    end
    
    Components --> Composables
    Composables --> Store
    Store --> JSON
    Store --> Interfaces
```

### 3.2 组件层次结构

```mermaid
graph TB
    App[App.vue 根组件]
    Header[AppHeader 头部]
    Footer[AppFooter 底部]
    RouterView[RouterView 路由视图]
    
    Home[Home 首页]
    Doctors[Doctors 医生列表]
    Consultation[Consultation 问诊]
    DoctorLogin[DoctorLogin 医生登录]
    DoctorRoom[DoctorRoom 医生诊室]
    About[About 关于]
    
    App --> Header
    App --> RouterView
    App --> Footer
    RouterView --> Home
    RouterView --> Doctors
    RouterView --> Consultation
    RouterView --> DoctorLogin
    RouterView --> DoctorRoom
    RouterView --> About
```

### 3.3 数据流架构

```mermaid
sequenceDiagram
    participant User as 用户
    participant View as Vue 组件
    participant Store as Pinia Store
    participant JSON as JSON 数据文件
    
    User->>View: 操作界面
    View->>Store: 调用 action 方法
    Store->>JSON: 读取/写入数据
    JSON-->>Store: 返回数据
    Store-->>View: 更新响应式状态
    View-->>User: 渲染新界面
```

## 4. 模块架构

### 4.1 路由模块架构

```
/router
├── index.ts          # 路由配置入口
├── routes.ts         # 路由定义
└── 类型定义           # 路由相关类型
```

| 路由 | 组件 | 功能 | 权限 |
|------|------|------|------|
| `/` | Home.vue | 首页 | 公开 |
| `/doctors` | Doctors.vue | 医生列表 | 公开 |
| `/consultation` | Consultation.vue | 在线问诊 | 患者登录 |
| `/doctor-login` | DoctorLogin.vue | 医生登录 | 公开 |
| `/doctor-room` | DoctorRoom.vue | 医生诊室 | 医生登录 |
| `/about` | About.vue | 关于我们 | 公开 |

### 4.2 状态管理模块架构

```
/store
├── index.ts          # Store 入口（数据总览）
├── doctorStore.ts     # 医生状态管理
├── patientStore.ts    # 患者状态管理
├── questionStore.ts   # 问诊状态管理
└── statsStore.ts      # 统计状态管理
```

| Store | 状态 | Actions | Getter |
|-------|------|---------|--------|
| doctorStore | doctors, currentDoctor, isLoggedIn | login, logout, getDoctors, getDoctorById | loggedInDoctor |
| patientStore | currentPatient, isAuthenticated | authenticate, logout | patientInfo |
| questionStore | questions | addQuestion, addReply, markResolved, getQuestionsByPatient, getQuestionsByDoctor | unansweredCount |
| statsStore | statistics | fetchStatistics | - |

### 4.3 组件模块架构

```
/components
├── AppHeader.vue      # 全局头部
├── AppFooter.vue      # 全局底部
├── DoctorCard.vue     # 医生卡片
├── QuestionList.vue   # 问诊列表
└── ChatInterface.vue  # 聊天界面
```

### 4.4 页面模块架构

```
/views
├── Home.vue           # 首页
├── Doctors.vue        # 医生列表页
├── Consultation.vue   # 患者问诊页
├── DoctorLogin.vue    # 医生登录页
├── DoctorRoom.vue     # 医生诊室页
└── About.vue          # 关于页
```

## 5. 安全架构

### 5.1 身份验证流程

```mermaid
sequenceDiagram
    participant Patient as 患者端
    participant Doctor as 医生端
    participant Store as Store
    participant LS as LocalStorage
    
    Patient->>Store: authenticate(patientId)
    Store->>LS: 保存患者会话
    LS-->>Store: 确认保存
    Store-->>Patient: 允许访问问诊功能
    
    Doctor->>Store: login(username, password)
    Store->>LS: 保存医生会话
    LS-->>Store: 确认保存
    Store-->>Doctor: 允许访问诊室功能
```

### 5.2 会话管理

| 存储位置 | 内容 | 加密 | 过期策略 |
|----------|------|------|----------|
| LocalStorage | 用户会话 | 否 | 浏览器持久化 |
| SessionStorage | 临时数据 | 否 | 浏览器关闭清除 |

### 5.3 安全建议

```typescript
// 建议的安全增强措施
interface SecurityConfig {
  // 1. HTTPS 强制
  forceHTTPS: true;
  
  // 2. CSRF Token
  csrfToken: string;
  
  // 3. XSS 防护
  sanitizeInput: true;
  
  // 4. 会话超时
  sessionTimeout: 30 * 60 * 1000; // 30分钟
  
  // 5. 敏感数据加密
  encryptSensitive: true;
}
```

## 6. 性能架构

### 6.1 构建优化

| 优化项 | 实现方式 | 效果 |
|--------|----------|------|
| 代码分割 | Vite 懒加载路由 | 首屏加载更快 |
| Tree Shaking | ES Module | 减小包体积 |
| 按需引入 | Ant Design 按需加载 | 减少 CSS 体积 |
| 缓存策略 | ContentHash 命名 | 长期缓存 |

### 6.2 运行时优化

```typescript
// vite.config.ts 优化配置
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          'antdv': ['ant-design-vue'],
        },
      },
    },
  },
  optimizeDeps: {
    include: ['vue', 'vue-router', 'pinia', 'ant-design-vue'],
  },
});
```

### 6.3 性能指标目标

| 指标 | 目标值 | 当前预估 |
|------|--------|----------|
| First Contentful Paint (FCP) | < 1.8s | ~0.5s |
| Largest Contentful Paint (LCP) | < 2.5s | ~1.0s |
| Time to Interactive (TTI) | < 3.8s | ~1.5s |
| Bundle Size | < 500KB | ~300KB |

## 7. 部署架构

### 7.1 部署架构图

```mermaid
graph LR
    subgraph 开发环境
        Dev[开发者本地]
    end
    
    subgraph 生产环境
        Browser1[用户浏览器]
        Browser2[医生浏览器]
        CDN[CDN / Nginx]
        Static[静态资源]
    end
    
    Dev -->|Git Push| CDN
    CDN --> Static
    Static --> Browser1
    Static --> Browser2
```

### 7.2 Nginx 配置建议

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # 前端资源
    location / {
        root /var/www/qa-live-healthcare;
        try_files $uri $uri/ /index.html;
        index index.html;
    }
    
    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # SPA 路由 fallback
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 7.3 部署检查清单

- [ ] Node.js 环境准备（开发环境）
- [ ] 依赖安装 `npm install`
- [ ] 生产构建 `npm run build`
- [ ] 静态资源上传至 CDN 或 Nginx
- [ ] 域名配置
- [ ] HTTPS 证书配置
- [ ] 浏览器缓存配置
- [ ] 监控和日志配置

## 8. 扩展方向

### 8.1 架构演进路线

```mermaid
graph LR
    Phase1[Phase 1: 当前状态]
    Phase2[Phase 2: API 分离]
    Phase3[Phase 3: 微前端]
    Phase4[Phase 4: 全栈框架]
    
    Phase1 --> Phase2
    Phase2 --> Phase3
    Phase3 --> Phase4
```

### 8.2 Phase 2: 后端 API 分离

```
扩展架构:
┌─────────────┐     ┌─────────────┐
│  Vue 3 SPA  │────▶│  REST API   │
└─────────────┘     └─────────────┘
                           │
                    ┌──────┴──────┐
                    ▼             ▼
              ┌──────────┐  ┌──────────┐
              │ Database │  │  Cache   │
              └──────────┘  └──────────┘
```

### 8.3 推荐的未来技术栈

| 场景 | 推荐技术 |
|------|----------|
| 后端框架 | NestJS / Express |
| 数据库 | PostgreSQL |
| 缓存 | Redis |
| 实时通信 | WebSocket |
| 文件存储 | S3 / OSS |
| CI/CD | GitHub Actions |
| 容器化 | Docker + K8s |

## 9. 监控与日志

### 9.1 监控指标

```typescript
// 建议添加的监控指标
interface MonitoringConfig {
  // 性能监控
  performance: {
    pageLoad: true;
    apiResponse: true;
    errorRate: true;
  };
  
  // 业务监控
  business: {
    activeUsers: true;
    consultationCount: true;
    doctorOnlineCount: true;
  };
  
  // 错误监控
  errorTracking: {
    jsError: true;
    apiError: true;
    resourceError: true;
  };
}
```

### 9.2 日志级别

| 级别 | 场景 | 示例 |
|------|------|------|
| DEBUG | 开发调试 | console.log |
| INFO | 业务流程 | 用户登录、问诊发起 |
| WARN | 警告信息 | 数据验证失败 |
| ERROR | 错误信息 | API 请求失败 |

## 10. 附录

### 10.1 环境变量配置

```typescript
// .env.production
VITE_APP_TITLE=QA Live Healthcare
VITE_API_BASE_URL=https://api.example.com
VITE_ENABLE_ANALYTICS=true
```

### 10.2 浏览器兼容性

| 浏览器 | 最低版本 |
|--------|----------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |

### 10.3 相关文档

- [数据模型文档](./data-models.md)
- [项目结构规范](./standard-project-structure.md)
- [编码风格规范](./standard-coding-style.md)
- [API 接口文档](./api.md)

---

*文档版本: v1.0.0*
*最后更新: 2026-05-15*
