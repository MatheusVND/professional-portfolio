# Manutenção

Abra a pasta Portfolio no Visual Studio Code. Edite JSON em src/data e use o terminal integrado para validar e visualizar as mudanças. O comando npm run update:content -- projects caminho-do-arquivo.json importa uma seção completa a partir de outro JSON revisado. As chaves aceitas correspondem aos nomes dos arquivos, sem a extensão.

## Edição

- Use identificadores únicos em minúsculas com hífens. Atualize projetos com a classificação confirmada em kind e o estágio em stage. Use visible como false para ocultar um projeto. Dados de projetos ocultos que permanecerem no JSON versionado poderão ser lidos no repositório.
- Use datas ISO AAAA-MM-DD, expectedEnd quando a data for prevista e null para campos opcionais sem informação confirmada.
- Para links HTTPS públicos, use URLs sem credenciais ou parâmetros. Use mailto para e-mail profissional aprovado. Verifique manualmente cada destino e se ele deve ser compartilhado.
- Inclua certificados e eventos em seus arquivos respectivos. A seção de certificações aparece quando há entradas válidas.
- Cadastre a foto autorizada em profile.json após exportar uma cópia revisada para public/images/foto-profissional.webp ou outro formato aceito pelo esquema. Informe largura, altura e texto alternativo. Cadastre o PDF público em contacts.json com o arquivo public/curriculo-revisado.pdf.
- Alterações de cor ficam nas variáveis de src/styles.css. Edite as seções no App e os links no Header para mudar a navegação. Teste ambos os temas e telas estreitas.

## Atualização

1. Edite os arquivos e confirme os dados que serão públicos.
2. Rode npm run dev, npm run verify, npm run security:dependencies e npm run test:e2e.
3. Revise git status e o diff. Adicione caminhos específicos, revise git diff --cached, rode npm run security:staged e faça um commit descritivo.
4. Após a autorização aplicável, envie a atualização e revise CI e GitHub Pages. Durante a revisão no GitHub, confira Files changed e vincule a alteração a um pull request quando adequado.
5. Valide a URL pública, atualize o changelog e registre a versão estável quando apropriado.

## Backup e recuperação

Mantenha a cópia de trabalho em local autorizado. Quando necessário, crie um git bundle em um diretório privado e autorizado para preservar referências do Git. Para recuperar um arquivo de uma versão conhecida, consulte git show <commit>:<arquivo> e revise antes de aplicar a mudança. Para desfazer uma atualização já publicada, faça git revert <commit> em uma branch, rode as verificações e publique o commit de reversão pelo mesmo fluxo. Uma tag estável identifica a revisão de referência. Revise o novo deploy e teste a URL pública após a recuperação.
