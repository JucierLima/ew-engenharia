@echo off
echo Iniciando Backend EW Engenharia...
cd backend
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
