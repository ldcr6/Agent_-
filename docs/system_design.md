# 丝绸电商智能客服系统架构设计

## Implementation approach

We will implement a silk e-commerce intelligent customer service system using LangGraph for multi-agent workflow orchestration and FastAPI for RESTful API services. The system follows a microservices-inspired architecture with clear separation of concerns.

**Key Technical Decisions:**
1. **LangGraph for Agent Orchestration**: Use LangGraph to build a stateful workflow graph that manages the interaction between five specialized agents. This allows for dynamic routing, context maintenance, and conditional logic in the conversation flow.
2. **FastAPI Backend**: Provides high-performance RESTful APIs with automatic OpenAPI documentation, request validation using Pydantic models, and async support for concurrent request handling.
3. **React Frontend with Vite**: Modern frontend stack using Vite for fast development, React for component-based UI, MUI for Material Design components, and Tailwind CSS for utility-first styling.
4. **SQLite for Development**: Use SQLite for initial development and testing, with easy migration to PostgreSQL or MySQL for production.
5. **WebSocket Support**: Implement WebSocket connections for real-time chat functionality alongside REST APIs.

**Architecture Layers:**
- **Presentation Layer**: React frontend with admin dashboard and customer chat interface
- **API Layer**: FastAPI endpoints for chat, configuration, and session management
- **Agent Layer**: Five specialized agents with clear responsibilities
- **Workflow Layer**: LangGraph state machine managing agent interactions
- **Data Layer**: Database models and repository patterns
- **External Integration Layer**: LLM API integrations and external service connectors

**Challenges & Solutions:**
- **State Management**: Use LangGraph's built-in state management to maintain conversation context across multiple agents.
- **Agent Coordination**: Implement the Dialogue Management Agent as a router that uses LangGraph's conditional edges to direct requests to appropriate agents.
- **Dynamic Configuration**: Store agent configurations in database and allow runtime updates via admin API.
- **Performance**: Use async/await throughout the stack and implement caching for frequent queries.

## File list

- backend/app/__init__.py
- backend/app/main.py
- backend/app/core/config.py
- backend/app/core/database.py
- backend/app/core/langgraph_workflow.py
- backend/app/agents/base_agent.py
- backend/app/agents/intent_recognition_agent.py
- backend/app/agents/product_recommendation_agent.py
- backend/app/agents/order_inquiry_agent.py
- backend/app/agents/after_sales_agent.py
- backend/app/agents/dialogue_management_agent.py
- backend/app/api/__init__.py
- backend/app/api/chat.py
- backend/app/api/agents.py
- backend/app/api/sessions.py
- backend/app/models/__init__.py
- backend/app/models/chat.py
- backend/app/models/agent.py
- backend/app/models/session.py
- backend/app/models/product.py
- backend/app/utils/__init__.py
- backend/app/utils/helpers.py
- backend/app/utils/llm_client.py
- backend/requirements.txt
- backend/Dockerfile
- frontend/index.html
- frontend/src/App.jsx
- frontend/src/main.jsx
- frontend/src/components/Dashboard.jsx
- frontend/src/components/AgentConfig.jsx
- frontend/src/components/DialogHistory.jsx
- frontend/src/components/ChatInterface.jsx
- frontend/src/pages/AdminPanel.jsx
- frontend/src/pages/ChatPage.jsx
- frontend/src/services/api.js
- frontend/src/services/websocket.js
- frontend/package.json
- frontend/vite.config.js
- frontend/tailwind.config.js
- frontend/postcss.config.js
- README.md
- docs/system_design.md
- docs/system_design-sequence-diagram.mermaid
- docs/system_design-class-diagram.mermaid
- scripts/start.sh
- docker-compose.yml

## Data structures and interfaces

