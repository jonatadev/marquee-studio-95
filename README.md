# 🖥️ Marquee Studio 95

[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-008080?style=flat-square&logo=github)](https://jonatadev.github.io/marquee-studio-95/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](./tsconfig.json)
[![Zero Runtime Deps](https://img.shields.io/badge/runtime%20deps-zero-000080?style=flat-square)](./package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)](./LICENSE)

O **Marquee Studio 95** é uma aplicação web interativa que recria a experiência nostálgica dos **Protetores de Tela de Letreiro (Marquee) do Windows 95** combinada com um painel moderno de **Matriz de LED Pontilhada** (inspirado no *ledscroller.com*).

🔗 **Demo ao Vivo:** [https://jonatadev.github.io/marquee-studio-95/](https://jonatadev.github.io/marquee-studio-95/)

![Preview do Marquee Studio 95](./public/assets/banner.jpg)

O projeto permite digitar o nome de uma empresa, avisos ou frases personalizadas e exibi-las em tempo real em um monitor CRT virtual ou em **Modo Protetor de Tela (Tela Cheia)**, além de exportar imagens PNG e compartilhar links com toda a configuração embutida na URL.

---

## ✨ Recursos Principais

- **3 Motores de Renderização em Canvas 2D:**
  - **Painel Matriz de LED:** pontos redondos, quadrados ou diamante com brilho neon, núcleo especular e densidade ajustável.
  - **Letreiro Clássico Windows 95:** fontes retrô com sombra 3D sólida e movimentos centralizado, quicando (estilo DVD) ou ondulando.
  - **Windows 95 3D + Estrelas:** campo de estrelas em perspectiva 3D com extrusão por caractere em onda senoidal.
- **Interface Windows 95 Interativa:** barra de título com minimizar/maximizar/restaurar, barra de tarefas funcional com relógio em tempo real, menu Iniciar e diálogo **Sobre**.
- **Persistência Automática (`localStorage`):** suas configurações ficam salvas no navegador (enquanto links compartilhados via URL mantêm prioridade).
- **Links Compartilháveis Completos:** serializa frase, modo, cores, velocidade, tamanho, direção, formato do LED, fonte e efeitos na URL.
- **Exportação PNG em 1 Clique:** baixe um snapshot instantâneo do letreiro (`📸 Baixar PNG`).
- **Efeitos Sonoros Retrô (Web Audio API):** cliques táteis e bipes sintetizados sem nenhum arquivo externo, com botão de ligar/desligar (`🔊`/`🔇`) na bandeja do sistema.

---

## 🛠️ Arquitetura e Tecnologias

Construído com **TypeScript estrito** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), **Vite** para build otimizado e **Vitest** para testes unitários — mantendo **zero dependências de runtime** no bundle entregue ao navegador:

| Camada / API | Papel no Projeto |
| :--- | :--- |
| **TypeScript Estrito** ([tsconfig.json](./tsconfig.json)) | Contratos de domínio (`DisplayMode`, `DotShape`, `MarqueeState`), utilitários puros e consultas DOM tipadas. |
| **HTML5 Canvas 2D API** ([src/renderers/](./src/renderers)) | Motores gráficos isolados (`ledMatrix.ts`, `win95Classic.ts`, `starfield.ts`) com *Double Buffering* e Delta Time (`dt`). |
| **Estado & Persistência** ([src/state/](./src/state)) | Store centralizado, `localStorage` e parser/serializador validado de `URLSearchParams`. |
| **Serviços Nativos** ([src/services/](./src/services)) | Web Audio API (`audio.ts`), Fullscreen API (`fullscreen.ts`) e exportação PNG (`exportPng.ts`). |
| **UI Windows 95** ([src/ui/](./src/ui) & [src/styles/main.css](./src/styles/main.css)) | Gerenciamento da janela Win95, controles de formulário, relógio da bandeja e scanlines CRT. |

---

## 📂 Estrutura de Arquivos

```text
marquee-studio-95/
├── .github/workflows/
│   └── pages.yml         # CI/CD: typecheck, testes, build Vite e deploy no GitHub Pages
├── public/assets/
│   └── banner.jpg        # Banner de pré-visualização e Open Graph
├── src/
│   ├── main.ts           # Entrypoint, loop principal (rAF) e coordenação
│   ├── types/
│   │   └── marquee.ts    # Tipos de domínio e contratos de estado
│   ├── state/
│   │   ├── store.ts      # Estado padrão e helpers
│   │   ├── storage.ts    # Persistência em localStorage
│   │   └── urlParams.ts  # Serialização e validação de URLSearchParams
│   ├── renderers/
│   │   ├── ledMatrix.ts  # Motor Matriz de LED (offscreen canvas)
│   │   ├── win95Classic.ts # Motor Clássico Win95 e Texto 3D Wave
│   │   └── starfield.ts  # Campo de estrelas 3D em perspectiva
│   ├── services/
│   │   ├── audio.ts      # Sintetizador retrô (Web Audio API)
│   │   ├── fullscreen.ts # Fullscreen API + fallback pseudo-fullscreen
│   │   └── exportPng.ts  # Exportação de snapshot PNG
│   ├── ui/
│   │   ├── controls.ts   # Controles de formulário e atalhos de teclado
│   │   ├── windowManager.ts # Janela Win95, taskbar, menu Iniciar e modal Sobre
│   │   └── clock.ts      # Relógio da bandeja do sistema
│   ├── utils/
│   │   ├── color.ts      # Funções puras de cor e validação hex
│   │   └── dom.ts        # Helpers tipados de DOM
│   └── styles/
│       └── main.css      # Tema visual Win95, scanlines CRT e responsividade
├── tests/
│   ├── color.test.ts     # Testes unitários de utilitários de cor
│   └── urlParams.test.ts # Testes unitários de serialização/validação de URL
├── index.html            # Shell HTML5 semântico e metadados SEO/OG
├── package.json          # Scripts dev/build/typecheck/test
├── tsconfig.json         # Configuração TypeScript estrita
├── vite.config.ts        # Configuração Vite (base GitHub Pages)
├── LICENSE               # Licença MIT
└── README.md             # Documentação do projeto
```

---

## 🚀 Como Executar Localmente

Pré-requisito: **Node.js 20+**.

```bash
# 1. Instalar dependências de desenvolvimento (TypeScript, Vite e Vitest)
npm install

# 2. Rodar em modo desenvolvimento com HMR
npm run dev

# 3. Validar tipagem estrita e executar testes unitários
npm run typecheck
npm test

# 4. Gerar build de produção (dist/)
npm run build
```

---

## ⌨️ Atalhos e Recursos Rápidos

- **`F11`** ou **Duplo clique na tela do monitor CRT**: Ativa/desativa o modo Protetor de Tela em Tela Cheia.
- **`Espaço`**: Pausa ou continua a animação (quando não estiver digitando).
- **`ESC`**: Sai do modo Tela Cheia ou fecha diálogos abertos.
- **Botão "Copiar Link com Frase"**: Gera um link compartilhável com toda a configuração atual.
- **Botão "Baixar PNG"**: Salva a imagem atual do painel diretamente no seu dispositivo.

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [LICENSE](./LICENSE) para mais informações.
