# Izing React

Plataforma de atendimento multicanal (WhatsApp, Hub, campanhas, chat interno, etc.).

## Estrutura

| Pasta | Descrição |
|-------|-----------|
| `backend/` | API Node.js + Sequelize + Socket.io |
| `frontend-react/` | Interface web (React) |
| `docs/` | Guias de instalação |

> O frontend Vue/Quasar (`frontend/`) foi removido. Use apenas `frontend-react/`.

## Infraestrutura (Docker)

PostgreSQL, Redis e RabbitMQ rodam em Docker. Backend e frontend rodam nativamente (PM2/Node).

```bash
docker compose --env-file backend/.env -f docker-compose.infra.yml up -d
```

Configure senhas únicas em `backend/.env` para `POSTGRES_PASSWORD`, `IO_REDIS_PASSWORD` e `RABBITMQ_DEFAULT_PASS`. As portas da infraestrutura ficam disponíveis apenas em localhost; painéis administrativos devem ser acessados por túnel SSH.

As imagens configuradas usam PostgreSQL 16 e RabbitMQ 4.4. Em instalações existentes, valide a versão e o caminho dos dados antes de executar o Compose; a troca de imagem não substitui uma migração de versão principal.

Ver guias completos em `docs/INSTALL_VPS_UBUNTU_20_22.md` e `docs/INSTALL_LOCALHOST_WINDOWS.md`.

## Desenvolvimento local

```bash
bash start-dev.sh
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- **Primeira instalação:** abra o frontend — cadastre empresa, usuário **Super** (SaaS) e **Admin** (atendimento) em `/primeiro-acesso`
- **Já configurado:** faça login com o e-mail e senha criados no primeiro acesso

## Produção

- Frontend: `frontend-react/` — build com `npm run build` ou imagem Docker `izingopenio/izingopenio-frontend:latest`
- Backend: `backend/` — ver `docs/INSTALL_VPS_UBUNTU_20_22.md`
