# 🖥️ Marquee Studio 95

[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-008080?style=flat-square&logo=github)](https://jonatadev.github.io/marquee-studio-95/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero%20(Vanilla%20Web)-000080?style=flat-square)](./script.js)
[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)](./LICENSE)

O **Marquee Studio 95** é uma aplicação web interativa que recria a experiência nostálgica dos **Protetores de Tela de Letreiro (Marquee) do Windows 95** combinada com um painel moderno de **Matriz de LED Pontilhada** (inspirado no *ledscroller.com*).

🔗 **Demo ao Vivo:** [https://jonatadev.github.io/marquee-studio-95/](https://jonatadev.github.io/marquee-studio-95/)

![Preview do Marquee Studio 95](./assets/preview.jpg)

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

## 🛠️ Tecnologias e APIs Nativas Utilizadas

O projeto foi construído com arquitetura **Zero-Dependency (Vanilla Web)** — não utiliza bibliotecas externas nem requer `npm install` ou etapa de build:

| Tecnologia / API Nativa | Papel no Projeto |
| :--- | :--- |
| **HTML5 Semântico** ([index.html](./index.html)) | Estrutura da área de trabalho do Windows 95, janela de propriedades, barra de tarefas, menu Iniciar, modal Sobre, monitor CRT e controles. |
| **CSS3 Avançado** ([style.css](./style.css)) | Recriação fiel do sistema de design do Windows 95 (bordas chanfradas 3D, barras de título em gradiente `#000080` → `#1084d0`) e efeito de **Scanlines CRT**. |
| **HTML5 Canvas 2D API** ([script.js](./script.js)) | Motor gráfico principal (`<canvas>`) com *Double Buffering* (`offCanvas` + canvas visível) para amostrar texto em matriz de LED em tempo real e exportar PNG. |
| **`requestAnimationFrame` + Delta Time (`dt`)** | Loop de renderização sincronizado com a taxa de atualização do monitor (60/120/144Hz), mantendo velocidade constante em qualquer tela. |
| **Fullscreen API** | Expande a tela do monitor CRT (`requestFullscreen()`) como protetor de tela real, com fallback automático para *pseudo-fullscreen*. |
| **Web Audio API** | Síntese procedural de cliques e bipes retrô diretamente no navegador, sem dependências ou arquivos de áudio. |
| **`URLSearchParams`, `localStorage` & Clipboard API** | Persistência local automática e geração de URLs compartilháveis copiadas para a área de transferência. |

---

## 📂 Estrutura de Arquivos

```text
marquee-studio-95/
├── .github/workflows/
│   └── pages.yml   # Deploy automático no GitHub Pages
├── assets/
│   └── preview.jpg # Screenshot de pré-visualização da interface
├── index.html      # Interface Windows 95, monitor CRT, modal Sobre e controles
├── style.css       # Tema visual Win95, scanlines CRT e responsividade
├── script.js       # Motor Canvas 2D, Web Audio API, localStorage e URL Share
├── LICENSE         # Licença MIT
└── README.md       # Documentação do projeto
```

---

## 🚀 Como Executar Localmente

1. **Abertura Direta:**
   Dê um duplo clique no arquivo `index.html` para abrir em qualquer navegador moderno.

2. **Via Servidor Local (Opcional):**
   ```bash
   python -m http.server 8080
   ```
   Acesse `http://localhost:8080` no navegador.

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
