# 部署配置文档

> 本文档描述 QA Live Healthcare 线上问诊系统的部署配置和流程

## 1. 部署概述

### 1.1 项目类型

| 属性 | 说明 |
|------|------|
| 项目类型 | 单页应用 (SPA) |
| 部署模式 | 静态资源部署 |
| 服务器要求 | 支持 HTML5 History API 的 Web 服务器 |
| 域名要求 | 可选，支持子路径部署 |

### 1.2 部署环境要求

| 环境 | Node.js | npm | 浏览器 |
|------|---------|-----|--------|
| 开发环境 | ≥ 16.0.0 | ≥ 8.0.0 | - |
| 构建环境 | ≥ 18.0.0 | ≥ 9.0.0 | - |
| 运行环境 | - | - | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |

---

## 2. 构建配置

### 2.1 基础构建

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

### 2.2 环境变量

在项目根目录创建以下环境变量文件：

#### `.env` - 默认值（所有环境加载）
```
VITE_APP_TITLE=QA Live Healthcare
```

#### `.env.development` - 开发环境
```
VITE_API_BASE_URL=http://localhost:3000
VITE_ENABLE_MOCK=true
```

#### `.env.production` - 生产环境
```
VITE_APP_TITLE=QA Live Healthcare
VITE_API_BASE_URL=https://api.example.com
VITE_ENABLE_MOCK=false
```

### 2.3 自定义构建配置

#### `vite.config.ts` 优化配置

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  
  // 基础路径配置
  base: './',  // 使用相对路径，支持任意部署路径
  
  // 构建优化
  build: {
    // 输出目录
    outDir: 'dist',
    
    // 资源目录
    assetsDir: 'assets',
    
    // 代码分割
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          'antdv': ['ant-design-vue'],
        },
      },
    },
    
    // 压缩配置
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    
    // 生成 sourcemap（生产环境建议关闭）
    sourcemap: false,
    
    // 资源大小限制
    chunkSizeWarningLimit: 1000,
  },
  
  // 开发服务器配置
  server: {
    port: 5173,
    host: true,
    open: true,
  },
  
  // 路径别名
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  
  // 依赖预构建
  optimizeDeps: {
    include: ['vue', 'vue-router', 'pinia', 'ant-design-vue'],
  },
})
```

---

## 3. 部署方案

### 3.1 Nginx 部署

#### 基础配置

```nginx
# /etc/nginx/conf.d/qa-live-healthcare.conf

