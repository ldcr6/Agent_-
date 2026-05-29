"""Main FastAPI application for silk e-commerce intelligent customer service system."""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from typing import Dict, Any
import logging
from datetime import datetime

# Import application modules
from app.core.config import settings
from app.core.database import init_db
from app.core.langgraph_workflow import LangGraphWorkflow
from app.api import chat_router, agents_router, sessions_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Global workflow instance
workflow_instance: LangGraphWorkflow = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events for FastAPI application."""
    global workflow_instance
    
    # Startup
    logger.info("Starting silk e-commerce intelligent customer service system...")
    
    # Initialize database
    await init_db()
    logger.info("Database initialized.")
    
    # Initialize LangGraph workflow
    workflow_instance = LangGraphWorkflow()
    await workflow_instance.initialize()
    logger.info("LangGraph workflow initialized.")
    
    yield
    
    # Shutdown
    logger.info("Shutting down silk e-commerce intelligent customer service system...")
    if workflow_instance:
        await workflow_instance.cleanup()


app = FastAPI(
    title="丝绸电商智能客服系统 API",
    description="基于LangGraph智能体工作流编排和FastAPI后端API服务的智能客服系统",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins in development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(chat_router, prefix="/api/chat", tags=["Chat"])
app.include_router(agents_router, prefix="/api/agents", tags=["Agents"])
app.include_router(sessions_router, prefix="/api/sessions", tags=["Sessions"])


@app.get("/", response_model=Dict[str, str])
async def root():
    """Root endpoint with system information."""
    return {
        "message": "丝绸电商智能客服系统 API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running"
    }


@app.get("/health", response_model=Dict[str, Any])
async def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "service": "silk-ecommerce-cs-system",
        "version": "1.0.0"
    }


@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Custom HTTP exception handler."""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.status_code,
                "message": exc.detail,
                "timestamp": datetime.now().isoformat()
            }
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """General exception handler for unhandled exceptions."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": 500,
                "message": "Internal server error",
                "timestamp": datetime.now().isoformat()
            }
        }
    )


async def get_workflow() -> LangGraphWorkflow:
    """Dependency to get the workflow instance."""
    global workflow_instance
    if workflow_instance is None:
        raise HTTPException(status_code=503, detail="Workflow not initialized")
    return workflow_instance


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )