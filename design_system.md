# LocalPaste Design System

Este documento define as diretrizes de design, a paleta de cores, a tipografia e as regras de estilização para o **LocalPaste**, garantindo consistência visual e de UX em todas as plataformas (macOS, Windows, Linux).

---

## 1. Tema Visual: Escuro Moderno (macOS / Carbon)

O layout é inspirado na estética nativa do macOS Sonoma/Sequoia e na sobriedade industrial da IBM Carbon Design, com foco em alto contraste, legibilidade, cantos arredondados suaves e detalhes minimalistas.

### Paleta de Cores (Tokens CSS)

As cores devem ser implementadas usando variáveis CSS no escopo `:root`.

```css
:root {
  /* Backgrounds */
  --bg-primary: #121212;      /* Fundo da janela principal (Preto profundo) */
  --bg-sidebar: #1C1C1E;      /* Fundo da barra lateral esquerda */
  --bg-card: #2C2C2E;         /* Fundo de cartões, listas e itens de histórico */
  --bg-input: #3A3A3C;        /* Fundo de inputs e caixas de texto */

  /* Borders & Dividers */
  --border-subtle: #2C2C2E;   /* Bordas discretas */
  --border-active: #48484A;   /* Bordas de foco ou elementos ativos */

  /* Accents & Status */
  --accent-primary: #0A84FF;  /* Azul macOS para botões principais, seleções e pareamento */
  --accent-hover: #0070E3;    /* Azul para estados hover */
  --accent-success: #30D158;  /* Verde para dispositivo online/conectado */
  --accent-warning: #FF9F0A;  /* Laranja para status pendente ou aguardando PIN */
  --accent-danger: #FF453A;   /* Vermelho para erros, exclusões e desconexão */

  /* Typography */
  --text-primary: #FFFFFF;    /* Texto principal de alto contraste */
  --text-secondary: #AEAEB2;  /* Texto secundário (descrições, timestamps) */
  --text-muted: #8E8E93;      /* Texto desabilitado ou marca d'água */
  
  /* Radii & Shadows */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.4);
}
```

---

## 2. Tipografia

Utiliza fontes nativas do sistema operacional para manter o aspecto leve e integrado:

*   **macOS**: `-apple-system`, `BlinkMacSystemFont`, `San Francisco`, `Helvetica Neue`
*   **Windows / Linux**: `Segoe UI`, `Roboto`, `Helvetica Neue`, `Arial`, `sans-serif`
*   **Tamanhos de Fonte**:
    *   Título da Janela / Destaques: `16px` (semibold)
    *   Subtítulos / Títulos de Cartão: `14px` (medium)
    *   Corpo / Texto da Área de Transferência: `13px` (regular)
    *   Metadados (Timestamps, IP, IDs): `11px` (regular, mono-espaçado se aplicável para IPs)

---

## 3. Estrutura do Layout

O aplicativo possui uma tela de janela única dividida em duas colunas principais:

1.  **Barra Lateral Esquerda (Sidebar)**:
    *   Largura fixa de `220px`.
    *   Fundo ligeiramente mais claro que a janela (`--bg-sidebar`).
    *   Exibe o nome e status local do próprio dispositivo.
    *   Menu de navegação com três abas:
        *   **Dispositivos** (ícone + texto)
        *   **Histórico** (ícone + texto)
        *   **Configurações** (ícone + texto)
2.  **Painel de Conteúdo Principal (Main Content)**:
    *   Fundo escuro profundo (`--bg-primary`).
    *   Preenche o restante da tela.
    *   Rolagem vertical com scrollbar customizada e discreta.

---

## 4. Componentes e Estados Visuais

### Botões (`.button`)
*   **Primário**: Fundo `--accent-primary`, texto branco. Transição suave (`0.2s ease`).
*   **Secundário**: Fundo `--bg-input`, borda discreta, hover mais claro.
*   **Perigo**: Fundo `--accent-danger`, para exclusão de histórico ou remoção de pareamento.
*   **Foco / Foco de Acessibilidade**: `outline: 2px solid var(--accent-primary)`.

### Cartões (`.card`)
*   Usados na lista de dispositivos e histórico.
*   Borda `--border-subtle`, cantos `--radius-md`, fundo `--bg-card`.
*   Feedback tátil no hover: brilho de borda e sombra discreta.

### Micro-interações
*   **Hover**: Transição suave de opacidade e cores de fundo em `150ms`.
*   **Clique**: Efeito ativo diminuindo levemente a escala (`transform: scale(0.98)`).
*   **Copiar**: Feedback visual imediato ao copiar um item do histórico (mudança temporária do ícone ou etiqueta "Copiado!").

---

## 5. Implementação CSS Modules

Toda estilização deve seguir a **Regra Global 7** (uso de CSS Modules).

*   Cada componente React possui seu próprio arquivo `.module.css` adjacente.
*   Nomes de classes devem ser escritos em *camelCase*.
*   Exemplo de estrutura:
    *   `src/renderer/ui/Components/DeviceCard/DeviceCard.tsx`
    *   `src/renderer/ui/Components/DeviceCard/DeviceCard.module.css`

---

## 6. Acessibilidade e Padrões Finais
*   Todo elemento clicável interativo deve possuir `cursor: pointer`.
*   Uso de elementos semânticos HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<aside>`).
*   IDs únicos para todos os campos interativos e botões para possibilitar automação e testes estáveis.
