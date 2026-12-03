from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .seed import seed_demo_data
from .routers import auth, public, cases, analytics

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Workers' Rights & Welfare Monitoring System (WRWMS) API",
    description="Case management, worker grievance intake, and welfare analytics API.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()

app.include_router(auth.router)
app.include_router(public.router)
app.include_router(cases.router)
app.include_router(analytics.router)

@app.get("/")
def root():
    return {"system": "WRWMS API", "status": "running", "docs": "/docs"}
