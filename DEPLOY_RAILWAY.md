# Deploy no Railway — Jogaê 3.1

Este pacote já está configurado para subir no Railway com **Node.js 24 LTS**, build automático do Vite, healthcheck em `/health` e proteção contra perda de dados.

## Variáveis recomendadas no Railway
- `DB_PATH=/data/jogae.sqlite` (conectado a um Railway Volume montado em `/data`)
- `STORE_MODE=demo` (opcional: ativa a loja de fichas de teste mesmo em produção; omita ou use `off` para desativar)
- `PUBLIC_ORIGIN=https://SEU-DOMINIO.up.railway.app` (defina após gerar o domínio público no Railway)
