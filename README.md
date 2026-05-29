# 丝绸电商智能客服系统

基于 **LangGraph** 智能体工作流编排 + **FastAPI** 后端 API 服务的智能客服系统。

## 系统架构

```mermaid
graph TD
    A[用户消息] --> B[意图识别 Agent]
    B --> C{LangGraph 路由}
    C -->|商品咨询| D[商品推荐 Agent]
    C -->|订单查询| E[订单查询 Agent]
    C -->|售后问题| F[售后处理 Agent]
    C -->|通用对话| G[对话管理 Agent]
    D --> H[响应生成]
    E --> H
    F --> H
    G --> H
```

## 技术栈

### 后端
- **LangGraph** — 多智能体有状态工作流编排
- **FastAPI** — 异步 RESTful API
- **SQLAlchemy** — 异步 ORM
- **Pydantic** — 数据验证

### 前端
- **React 18** + **Vite 5**
- **MUI 5** — Material Design 组件
- **粒子风暗黑主题** — Canvas 粒子动画 + 玻璃拟态

### AI
- **MiMo v2.5 Pro** — 小米大模型（通过 OpenAI 兼容 API）

## 核心功能

- 🤖 **5 个专业智能体**：意图识别、商品推荐、订单查询、售后处理、对话管理
- 🔀 **LangGraph 智能路由**：基于意图自动分发到对应 Agent
- 💬 **LLM 驱动对话**：接入 MiMo 模型，自然语言交互
- ⚙️ **管理后台**：Agent 配置（URL/Key/版本）、启停控制、对话历史
- 🧣 **丝绸电商主题**：内置丝绸商品库、保养知识、订单数据

## 快速开始

### 后端

```bash
cd backend
pip install -r requirements.txt
# 配置 .env 文件（LLM API Key）
python -m uvicorn app.main:app --host 127.0.0.1 --port 9000
```

### 前端

```bash
cd frontend
npm install
npm run dev
```

### Docker

```bash
docker-compose up -d
```

## 项目结构

```
├── backend/
│   ├── app/
│   │   ├── agents/          # 5 个智能体实现
│   │   ├── api/             # FastAPI 路由（chat/agents/sessions）
│   │   ├── core/            # 配置、数据库、LangGraph 工作流
│   │   ├── models/          # 数据模型
│   │   └── utils/           # LLM 客户端
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/      # 粒子背景、聊天、仪表盘、配置、历史
│   │   ├── pages/           # 管理后台、对话页面
│   │   └── services/        # API 封装
│   ├── package.json
│   └── Dockerfile
├── docs/                    # PRD、系统设计、Mermaid 图
└── docker-compose.yml
```

## API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/chat/` | 发送消息，获取智能体回复 |
| GET | `/api/agents/` | 列出所有 Agent 状态 |
| PUT | `/api/agents/{id}/config` | 更新 Agent 配置 |
| POST | `/api/agents/{id}/toggle` | 启停 Agent |
| GET | `/api/sessions/` | 列出所有会话 |
| GET | `/api/sessions/{id}` | 获取会话详情 |
| GET | `/health` | 健康检查 |

## License

MIT
