# Sistema de Agendamento - Dr. Jorge Figueiredo Jr.

Sistema standalone de agendamento de reuniões para o Juiz Magistrado Dr. Jorge Figueiredo Junior.

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling com design legal-tech
- **Framer Motion** - Animações suaves
- **React Hook Form + Zod** - Formulários e validação
- **Lucide React** - Ícones modernos

## 📦 Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
```bash
cp .env.local.example .env.local
```

Edite `.env.local` com suas credenciais.

## 🏃 Executar em Desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

## 🎨 Design

O sistema utiliza uma paleta de cores profissional para área jurídica:
- **Navy Blue** (#1a2332) - Cor principal
- **Gold** (#d97706) - Destaques e CTAs
- **Glassmorphism** - Efeitos modernos de vidro

## 📁 Estrutura do Projeto

```
agendamento-juiz/
├── app/
│   ├── layout.tsx          # Layout principal
│   ├── page.tsx             # Homepage
│   ├── globals.css          # Estilos globais
│   ├── api/                 # API Routes (próxima etapa)
│   └── admin/               # Dashboard admin (próxima etapa)
├── components/              # Componentes reutilizáveis
├── lib/                     # Utilitários e helpers
└── public/                  # Arquivos estáticos
```

## 🔜 Próximas Etapas

- [ ] Implementar formulário multi-etapas
- [ ] Integração Google Calendar API
- [ ] Sistema de emails
- [ ] Admin dashboard
- [ ] Database (PostgreSQL)

## 📝 Licença

Sistema proprietário - Dr. Jorge Figueiredo Jr.
