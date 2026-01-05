# JChatMind - Java AI Chat Agent Framework

## 项目概述

JChatMind 是一个基于 Spring Boot 的 AI 聊天代理框架，支持工具调用、知识库检索（RAG）和智能对话管理。项目采用微服务架构，前后端分离设计。

## 🚀 快速开始

### 环境要求
- Java 17+
- Maven 3.8+
- PostgreSQL 14+ (带 pgvector 扩展)
- Docker (可选，用于运行 Ollama)
- Node.js 18+ (前端)

### 1. 数据库设置
```bash
# 启动 PostgreSQL (带 pgvector)
docker run -d \
  --name postgres-jchatmind \
  -e POSTGRES_PASSWORD=11111111 \
  -e POSTGRES_DB=mydb \
  -p 5432:5432 \
  pgvector/pgvector:pg16
```

### 2. 后端启动
```bash
cd jchatmind
mvn clean install
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

后端将在 http://localhost:8080 启动。

### 3. AI 服务配置
#### DeepSeek API
在 `jchatmind/src/main/resources/application-dev.yaml` 中配置：
```yaml
spring:
  ai:
    deepseek:
      api-key: your-deepseek-api-key
      base-url: https://api.deepseek.com
```

#### Ollama (本地向量生成)
```bash
# 启动 Ollama
docker run -d -p 11434:11434 --name ollama ollama/ollama

# 拉取 BGE-M3 模型
docker exec -it ollama ollama pull bge-m3
```

### 4. 前端启动
```bash
cd ui
npm install
npm run dev
```

前端将在 http://localhost:5173 启动。

## 📁 项目结构

```
JChatMind/
├── jchatmind/              # 后端 Spring Boot 项目
│   ├── src/main/java/com/kama/jchatmind/
│   │   ├── agent/         # AI 代理核心逻辑
│   │   ├── controller/    # REST API 控制器
│   │   ├── service/       # 业务服务层
│   │   ├── model/         # 数据模型
│   │   └── config/        # 配置类
│   └── src/main/resources/
│       └── application-dev.yaml  # 开发环境配置
├── ui/                    # 前端 React 项目
│   ├── src/
│   │   ├── components/    # React 组件
│   │   ├── api/          # API 调用封装
│   │   └── contexts/     # React 上下文
│   └── vite.config.ts    # Vite 配置
└── README.md             # 项目文档
```

## 🔧 核心功能

### 1. AI 代理系统
- **多模型支持**: DeepSeek、智谱AI 等
- **工具调用**: 支持数据库查询、知识库检索、邮件发送等工具
- **状态管理**: 完整的 Agent 状态机（IDLE、THINKING、FINISHED、ERROR）
- **记忆管理**: 基于 Spring AI 的 ChatMemory 实现

### 2. 知识库系统 (RAG)
- **文档上传**: 支持 Markdown、TXT 等格式
- **向量生成**: 使用 Ollama + BGE-M3 模型生成 1024 维向量
- **向量存储**: PostgreSQL + pgvector 扩展
- **语义检索**: 基于余弦相似度的向量搜索

### 3. 前端界面
- **React + TypeScript**: 现代化前端技术栈
- **Tailwind CSS**: 响应式 UI 设计
- **SSE 实时通信**: 服务器发送事件实现实时消息推送
- **模块化设计**: 代理管理、知识库管理、聊天界面分离

## 🛠️ API 接口

### 代理管理
- `GET /api/agents` - 获取所有代理
- `GET /api/agents/{id}` - 获取指定代理
- `POST /api/agents` - 创建代理
- `PUT /api/agents/{id}` - 更新代理

### 聊天会话
- `POST /api/chat-sessions` - 创建聊天会话
- `GET /api/chat-sessions/{id}` - 获取会话详情
- `POST /api/chat-messages` - 发送消息

### 知识库管理
- `GET /api/knowledge-bases` - 获取所有知识库
- `POST /api/knowledge-bases` - 创建知识库
- `POST /api/knowledge-bases/{id}/documents` - 上传文档

## 🧪 测试数据

### 创建测试知识库
```bash
curl -X POST http://localhost:8080/api/knowledge-bases \
  -H "Content-Type: application/json" \
  -d '{
    "name": "测试知识库",
    "description": "用于测试的示例知识库"
  }'