```mermaid
classDiagram
    class BaseAgent {
        <<abstract>>
        +str agent_id
        +str name
        +str description
        +bool enabled
        +dict config
        +__init__(agent_id: str, name: str, config: dict)
        +process(input_data: dict) dict
        +update_config(new_config: dict)
        +get_status() dict
    }
    
    class IntentRecognitionAgent {
        +str llm_url
        +str api_key
        +str model_version
        +__init__(config: dict)
        +process(user_message: str) IntentResult
        +classify_intent(text: str) str
        +get_confidence_score() float
    }
    
    class ProductRecommendationAgent {
        +list product_catalog
        +__init__(config: dict)
        +process(user_preferences: dict) list[Product]
        +search_products(criteria: dict) list[Product]
        +generate_recommendations(products: list) list[Recommendation]
    }
    
    class OrderInquiryAgent {
        +str order_api_url
        +__init__(config: dict)
        +process(order_query: dict) OrderStatus
        +get_order_details(order_id: str) Order
        +get_tracking_info(order_id: str) TrackingInfo
    }
    
    class AfterSalesAgent {
        +str support_api_url
        +__init__(config: dict)
        +process(issue_description: dict) Solution
        +create_return_request(order_id: str, reason: str) ReturnRequest
        +get_compensation_options(issue_type: str) list[Compensation]
    }
    
    class DialogueManagementAgent {
        +LangGraph workflow
        +dict conversation_context
        +__init__(config: dict)
        +process(user_message: str, session_id: str) AgentResponse
        +route_to_agent(intent: str, context: dict) BaseAgent
        +update_context(session_id: str, new_context: dict)
        +get_conversation_summary(session_id: str) str
    }
    
    class LangGraphWorkflow {
        +StateGraph graph
        +dict nodes
        +dict edges
        +__init__()
        +add_node(node_id: str, agent: BaseAgent)
        +add_edge(from_node: str, to_node: str, condition: Callable)
        +compile() CompiledGraph
        +invoke(input_data: dict) dict
    }
    
    class ChatSession {
        +str session_id
        +str user_id
        +datetime created_at
        +datetime updated_at
        +list[Message] messages
        +dict context
        +__init__(session_id: str, user_id: str)
        +add_message(role: str, content: str)
        +get_history(limit: int) list[Message]
        +update_context(new_context: dict)
    }
    
    class AgentConfig {
        +str agent_id
        +str llm_url
        +str api_key
        +str model_version
        +dict parameters
        +bool enabled
        +__init__(agent_id: str, config: dict)
        +update(config: dict)
        +validate() bool
        +to_dict() dict
    }
    
    class ChatAPI {
        +FastAPI app
        +__init__(workflow: LangGraphWorkflow)
        +chat_endpoint(request: ChatRequest) ChatResponse
        +stream_chat_endpoint(request: ChatRequest) StreamingResponse
        +health_check() dict
    }
    
    class AgentConfigAPI {
        +FastAPI app
        +__init__(agent_manager: AgentManager)
        +get_agent_config(agent_id: str) AgentConfig
        +update_agent_config(agent_id: str, config: AgentConfig) AgentConfig
        +list_agents() list[AgentConfig]
        +toggle_agent(agent_id: str, enabled: bool) dict
    }
    
    class SessionAPI {
        +FastAPI app
        +__init__(session_manager: SessionManager)
        +create_session(user_id: str) ChatSession
        +get_session(session_id: str) ChatSession
        +delete_session(session_id: str) dict
        +get_session_history(session_id: str) list[Message]
    }
    
    BaseAgent <|-- IntentRecognitionAgent
    BaseAgent <|-- ProductRecommendationAgent
    BaseAgent <|-- OrderInquiryAgent
    BaseAgent <|-- AfterSalesAgent
    BaseAgent <|-- DialogueManagementAgent
    DialogueManagementAgent --> LangGraphWorkflow
    ChatAPI --> DialogueManagementAgent
    AgentConfigAPI --> AgentConfig
    SessionAPI --> ChatSession
    ChatSession "1" *-- "*" Message
```

