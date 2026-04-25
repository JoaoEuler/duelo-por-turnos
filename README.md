# ⚔️ Duelo por Turnos

Jogo de batalha por turnos (Player vs Bot) desenvolvido como projeto de portfólio fullstack.

## 🎮 Demonstração

> Player escolhe uma classe, enfrenta um bot em batalha por turnos, e o resultado é salvo no ranking global.

### Funcionalidades
- 3 classes jogáveis: Cavaleiro, Arqueiro e Espadachim
- Sistema de batalha por turnos com ataque, defesa e habilidade especial
- Bot com IA baseada em regras (reage ao HP, usa especiais estrategicamente)
- Ranking persistido em banco de dados
- Pixel art dos personagens feita em SVG
- Efeitos sonoros e música tema gerados via Web Audio API (sem assets externos)
- Reset de dados via endpoint administrativo

---

## 🛠️ Stack

### Backend
- Node.js + TypeScript
- Express
- Prisma ORM
- SQLite

### Frontend
- Next.js 16 + TypeScript
- Tailwind CSS
- Zustand (gerenciamento de estado)

---

## 🚀 Como rodar localmente

### Pré-requisitos
- Node.js 20.19+
- npm

### Backend

```bash
cd back
npm install
npx prisma migrate dev --name init
npm run dev
```

O servidor sobe em `http://localhost:3333`.

### Frontend

```bash
cd front
npm install
npm run dev
```

A aplicação sobe em `http://localhost:3000`.

> **Atenção:** se estiver acessando pelo IP da rede local em vez de `localhost`, atualize `BASE_URL` em `front/services/api.ts` e `allowedDevOrigins` em `front/next.config.ts` com o IP correto.

---

## 📡 API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/v1/players` | Cria ou recupera jogador por nome |
| `GET` | `/api/v1/players/ranking` | Lista top 10 jogadores |
| `POST` | `/api/v1/battles` | Inicia nova batalha |
| `POST` | `/api/v1/battles/:id/turn` | Executa um turno |
| `DELETE` | `/api/v1/admin/reset` | Reseta todos os dados do banco |

---

## 🧠 Decisões técnicas

### Estado da batalha em memória (Map)
O estado vivo de uma batalha (HP, MP, turno atual) é mantido em um `Map` em memória no backend. Apenas o resultado final e o histórico de turnos são persistidos no banco. Isso evita leituras/escritas desnecessárias a cada turno.

### Funções puras para cálculo de dano
Toda a matemática de combate (`calcDamage`, `buildAttackResult`, etc.) vive em `utils/combat.ts` como funções puras — sem efeitos colaterais, sem acesso ao banco. Isso facilita testes e manutenção.

### Sons e música sem assets externos
Todos os efeitos sonoros e a música tema são gerados em tempo real via Web Audio API. Zero arquivos de áudio, zero dependências externas.

### Pixel art em SVG
Os sprites dos personagens são SVGs com `<rect>` pixel a pixel. Funcionam em qualquer resolução, sem blur, e não dependem de imagens externas.