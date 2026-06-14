# Mai LocalPaste 📋⚡

O **Mai LocalPaste** é um aplicativo de sincronização em tempo real da área de transferência (clipboard) para dispositivos na mesma rede local (Wi-Fi/Ethernet). 

Construído sobre a plataforma **Electron**, **Vite** e **React** (TypeScript), o aplicativo apresenta uma interface moderna, inspirada na estética do macOS Sonoma e no design industrial Carbon, com suporte a arraste de janela personalizado e tema escuro obsidian premium.

---

## ✨ Recursos

* **Sincronização em Tempo Real**: Textos copiados em um computador são compartilhados instantaneamente com os dispositivos pareados na mesma rede local.
* **Autodescoberta (Bonjour/mDNS)**: Dispositivos na mesma rede Wi-Fi/Ethernet se encontram automaticamente, sem necessidade de configuração manual de IPs.
* **Conexão Segura com PIN**: Pareamento seguro e intuitivo de 6 dígitos para autorizar novos dispositivos.
* **Histórico de Sincronização**: Lista local com as últimas 20 áreas de transferência compartilhadas com opção de cópia rápida ou exclusão.
* **Visual Premium macOS**: Interface limpa com cantos arredondados, contrastes elegantes de borda e movimentação fluida da janela arrastável.
* **Configurações Flexíveis**: Edição do nome de exibição do dispositivo, porta TCP de comunicação, início automático com o sistema operacional e controle do histórico local.

---

## 🛠️ Tecnologias Utilizadas

- **Core**: Electron, React, TypeScript
- **Bundler**: electron-vite, Vite
- **Networking**: WebSockets (`ws`), Bonjour/mDNS (`bonjour-service`)
- **Estilização**: CSS Modules & CSS Variables (Design System)

---

## 🚀 Como Executar

### Pré-requisitos
- Node.js (versão 18 ou superior)
- npm (ou yarn)

### Instalação de Dependências
Instale os pacotes necessários executando o comando abaixo na raiz do projeto:
```bash
npm install
```

### Modo de Desenvolvimento
Inicie o aplicativo em modo de desenvolvimento para testar o código localmente:
```bash
npm run dev
```

### Checagem de Tipos e Build
Para compilar a aplicação para produção e empacotar:
```bash
# Executa checagem de tipos TypeScript
npm run typecheck

# Compila o frontend e os scripts do Electron
npm run build
```

### Empacotamento (Gerar Instaladores)
Você pode gerar o executável/instalador correspondente ao seu sistema operacional:
```bash
# Para macOS (Gera arquivo .dmg na pasta release)
npm run build:mac

# Para Windows (Gera instalador NSIS na pasta release)
npm run build:win

# Para Linux (Gera AppImage na pasta release)
npm run build:linux
```

---

## 🎨 Design System

O estilo da aplicação segue a especificação contida em `design_system.md`:
* **Fundo Principal (Obsidiana)**: `#0A0A0C`
* **Barra Lateral (Grafite Escuro)**: `#121215`
* **Cartões e Itens**: `#18181F`
- As variáveis globais estão definidas centralizadamente no arquivo [index.css](file:///Users/felipemaifredo/dev/macos-mai-copypast-electron-app/src/renderer/index.css).
