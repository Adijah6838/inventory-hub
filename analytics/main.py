from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import psycopg
from psycopg.rows import dict_row
import os

app = FastAPI(title="Inventory Analytics")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
DB_DSN = os.getenv("DATABASE_URL", "postgresql://invuser:invpass@db:5432/invdb")

@app.get("/api/analytics/valuation")
def get_valuation():
    with psycopg.connect(DB_DSN, row_factory=dict_row) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT w.name, SUM(i.quantity) as total_items FROM inventory i JOIN warehouses w ON i.warehouse_id = w.id GROUP BY w.name")
            return cur.fetchall()

@app.get("/health")
def health(): return {"status": "ok"}