## Program call flow

```mermaid
sequenceDiagram
    participant U as User
    participant CA as ChatAPI
    participant DMA as DialogueManagementAgent
    participant LGW as LangGraphWorkflow
    participant IRA as IntentRecognitionAgent
    participant PRA as ProductRecommendationAgent
    participant OIA as OrderInquiryAgent
    participant ASA as AfterSalesAgent
    participant DB as Database
    
    Note over U,DB: 用户发送消息流程
    U->>CA: POST /api/chat {session_id, message}
    CA->>DB: 获取/创建会话上下文
    DB-->>CA: 返回会话数据
    CA->>DMA: process(message, session_id)
    DMA->>DB: 更新会话上下文
    DMA->>LGW: invoke({message, context})
    
    Note over LGW,ASA: LangGraph工作流执行
    LGW->>IRA: 调用意图识别
    IRA->>IRA: 分析用户消息
    IRA-->>LGW: 返回意图标签和置信度
    
    alt 意图为商品推荐
        LGW->>PRA: 调用商品推荐
        PRA->>DB: 查询商品目录
        DB-->>PRA: 返回商品数据
        PRA-->>LGW: 返回推荐结果
    else 意图为订单查询
        LGW->>OIA: 调用订单查询
        OIA->>DB: 查询订单信息
        DB-->>OIA: 返回订单数据
        OIA-->>LGW: 返回订单状态
    else 意图为售后处理
        LGW->>ASA: 调用售后处理
        ASA->>DB: 查询售后政策
        DB-->>ASA: 返回处理方案
        ASA-->>LGW: 返回解决方案
    else 其他意图
        LGW->>DMA: 使用默认处理
        DMA-->>LGW: 返回默认响应
    end
    
    LGW-->>DMA: 返回处理结果
    DMA->>DB: 保存对话记录
    DMA-->>CA: 返回Agent响应
    CA-->>U: 返回JSON响应
    
    Note over U,DB: 管理后台配置流程
    U->>CA: PUT /api/agents/{agent_id}/config
    CA->>DB: 更新Agent配置
    DB-->>CA: 返回更新结果
    CA-->>U: 返回配置更新确认
    
    Note over U,DB: 会话管理流程
    U->>CA: GET /api/sessions/{session_id}
    CA->>DB: 查询会话详情
    DB-->>CA: 返回会话数据
    CA-->>U: 返回会话信息
```

## Anything UNCLEAR

1. **External Service Integration**: The PRD mentions integration with order management systems and logistics APIs, but specific endpoints and authentication methods are not defined. We need to clarify whether these are mock services or real third-party APIs.

2. **Data Persistence**: While SQLite is suitable for development, the production database choice (PostgreSQL/MySQL) and migration strategy need to be specified.

3. **LLM Provider Flexibility**: The system should support multiple LLM providers (OpenAI, Anthropic, local models). We need to define the abstraction layer for LLM calls and how to handle different API formats.

4. **Real-time Communication**: The requirement mentions WebSocket support, but we need to clarify if this is for live chat with human agents or only for streaming responses from AI agents.

5. **Scalability Requirements**: The PRD mentions 100 concurrent sessions, but we need to understand the expected load patterns and whether horizontal scaling is required.

6. **Security Considerations**: Authentication and authorization mechanisms for the admin interface and API endpoints need to be defined, especially for sensitive operations like agent configuration.

7. **Monitoring and Logging**: Specific metrics for agent performance monitoring and log retention policies should be clarified.

**Proposed Solutions:**
- Use environment variables for external service configurations
- Implement database abstraction with SQLAlchemy for easy migration
- Create LLM client interface with adapters for different providers
- Implement WebSocket for streaming AI responses with fallback to REST
- Design for horizontal scaling with stateless API services
- Implement JWT authentication for admin endpoints
- Use structured logging with correlation IDs for tracing