```

### 上传测试文档
```bash
curl -X POST http://localhost:8080/api/knowledge-bases/{kbId}/documents \
  -F "file=@test.md" \
  -F "filename=test.md"
```

### 测试 AI 对话
```bash
curl -X POST http://localhost:8080/api/chat-messages \
  -H "Content-Type: application/json" \
  -d '{
    "agentId": "your-agent-id",
    "sessionId": "your-session-id",
    "role": "user",
    "content": "你好，介绍一下这个项目"
  }'
```

## 🔍 调试与监控

### 日志级别
在 `application-dev.yaml` 中设置：
```yaml
logging:
  level:
    com.kama.jchatmind: DEBUG
```

### 健康检查
- `GET /actuator/health` - 应用健康状态
- `GET /actuator/info` - 应用信息

### 数据库监控
```sql
-- 查看向量数据
SELECT id, content, embedding FROM chunk_bge_m3 LIMIT 5;

-- 查看知识库统计
SELECT kb.name, COUNT(d.id) as doc_count
FROM knowledge_base kb
LEFT JOIN document d ON kb.id = d.kb_id
GROUP BY kb.id, kb.name;
```

## ⚠️ 常见问题

### 1. 向量生成失败
**问题**: Ollama 服务未启动或 BGE-M3 模型未加载
**解决**:
```bash
# 检查 Ollama 状态
docker ps | grep ollama

# 重新拉取模型
docker exec -it ollama ollama pull bge-m3
```

### 2. 数据库连接失败
**问题**: PostgreSQL 未启动或 pgvector 扩展未安装
**解决**:
```bash
# 进入 PostgreSQL 容器
docker exec -it postgres-jchatmind psql -U postgres -d mydb

# 安装 pgvector 扩展
CREATE EXTENSION IF NOT EXISTS vector;
```

### 3. AI 模型调用失败
**问题**: API 密钥无效或网络问题
**解决**:
- 检查 `application-dev.yaml` 中的 API 配置
- 测试 API 连通性：
```bash
curl -X POST https://api.deepseek.com/chat/completions \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"deepseek-chat","messages":[{"role":"user","content":"Hello"}]}'
```

## 📈 性能优化建议

### 1. 向量搜索优化
- 为 `chunk_bge_m3` 表的 `embedding` 字段创建索引
- 使用 IVF 索引加速大规模向量搜索
- 调整相似度阈值，减少不相关结果

### 2. 内存管理
- 调整 Spring Boot 堆内存设置
- 使用连接池优化数据库连接
- 启用查询缓存

### 3. 并发处理
- 配置 Spring 异步任务执行器
- 使用响应式编程处理高并发请求
- 实现请求限流和熔断机制

## 🔮 未来规划

### 当前状态
✅ 项目基础框架完成
✅ AI 代理系统实现
✅ 工具调用机制
✅ 知识库基础功能
✅ 前后端联调通过

### 待优化
⚠️ RAG 设计经验不足
⚠️ 向量搜索效果需要优化
⚠️ 文档处理流程需要改进

### 下一步计划
1. **Python RAG 生态迁移**: 使用完整的 Python 生态设计 RAG 全流程
2. **FastAPI 封装**: 使用 FastAPI 封装 Python RAG 接口
3. **向量数据库优化**: 探索 Chroma、Weaviate 等专用向量数据库
4. **多模态支持**: 支持图像、PDF 等多格式文档
5. **智能分块策略**: 实现基于语义的文档分块

## 🤝 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmprehensiveFeature`)
5. 开启 Pull Request

