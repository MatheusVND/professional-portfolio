const argument = process.argv[2];

try {
  const site = new URL(argument);
  if (
    site.protocol !== "https:" ||
    site.username ||
    site.password ||
    site.search ||
    site.hash
  ) {
    throw new Error(
      "Informe a URL HTTPS pública sem credenciais ou parâmetros.",
    );
  }
  if (!site.pathname.endsWith("/")) site.pathname += "/";
  const response = await fetch(site, {
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/html")
  ) {
    throw new Error("O endereço não entregou uma página HTML válida.");
  }

  const html = await response.text();
  if (
    !/<meta\s+name="robots"\s+content="noindex,\s*nofollow"\s*\/?>/i.test(html)
  ) {
    throw new Error("Diretivas de indexação ausentes.");
  }
  if (!html.includes("Content-Security-Policy"))
    throw new Error("Política de conteúdo ausente.");
  const dependencies = [
    ...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|svg))"/g),
  ].map(([, href]) => new URL(href, site));
  if (!dependencies.some((asset) => asset.pathname.endsWith(".js"))) {
    throw new Error("Script de produção ausente.");
  }
  await Promise.all(
    dependencies.map(async (asset) => {
      if (
        asset.origin !== site.origin ||
        !asset.pathname.startsWith(site.pathname)
      ) {
        throw new Error("Recurso inesperado fora do site.");
      }
      const assetResponse = await fetch(asset, {
        redirect: "error",
        signal: AbortSignal.timeout(15_000),
      });
      if (
        !assetResponse.ok ||
        !assetResponse.headers.get("content-type") ||
        assetResponse.headers.get("content-type").includes("text/html")
      ) {
        throw new Error("Falha ao carregar um recurso estático.");
      }
      await assetResponse.body?.cancel();
    }),
  );
  console.log(
    "HTTPS público, diretivas de privacidade e " +
      dependencies.length +
      " recursos verificados.",
  );
} catch (error) {
  console.error("Verificação pública falhou. " + error.message);
  process.exitCode = 1;
}
