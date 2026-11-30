# Publicação no GitHub Pages

O destino previsto é um repositório público professional-portfolio na conta confirmada pelo titular. Use a branch main e trate alterações posteriores em branches e pull requests. O GitHub Free permite Pages em repositórios públicos. Runners padrão do Actions em repositórios públicos são gratuitos. O site utiliza o endereço padrão do GitHub Pages e dispensa domínio comprado. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Custos de GitHub Actions](https://docs.github.com/en/actions/concepts/billing-and-usage).

O Pages documenta, entre outros limites, 1 GB por site publicado, um limite flexível de 100 GB mensais de banda e regras de uso da hospedagem. O próprio projeto limita o artefato a 5 MB. Consulte os limites antes de mudar o perfil de uso. [Limites do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Primeira publicação

1. Confirme a conta, a disponibilidade do nome, os contatos e os estágios dos projetos visíveis. Revise os arquivos que serão públicos, o e-mail de commit e a autorização expressa de publicação.
2. Execute npm run validate:publication, npm run verify, npm run security:staged, npm run security:history, a auditoria de dependências e os testes de navegador.
3. Crie o repositório público vazio. Configure o remoto HTTPS da conta confirmada, revise o destino e envie main após autorização. Se a conta precisar de autenticação, conclua o fluxo oficial no navegador.
4. Em Settings, Pages, selecione GitHub Actions como fonte. Execute GitHub Pages a partir de main caso o primeiro push tenha ocorrido antes de selecionar a fonte.
5. Aguarde os jobs de validação, build e deploy. Confira o endereço exibido por GitHub Pages e habilite Enforce HTTPS quando disponível. [HTTPS no GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).
6. Use navegação sem sessão GitHub e execute npm run test:live -- URL_HTTPS. Confirme origem, recursos, ausência de rastreamento e testes do fluxo. Revise também visibilidade, proprietário, arquivos e histórico remoto. A URL se mantém nas atualizações do mesmo projeto e domínio.

O deploy usa o caminho informado por actions/configure-pages e publica somente dist. O CI local simula o subdiretório com PORTFOLIO_BASE=/professional-portfolio/. Considere bloquear force push e exigir a validação em main após o fluxo executar com sucesso. Mantenha permissões de escrita restritas ao titular e a colaboradores autorizados.

Uma licença de código pode ser avaliada com o titular. A escolha e a inclusão de uma licença de reutilização dependem de aprovação expressa.
