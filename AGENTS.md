# Instruções para agentes

- Preserve separação dos projetos. Trabalhe na pasta do portfólio e mantenha registros privados, backups, credenciais e documentos pessoais fora do conteúdo versionado.
- Confira a procedência e autorização de toda informação profissional. Deixe o conteúdo em src/data e atualize o esquema, componentes, testes e documentação quando necessário.
- Para mídia e links externos, revise autorização, metadados, dados pessoais e destino antes de versionar. Para retirar material já versionado, trate o histórico como uma superfície pública.
- Use npm ci --ignore-scripts. Consulte documentação oficial antes de atualizar dependências e Actions. Preserve o lockfile, SHAs fixados e permissões mínimas.
- Rode npm run verify, npm run security:dependencies e npm run test:e2e. Antes de commitar, selecione cada caminho conscientemente, revise o índice e execute npm run security:staged.
- Antes de publicar, revise todo o histórico, valide o conteúdo público, confirme conta, destino e visibilidade e obtenha autorização expressa aplicável. Antes de operações destrutivas e mudanças fora da pasta, use a aprovação apropriada. Confirme a publicação real, o HTTPS e os recursos no endereço online.
- Preserve a acessibilidade, os temas, o funcionamento em subdiretório e as diretivas de privacidade. Registre resultados observados e pendências com precisão.
