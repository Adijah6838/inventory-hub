# Inventory Hub: Distributed Supply Chain System

A scalable, microservice-based inventory management platform built with React, Node.js, Python, and PostgreSQL.

## 🏗 Architecture
This project uses a polyglot microservices architecture:
- **Frontend**: React + TypeScript + Recharts (Port `5181`)
- **Backend API**: Node.js + Express (Port `8004`)
- **Analytics Service**: Python + FastAPI (Port `8005`)
- **Database**: PostgreSQL (Port `5446`)

## ✨ Core Features
1. **Concurrency Control**: Uses PostgreSQL `SELECT ... FOR UPDATE` transactions to guarantee that two simultaneous stock transfers cannot cause negative inventory.
2. **Audit Logging**: Every successful inventory movement is recorded in the `audit_logs` table for complete traceability.
3. **Dynamic Analytics**: The Python microservice calculates live warehouse valuations and serves them to the React dashboard.
4. **Dockerized**: The entire stack (DB, API, Analytics, Frontend) spins up with a single command.

## 🚀 How to Run

1. Start the entire stack:
   ```bash
   docker compose up -d --build