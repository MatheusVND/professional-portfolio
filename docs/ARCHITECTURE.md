# Arquitetura

## Escopo

O site apresenta projetos e trajetória a recrutadores. O conteúdo é entregue em uma única página, com navegação por âncoras. A navegação, o tema e o currículo usam recursos locais do navegador. A compilação produz arquivos estáticos em dist.

## Decisões

| Camada          | Escolha e motivo                                                                                                                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Interface       | React organiza seções e componentes reutilizáveis. TypeScript verifica a compatibilidade dos dados da interface.                                                                                                               |
| Compilação      | Vite entrega arquivos versionados por hash e resolve o caminho base do site de projeto.                                                                                                                                        |
| Estilo          | CSS com variáveis governa os dois temas. Grid e breakpoints ajustam as seções ao espaço. A arte da abertura usa CSS e as iniciais do perfil.                                                                                   |
| Fontes e ícones | Space Grotesk é servida junto do site sob SIL Open Font License. Os termos acompanham a dependência @fontsource-variable/space-grotesk. Os demais textos usam fontes do sistema. Ícones Lucide são importados individualmente. |
| Conteúdo        | JSON em src/data, com esquemas Zod executados no Node. O plugin do Vite entrega somente os projetos visíveis ao aplicativo.                                                                                                    |
| Dados           | A preferência de tema fica no localStorage. O conteúdo é mantido no Git.                                                                                                                                                       |
| Verificação     | Vitest cobre dados e componentes. Playwright cobre fluxos em navegadores reais. Axe verifica critérios automatizáveis de acessibilidade.                                                                                       |
| Hospedagem      | GitHub Pages mantém fonte e publicação na mesma plataforma, com HTTPS e domínio da plataforma.                                                                                                                                 |

Em comparação, HTML puro reduziria dependências e tornaria as atualizações de conteúdo mais acopladas ao markup. Tailwind e CSS Modules são opções para projetos com um conjunto maior de padrões ou escopos de estilo. Cloudflare Pages oferece hospedagem gratuita alternativa com integração Git, mas acrescentaria outro serviço ao fluxo. Um servidor ou banco introduziria infraestrutura sem uma necessidade funcional no escopo atual.

## Referências consultadas

- Hierarquia e leitura rápida de trajetória e projetos em [Brittany Chiang](https://brittanychiang.com/) e [Josh W. Comeau](https://www.joshwcomeau.com/). O site usa composição, textos e gráficos próprios.
- [React](https://react.dev/learn), [Vite](https://vite.dev/guide/), [deploy estático no Vite](https://vite.dev/guide/static-deploy.html), [Node.js](https://nodejs.org/en/about/previous-releases) e [Playwright](https://playwright.dev/docs/browsers).
- Refluxo, contraste e foco em [WCAG 2.2](https://www.w3.org/TR/WCAG22/) e [design responsivo no web.dev](https://web.dev/articles/responsive-web-design-basics).
- [Limites do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [GitHub Actions](https://docs.github.com/en/actions/concepts/billing-and-usage) e [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/).

## Estrutura

| Caminho                       | Responsabilidade                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| src/data                      | Perfil, experiência, formação, projetos, competências, eventos, certificações e contatos |
| src/components e src/sections | Navegação e seções reaproveitáveis                                                       |
| src/styles.css                | Layout, cores, foco e comportamento responsivo                                           |
| public                        | Favicon, regras de rastreio e, quando autorizados, currículo e fotografia                |
| scripts                       | Esquema de conteúdo, importação local e verificações de segurança e publicação           |
| tests                         | Testes de componentes, dados e navegador                                                 |
| .github/workflows             | CI reutilizável e deploy para GitHub Pages                                               |