server {
    listen 80;
    server_name qa-live.example.com;
    
    # 强制 HTTPS（生产环境建议开启）
    # return 301 https://$server_name$request_uri;
    
    # 字符集
    charset utf-8;
    
    # 日志
    access_log /var/log/nginx/qa-live-access.log;
    error_log /var/log/nginx/qa-live-error.log;
    
    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml application/json 
               application/javascript;
    
    # 根目录
    root /var/www/qa-live-healthcare/dist;
    index index.html;
    
    # 前端资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }
    
    # HTML 不缓存
    location ~* \.html$ {
        expires -1;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
    
    # SPA 路由 fallback
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API 代理（如果后端在同一服务器）
    location /api/ {
        proxy_pass http://localhost:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

#### Docker Nginx 配置

```nginx
# docker/nginx.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|svg)$ {
        expires 6M;
        add_header Cache-Control "public";
    }
}
```

### 3.2 Docker 部署

#### Dockerfile

```dockerfile
# 构建阶段
FROM node:18-alpine AS builder

WORKDIR /app

# 复制依赖文件
COPY package*.json ./
RUN npm ci

# 复制源代码
COPY . .

# 构建
RUN npm run build

# 运行阶段
FROM nginx:alpine

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 Nginx 配置
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "80:80"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
    networks:
      - qa-live-network

networks:
  qa-live-network:
    driver: bridge
```

#### 构建和运行

```bash
# 构建镜像
docker build -t qa-live-healthcare:latest .

# 运行容器
docker run -d -p 80:80 --name qa-live qa-live-healthcare:latest

# 使用 docker-compose
docker-compose up -d
```

### 3.3 Vercel 部署

#### `vercel.json` 配置

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": { "distDir": "dist" }
    }
  ],
  "routes": [
    { "handle": "filesystem" },
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

#### 部署命令

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
vercel --prod
```

### 3.4 Netlify 部署

#### `netlify.toml` 配置

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"
```

#### 部署方式

1. GitHub 集成自动部署
2. Netlify CLI 手动部署

```bash
# 安装 Netlify CLI
npm install -g netlify-cli

# 登录
netlify login

# 部署
netlify deploy --prod --dir=dist
```

### 3.5 腾讯云 COS 部署

```bash
# 1. 构建项目
npm run build

# 2. 安装腾讯云 CLI
npm install -g @cloudbase/cli

# 3. 上传 dist 目录到 COS
tcb sv upload ./dist -e your-env-id

# 4. 配置静态网站托管
# 在腾讯云控制台设置：
# - 源站类型：静态网站
# - 默认首页：index.html
# - 错误页面：index.html（支持 SPA 路由）
```

---

## 4. CI/CD 配置

### 4.1 GitHub Actions

#### `.github/workflows/deploy.yml`

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run lint
        run: npm run lint

      - name: Run type check
        run: npm run type-check

      - name: Run unit tests
        run: npm run test:unit
        continue-on-error: true

      - name: Build
        run: npm run build
        env:
          VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL }}

      - name: Upload artifacts
        uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist
          retention-days: 7

      - name: Deploy to Server
        if: github.ref == 'refs/heads/main'
        run: |
          # 使用 scp 传输文件
          scp -r dist/* user@server:/var/www/qa-live-healthcare/
        env:
          SERVER_HOST: ${{ secrets.SERVER_HOST }}
          SERVER_USER: ${{ secrets.SERVER_USER }}
          SERVER_SSH_KEY: ${{ secrets.SERVER_SSH_KEY }}

      - name: Deploy to Vercel
        if: github.ref == 'refs/heads/main'
        run: npx vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

### 4.2 GitLab CI

#### `.gitlab-ci.yml`

```yaml
stages:
  - install
  - test
  - build
  - deploy

variables:
  NODE_VERSION: "18"

install:
  stage: install
  image: node:${NODE_VERSION}
  script:
    - npm ci
  cache:
    key: ${CI_COMMIT_REF_SLUG}
    paths:
      - node_modules/

lint:
  stage: test
  image: node:${NODE_VERSION}
  script:
    - npm run lint

build:
  stage: build
  image: node:${NODE_VERSION}
  script:
    - npm run build
  artifacts:
    paths:
      - dist/
  only:
    - main

deploy:
  stage: deploy
  image: ubuntu:latest
  before_script:
    - apt-get update && apt-get install -y openssh-client
  script:
    - eval $(ssh-agent -s)
    - echo "$SSH_PRIVATE_KEY" | tr -d '\r' | ssh-add -
    - mkdir -p ~/.ssh
    - chmod 700 ~/.ssh
    - ssh-keyscan $SERVER_HOST >> ~/.ssh/known_hosts
    - scp -r dist/* $SERVER_USER@$SERVER_HOST:/var/www/qa-live-healthcare/
  environment:
    name: production
  only:
    - main
```

---

## 5. 域名和 HTTPS 配置

### 5.1 HTTPS 证书

#### Let's Encrypt 免费证书

```bash
# 安装 Certbot
apt-get install certbot python3-certbot-nginx

# 获取证书
certbot --nginx -d qa-live.example.com

# 自动续期
certbot renew --dry-run
```

#### Nginx HTTPS 配置

```nginx
server {
    listen 80;
    server_name qa-live.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name qa-live.example.com;
    
    ssl_certificate /etc/letsencrypt/live/qa-live.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/qa-live.example.com/privkey.pem;
    ssl_trusted_certificate /etc/letsencrypt/live/qa-live.example.com/chain.pem;
    
    # SSL 配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    
    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    root /var/www/qa-live-healthcare/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 6. 性能优化

### 6.1 CDN 配置

```javascript
// vite.config.ts
export default defineConfig({
  base: 'https://cdn.example.com/qa-live-healthcare/',
  build: {
    assetsDir: 'assets',
    chunkSizeWarningLimit: 1000,
  },
})
```

### 6.2 资源预加载

```html
<!-- index.html 添加 -->
<link rel="preconnect" href="https://cdn.example.com">
<link rel="dns-prefetch" href="https://cdn.example.com">
```

### 6.3 资源压缩

```bash
# 使用 gzip
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

# 使用 brotli（更优）
brotli on;
brotli_types text/plain text/css application/json application/javascript text/xml application/xml;
```

---

## 7. 监控配置

### 7.1 错误监控

```typescript
// src/utils/error-handler.ts
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  // 可接入 Sentry 等服务
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});
```

### 7.2 性能监控

```typescript
// src/utils/performance.ts
const reportPerformance = () => {
  const timing = performance.timing;
  const metrics = {
    fcp: timing.domContentLoadedEventEnd - timing.navigationStart,
    lcp: 0, // 需要 PerformanceObserver
    tti: timing.domInteractive - timing.navigationStart,
  };
  console.log('Performance metrics:', metrics);
};

if (document.readyState === 'complete') {
  reportPerformance();
} else {
  window.addEventListener('load', reportPerformance);
}
```

---

## 8. 部署检查清单

### 8.1 部署前检查

| 检查项 | 说明 | 状态 |
|--------|------|------|
| 代码审查 | 所有代码经过 review | ☐ |
| 测试通过 | 单元测试和集成测试通过 | ☐ |
| 构建成功 | `npm run build` 无错误 | ☐ |
| 环境变量 | 生产环境变量正确配置 | ☐ |
| API 地址 | 确认 API 端点配置正确 | ☐ |
| 域名解析 | DNS 解析已生效 | ☐ |
| SSL 证书 | HTTPS 证书已配置 | ☐ |

### 8.2 部署后验证

| 检查项 | 验证方法 |
|--------|----------|
| 首页加载 | 访问域名，确认首页正常显示 |
| 路由跳转 | 测试各页面路由是否正常 |
| 功能测试 | 登录、问诊等核心功能测试 |
| 控制台检查 | 浏览器控制台无错误 |
| 移动端适配 | 手机访问测试 |
| 性能检查 | Lighthouse 评分 ≥ 90 |

### 8.3 回滚方案

```bash
# 1. 备份当前版本
cp -r /var/www/qa-live-healthcare/dist /var/www/qa-live-healthcare/backup/$(date +%Y%m%d%H%M%S)

# 2. 回滚到上一版本
rm -rf /var/www/qa-live-healthcare/dist
cp -r /var/www/qa-live-healthcare/backup/previous_version /var/www/qa-live-healthcare/dist

# 3. 清理 Nginx 缓存
nginx -s reload
```

---

## 9. 常见问题

### 9.1 页面空白

**原因**：History 路由未正确配置

**解决**：确保服务器配置 `try_files $uri $uri/ /index.html;`

### 9.2 资源 404

**原因**：基础路径配置错误

**解决**：检查 `vite.config.ts` 中 `base` 配置

### 9.3 样式丢失

**原因**：CSS 文件未正确加载

**解决**：检查资源路径和缓存配置

---

## 10. 附录

### 10.1 一键部署脚本

```bash
#!/bin/bash
# deploy.sh

set -e

# 配置
APP_NAME="qa-live-healthcare"
DEPLOY_PATH="/var/www/${APP_NAME}"
BACKUP_PATH="/var/www/${APP_NAME}/backup"

echo "=== Starting deployment ==="

# 备份
mkdir -p ${BACKUP_PATH}
BACKUP_NAME=$(date +%Y%m%d%H%M%S)
if [ -d "${DEPLOY_PATH}/dist" ]; then
    cp -r ${DEPLOY_PATH}/dist ${BACKUP_PATH}/${BACKUP_NAME}
    echo "Backup created: ${BACKUP_NAME}"
fi

# 构建
npm install
npm run build

# 部署
rm -rf ${DEPLOY_PATH}/dist
cp -r dist ${DEPLOY_PATH}/

# 重启服务
nginx -s reload

echo "=== Deployment completed ==="
```

### 10.2 相关文档

- [系统架构文档](./architecture.md)
- [数据模型文档](./data-models.md)
- [API 接口文档](./api.md)
- [项目结构规范](./standard-project-structure.md)

---

*文档版本: v1.0.0*
*最后更新: 2026-05-15*
