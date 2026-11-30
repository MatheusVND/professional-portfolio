# Portfólio profissional de Matheus Godoi

Portfólio em português que reúne trajetória, projetos, competências e eventos. O site é estático e usa React, TypeScript, Vite, CSS e conteúdo validado com Zod.

## Desenvolvimento local

Use Node.js 24 LTS (24.15 ou posterior) e npm 11 ou posterior. No PowerShell, execute na pasta do portfólio:

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run dev
```

Abra o endereço impresso pelo Vite. Em outros terminais, use npm no lugar de npm.cmd.

```powershell
npm.cmd run verify
npm.cmd run security:dependencies
npx.cmd --no-install playwright install chromium firefox webkit
npm.cmd run test:e2e
npm.cmd run test:performance
```

O Playwright testa a versão gerada em dist. Em Windows com Chrome ou Edge instalado, defina PORTFOLIO_BROWSER como chrome ou msedge antes de executar test:e2e.

## Documentação

- [Arquitetura e pesquisa](docs/ARCHITECTURE.md)
- [Segurança e privacidade](docs/SECURITY.md)
- [GitHub Pages e publicação](docs/DEPLOYMENT.md)
- [Manutenção, personalização e recuperação](docs/MAINTENANCE.md)
- [Histórico de mudanças](docs/CHANGELOG.md)
- [Instruções para agentes](AGENTS.md)

As informações acadêmicas e profissionais estão em src/data. Leia as regras de revisão antes de incluir mídia, novos links ou alterações de conteúdo.
