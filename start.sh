#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "Starting backend..."
(cd backend && npm run dev) &
sleep 3
echo "Starting frontend..."
(cd frontend && npm run dev) &
echo "Backend:  http://localhost:3000"
echo "Frontend: http://localhost:5173"
