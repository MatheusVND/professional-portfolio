# Segurança e privacidade

Todo arquivo do repositório público e todo recurso entregue pelo GitHub Pages pode ser acessado, lido e copiado por terceiros. Qualquer pessoa que descubra a URL pode abrir o site. noindex e nofollow são diretivas para mecanismos de pesquisa compatíveis e não autenticam visitantes. O robots.txt permite o acesso dos rastreadores à página para que possam ler o metadado. A URL do site fica disponível nos registros de deploy e na interface do Pages.

O site usa uma política de conteúdo para restringir código, estilos, fontes e imagens à própria origem, além de uma política no-referrer. O tema é a única preferência persistida. A interface dispensa formulários, analytics e publicidade. Links externos só são acionados pelo visitante. [Diretiva noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

## Proteção do conteúdo

- Mantenha fora do projeto arquivos de credenciais, configurações pessoais, bancos de dados, dumps, backups, logs, documentos pessoais e material interno de empresas e de outros projetos.
- O .gitignore reduz inclusões acidentais. Confira a lista de arquivos do Git e revise o diff staged antes de cada commit. O histórico pode preservar conteúdo removido.
- npm ci reproduz o lockfile. Os scripts de instalação de pacotes ficam desativados. npm audit consulta avisos registrados para a árvore de dependências.
- Os scripts de auditoria limitam caminhos aceitos e verificam código, índice, histórico e artefato com Secretlint. Diagnósticos que poderiam expor valores ficam fora da saída dos comandos.
- Revise manualmente nomes de arquivos, textos, comentários, dados pessoais e mídia. A detecção automática cobre padrões conhecidos e um conjunto limitado de metadados. Para mídias autorizadas, exporte uma cópia sem EXIF, GPS, XMP, autor e metadados do editor. Confira também texto, anexos, imagens incorporadas, URLs e camadas visíveis do PDF. Mantenha os originais fora do repositório.
- As Actions são fixadas por SHA. Os jobs de testes usam token de leitura e checkout sem credencial persistida. A permissão de deploy fica no job que publica. [Uso seguro de GitHub Actions](https://docs.github.com/en/actions/reference/security/secure-use).

```powershell
git status --short
git diff --cached --stat
git check-ignore -- .env .env.local credencial.pem dados.sqlite copia.bak .local/progresso.md
npm.cmd run security
npm.cmd run security:staged
npm.cmd run security:history
npm.cmd run security:build
```

Se detectar credencial ou informação privada, suspenda a publicação e trate a exposição em âmbito privado. Uma credencial já exposta deve ser revogada e substituída. Preserve backups privados e obtenha autorização antes de reescrever o histórico ou fazer force push.

Acesso restrito exige autenticação ou controle de acesso na hospedagem. Para um futuro site restrito, o Cloudflare Access é uma opção a avaliar. Mantenha todo dado restrito fora do repositório público. [Controles de acesso do Cloudflare](https://developers.cloudflare.com/cloudflare-one/access-controls/).
