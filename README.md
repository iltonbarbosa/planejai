# 💰 PlaneJAI - Educador Financeiro Inteligente

Uma aplicação React + TypeScript que ajuda usuários a planejarem suas metas financeiras com suporte a IA generativa (Google Gemini).

## 🎯 Objetivo

Planejai é um **educador financeiro inteligente** que:
- Coleta dados financeiros do usuário (renda, despesas, dívidas)
- Calcula a economia mensal disponível para atingir metas
- Gera **insights personalizados com IA** sobre planejamento financeiro
- Armazena histórico de simulações para consulta futura

## ✨ Funcionalidades

✅ **Formulário Multi-Step** - Coleta dados financeiros de forma intuitiva
✅ **Cálculos Automáticos** - Calcula economia mensal necessária
✅ **Insights com IA** - Google Gemini gera recomendações personalizadas
✅ **Chat Conversacional com IA** - Permite fazer perguntas sobre a simulação e receber respostas claras
✅ **Histórico de Simulações** - Lista todas as simulações criadas
✅ **Persistência Local** - Dados e conversas salvos em localStorage
✅ **Mock Automático de IA** - Funciona mesmo sem cota da API

## 🚀 Como Usar

### Instalação

```bash
npm install
```

### Configuração da IA (Opcional)

1. Acesse [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Crie uma chave de API
3. Crie arquivo `.env.local` na raiz do projeto:

```env
VITE_GEMINI_API_KEY=sua_chave_aqui
VITE_GEMINI_MODEL=gemini-2.0-flash
```

### Executar Aplicação

```bash
npm run dev
```

Acesse `http://localhost:5173/`

## 📖 Fluxo Principal

1. **Página Inicial** (`/`) - Formulário de dados financeiros
2. **Página de Resultados** (`/resultado/:id`) - Insights e análise
3. **Histórico** (`/historico`) - Lista de todas as simulações

## 🤖 Integração com IA - Mock Automático

### Como Funciona

A aplicação implementa um **fallback automático** para quando a cota da API esgota:

- ✅ Se houver cota disponível → Usa **IA real** (Google Gemini)
- ⚠️ Se erro 429 (cota esgotada) → Usa **dados simulados** (mock)
- ✅ Nenhum erro é mostrado ao usuário
- ✅ Funciona perfeitamente para desenvolvimento e aprendizado

### Por Que Mock?

A cota **gratuita** do Google Gemini é limitada:
- 15 requisições/minuto (Free Tier)
- Reseta a cada 24 horas
- Insuficiente para testes múltiplos

O mock permite **continuar desenvolvendo** sem interrupções!

### Usando IA Real (Produção)

Para usar IA real em produção, configure um **plano pago**:

1. [Google Cloud Console](https://console.cloud.google.com/)
2. Habilite "Generative Language API" com billing
3. Quota aumenta para ~600 req/minuto
4. Custo: ~$0.01-$0.10 por 1M tokens

## 🛠️ Stack Tecnológico

- **Frontend:** React 19 + TypeScript
- **Build:** Vite
- **Styling:** Tailwind CSS + Lucide Icons
- **Roteamento:** React Router v7
- **IA:** Google Generative AI (Gemini)
- **Testes:** Vitest
- **Linting:** ESLint

## 📁 Estrutura de Pastas

```
src/
├── components/         # Componentes React reutilizáveis
│   ├── features/       # Componentes específicos da aplicação
│   ├── layout/         # Componentes de layout
│   └── shared/         # Componentes compartilhados
├── pages/              # Páginas da aplicação
├── hooks/              # Custom Hooks
├── services/           # Serviços (IA, HTTP, etc)
├── data/               # Dados e configurações
├── utils/              # Utilitários
├── context/            # Contextos React
└── styles/             # Estilos globais
```

## 🧪 Scripts Disponíveis

```bash
npm run dev       # Inicia servidor de desenvolvimento
npm run build     # Faz build para produção
npm run preview   # Preview do build
npm run test      # Executa testes
npm run lint      # Verifica linting
npm run format    # Formata código
```

## 📝 Melhorias Implementadas

### 1. **Rota /historico Completa** ✨

**Adicionado:**
- Listagem de todas as simulações salvas
- Cards com resumo da meta
- Links para ver detalhes de cada simulação
- Mensagem quando nenhuma simulação existe

**Arquivos modificados:**
- `src/hooks/useSimulationStorage.tsx` - Adicionado `getAllSimulations()`
- `src/pages/SimulationHistoryPage.tsx` - Página criada
- `src/router.tsx` - Rota conectada

### 2. **Chat Conversacional com IA** 💬

**Adicionado:**
- Campo de texto para o usuário enviar perguntas sobre a simulação
- Respostas claras e objetivas da IA com base nos dados da simulação
- Histórico de perguntas e respostas exibido na tela
- Rolagem automática para a última mensagem
- Feedback de carregamento e erro para o usuário
- Persistência do histórico em `localStorage`

**Arquivos modificados:**
- `src/components/features/SimulationResults/AIInsightCardProps.tsx` - Interface do chat
- `src/services/aiService.ts` - Geração de respostas conversacionais e fallback
- `src/data/simulation.ts` - Estrutura para salvar o histórico da conversa

### 3. **Mock Automático de IA** 🤖

**Adicionado:**
- Fallback automático quando cota 429
- Respostas simuladas realistas
- Sem erros vistos pelo usuário
- Console log informativo

**Benefícios:**
- Desenvolvimento contínuo sem limites
- Testes ilimitados
- Perfeito para portfolio/desafios

**Arquivos modificados:**
- `src/services/aiService.ts` - Mock implementado

## 📚 Aprendizados Principais

Este projeto demonstra:
- ✅ Integração com APIs externas (Google Gemini)
- ✅ Gerenciamento de estado com React Hooks
- ✅ Persistência de dados com localStorage
- ✅ Routing com React Router
- ✅ TypeScript em aplicação real
- ✅ Design responsivo com Tailwind
- ✅ Tratamento de erros e fallbacks

## 🔗 Referências

- [Google Generative AI](https://ai.google.dev/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite](https://vitejs.dev/)
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
