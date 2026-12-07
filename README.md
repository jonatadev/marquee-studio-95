# 🖥️ Marquee Studio 95 — Documentação do Projeto

O **Marquee Studio 95** é uma aplicação web interativa que recria a experiência nostálgica dos **Protetores de Tela de Letreiro (Marquee) do Windows 95** combinada com um painel moderno de **Matriz de LED Pontilhada** (inspirado no *ledscroller.com*).

O projeto permite digitar o nome de uma empresa, avisos ou frases personalizadas e exibi-las em tempo real em um monitor CRT virtual ou em **Modo Protetor de Tela (Tela Cheia)**.

---

## 🛠️ Tecnologias, APIs e "Libs" Utilizadas

O projeto foi construído com arquitetura **Zero-Dependency (Vanilla Web)** — ou seja, **não utiliza bibliotecas externas pesadas** (como React, jQuery, Three.js ou Tailwind) nem requer `npm install` ou compiladores. Toda a renderização gráfica e a interface Windows 95 foram feitas utilizando **APIs nativas do navegador**:

| Tecnologia / API Nativa | Papel no Projeto |
| :--- | :--- |
| **HTML5 Semântico** ([index.html](file:///e:/Imagens/CodeSignal/CV/Google%20Antigravity/marquee/index.html)) | Estrutura da área de trabalho do Windows 95, janela de propriedades, barra de tarefas, menu Iniciar, monitor CRT e controles de formulário. |
| **CSS3 Avançado** ([style.css](file:///e:/Imagens/CodeSignal/CV/Google%20Antigravity/marquee/style.css)) | Recriação fiel do sistema de design do Windows 95 (bordas chanfradas 3D com `box-shadow` e `border-color`, botões táteis, barras de título em gradiente `#000080` → `#1084d0`) e efeito de **Scanlines CRT** com gradientes radiais e lineares sobrepostos. |
| **HTML5 Canvas 2D API** ([script.js](file:///e:/Imagens/CodeSignal/CV/Google%20Antigravity/marquee/script.js)) | Motor gráfico principal (`<canvas>`). Utiliza *Double Buffering* (um canvas oculto na memória `offCanvas` + o canvas principal visível) para converter fontes tipográficas em uma matriz de pontos de LED em tempo real. |
| **`requestAnimationFrame` API** | Loop de renderização sincronizado com a taxa de atualização do monitor (60 FPS), com cálculo de *Delta Time (`dt`)* para manter a velocidade constante em qualquer tela. |
| **Fullscreen API** | Permite expandir apenas a moldura da tela do monitor CRT (`requestFullscreen()`) para funcionar como um verdadeiro protetor de tela em tela cheia, com fallback automático para *pseudo-fullscreen* via CSS. |
| **`URLSearchParams` & Clipboard API** | Serializa todas as configurações atuais (frase, modo, cores, velocidade, tamanho, direção e efeito RGB) diretamente na URL (`?t=...&m=led...`) e copia o link para a área de transferência com `navigator.clipboard.writeText()`. |

---

## ⚙️ Como Funciona a Arquitetura de Renderização

O arquivo [script.js](file:///e:/Imagens/CodeSignal/CV/Google%20Antigravity/marquee/script.js) possui três motores de desenho independentes dentro do loop principal:

### 1. Modo Painel Matriz de LED (`renderLedMatrix`)
Para reproduzir o efeito autêntico do `ledscroller.com`:
1. **Amostragem Offscreen:** O texto é desenhado primeiro em um `<canvas>` invisível de baixa resolução (`offCanvas`), onde cada pixel equivale a 1 lâmpada de LED.
2. **Leitura de Pixels (`getImageData`):** O código lê a matriz de bytes RGBA do canvas invisível para saber exatamente quais pontos da grade estão acesos (`canal R > 90`) ou apagados.
3. **Desenho Otimizado em Lote (`beginPath`):**
   - Primeiro, todos os LEDs **apagados** são desenhados de uma só vez com uma cor levemente misturada entre a cor de fundo e a cor do LED (`getUnlitLedColor`), simulando a presença física da grade eletrônica.
   - Em seguida, todos os LEDs **acesos** são desenhados no formato escolhido (**Redondo**, **Quadrado** ou **Diamante**), aplicando brilho neon (`shadowBlur`) e um ponto central branco reflexivo (especular) para dar realismo luminoso.

### 2. Modo Letreiro Clássico Windows 95 (`renderWin95Classic`)
Recria o protetor de tela * Letreiro (Marquee)* original do Windows 95:
- Renderiza a fonte escolhida (*Arial Black*, *Times New Roman*, *Courier New*, *Comic Sans MS* ou *Tahoma*) em alta definição.
- Desenha camadas sucessivas de sombra sólida deslocadas em `X + d` e `Y + d` para criar o relevo 3D clássico dos anos 90.
- Permite movimento vertical **Centralizado**, **Quicando (estilo DVD/Screensaver)** ou **Ondulando (Senoide)**.

### 3. Modo Windows 95 3D + Estrelas (`3d-pipes` / Starfield)
Combina dois clássicos do Windows 95 (*Campo de Estrelas* + *Texto 3D*):
- **Projeção 3D de Estrelas (`drawWin95Starfield`):** Gerencia 85 estrelas com coordenadas `(x, y, z)` projetadas em perspectiva 2D (`sx = cx + (x / z) * 400`), aproximando-se da tela continuamente.
- **Extrusão 3D por Caractere:** Cada letra da frase é renderizada individualmente sobre uma onda senoidal (`Math.sin`), recebendo camadas traseiras mais escuras (`shadeHexColor`) para criar volume tridimensional.

---

## 📂 Estrutura de Arquivos

```text
marquee/
├── index.html   # Interface Windows 95, monitor CRT e controles do usuário
├── style.css    # Tema visual Win95, scanlines CRT e responsividade
├── script.js    # Motor Canvas 2D (LED Matrix, Win95 Classic, 3D Starfield, URL Share)
└── README.md    # Documentação técnica do projeto
```

---

## 🚀 Como Executar o Projeto

Como o projeto utiliza apenas tecnologias nativas do navegador, você pode executá-lo de duas formas:

1. **Abertura Direta:**
   Basta dar um duplo clique no arquivo `index.html` para abri-lo em qualquer navegador moderno (Chrome, Edge, Firefox, Safari).

2. **Via Servidor Local (Opcional):**
   ```bash
   python -m http.server 8080
   ```
   E acessar `http://localhost:8080` no navegador.

---

## ⌨️ Atalhos e Recursos Rápidos
- **Duplo clique na tela do monitor CRT** ou tecla **`F11`**: Ativa/desativa o modo Protetor de Tela em Tela Cheia.
- **Tecla `ESC`**: Sai do modo Tela Cheia.
- **Botão "Copiar Link com Frase"**: Gera um link compartilhável com a frase e todas as cores/efeitos configurados.
