# PhUI — Windows build starter

Este projeto transforma o protótipo HTML do PhUI em um aplicativo Electron para teste de compatibilidade.

## Como compilar usando somente o POCO F7

1. Extraia este ZIP no celular.
2. Crie um repositório no GitHub (o repositório pode ser público para aproveitar os minutos gratuitos padrão de Actions).
3. Envie todos os arquivos e pastas deste projeto para a raiz do repositório, preservando `.github/workflows/build-windows.yml`.
4. Abra a aba **Actions** do repositório.
5. Execute **Build PhUI for Windows** com **Run workflow** (ou envie um commit para `main`).
6. Quando terminar, abra a execução concluída e baixe o artefato **PhUI-Windows-x64**.
7. Extraia o artefato e teste o `.exe` no GameHub.

## Diagnóstico

O aplicativo grava eventos básicos em `phui-diagnostics.log`, dentro da pasta de dados do usuário do Electron. Isso é logging local, não um agente de IA autônomo.

## Limitações desta versão

- O Explorador ainda é uma demonstração; não acessa o armazenamento Android.
- Phoenix Watcher registra alguns erros do processo; não monitora o GameHub externamente.
- Phoenix Repair ainda não corrige código automaticamente.
- O executável x64 é um alvo inicial. A compatibilidade com a camada Wine/Proton do GameHub precisa ser testada no aparelho.
- Não use credenciais, senhas ou chaves privadas no repositório.
