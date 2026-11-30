import { spawnSync } from "node:child_process";
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readContent, root } from "./content-model.mjs";

const mode = process.argv[2] ?? "--source";
const { profile, contacts } = readContent();
const publicFiles = new Set(["favicon.svg", "robots.txt", "font-license.txt"]);
if (profile.photo) publicFiles.add(profile.photo.file);
if (contacts.resume) publicFiles.add(contacts.resume.file);

const rootFiles = new Set([
  ".editorconfig",
  ".gitattributes",
  ".gitignore",
  ".npmrc",
  ".prettierignore",
  ".secretlintrc.json",
  "AGENTS.md",
  "README.md",
  "eslint.config.js",
  "index.html",
  "package.json",
  "package-lock.json",
  "playwright.config.ts",
  "tsconfig.json",
  "vite.config.ts",
  ".github/workflows/ci.yml",
  ".github/workflows/deploy.yml",
  "tests/e2e/preview.setup.ts",
]);
const sourcePatterns = [
  /^src\/(?:components\/|sections\/)?[a-zA-Z0-9_.-]+\.(?:ts|tsx|css)$/,
  /^src\/data\/(?:profile|experience|education|projects|skills|events|certificates|contacts)\.json$/,
  /^scripts\/[a-z0-9-]+\.mjs$/,
  /^tests\/(?:unit|e2e)\/[a-z0-9-]+\.(?:spec|test)\.tsx?$/,
  /^docs\/[A-Z_-]+\.md$/,
];
const outputAsset = /^assets\/[A-Za-z0-9_-]+\.(?:js|css|woff2)$/;
const secretlint = join(
  root,
  "node_modules",
  "secretlint",
  "bin",
  "secretlint.js",
);

function git(args) {
  const result = spawnSync("git", args, { cwd: root, maxBuffer: 20_000_000 });
  if (result.status !== 0) throw new Error("A leitura do Git falhou.");
  return result.stdout;
}

function scanFile(file, contents) {
  if (contents.length > 2_000_000)
    throw new Error("Um arquivo excede o limite individual.");
  if (/\.(?:woff2|avif|webp|jpe?g|png|pdf)$/i.test(file)) {
    const bytes = contents.toString("latin1");
    if (
      bytes.includes("Exif\0\0") ||
      /(?:<x:xmpmeta|GPSLatitude|GPSLongitude|\/(?:Author|Creator|Producer)\s*\()/i.test(
        bytes,
      )
    ) {
      throw new Error(
        "Metadados detectados em arquivo público. Revise a mídia.",
      );
    }
    return;
  }

  const raw = contents.toString("utf8");
  if (
    /[a-z]:[\\/]+Users[\\/]+[^\\/<> "]+|\/home\/[^/\s]+\/|[?&](?:access_token|api_key|password|client_secret)=.{3}/i.test(
      raw,
    )
  ) {
    throw new Error(
      "O scanner encontrou um caminho privado ou parâmetro sensível.",
    );
  }

  const result = spawnSync(
    process.execPath,
    [secretlint, "--stdinFileName", file],
    {
      cwd: root,
      input: contents,
      maxBuffer: 2_000_000,
    },
  );
  if (result.status !== 0) {
    throw new Error(
      "Secretlint apontou uma ocorrência ou falhou. Diagnóstico reservado à revisão local.",
    );
  }
}

function listDirectory(directory, prefix = "") {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const name = prefix + entry.name;
    if (entry.isFile()) return [name];
    if (entry.isDirectory())
      return listDirectory(join(directory, entry.name), name + "/");
    throw new Error("Encontrado item que não é arquivo ou diretório comum.");
  });
}

function allowedSource(file) {
  if (
    rootFiles.has(file) ||
    sourcePatterns.some((pattern) => pattern.test(file))
  )
    return true;
  return file.startsWith("public/") && publicFiles.has(file.slice(7));
}

function scanSource(file, contents) {
  const historicalMedia =
    mode === "--history" &&
    /^public\/(?:images\/foto-profissional\.(?:avif|webp|jpe?g|png)|curriculo-revisado\.pdf)$/.test(
      file,
    );
  if (!allowedSource(file) && !historicalMedia)
    throw new Error("Arquivo fora da lista de publicação.");
  scanFile(file, contents);
}

function checkRemoteUrls() {
  for (const line of git(["remote", "-v"])
    .toString()
    .split(/\r?\n/)
    .filter(Boolean)) {
    const remote = line.split(/\s+/)[1];
    if (
      !/^(https:\/\/github\.com\/|git@github\.com:)[\w.-]+\/[\w.-]+$/.test(
        remote,
      )
    ) {
      throw new Error(
        "O Git possui uma URL remota fora do formato autorizado.",
      );
    }
  }
}

function scan() {
  if (mode === "--build") {
    const dist = join(root, "dist");
    const paths = listDirectory(dist);
    if (
      !paths.includes("index.html") ||
      !paths.some((file) => /^assets\/.+\.js$/.test(file))
    ) {
      throw new Error("Artefato de publicação incompleto.");
    }
    let total = 0;
    for (const file of paths) {
      if (
        file !== "index.html" &&
        !publicFiles.has(file) &&
        !outputAsset.test(file)
      ) {
        throw new Error("O build contém um arquivo fora da lista permitida.");
      }
      const contents = readFileSync(join(dist, file));
      total += contents.length;
      scanFile(file, contents);
    }
    if (total > 5_000_000)
      throw new Error("O artefato excede o limite de 5 MB.");
    console.log(
      "Build auditado. " + paths.length + " arquivos, " + total + " bytes.",
    );
    return;
  }

  checkRemoteUrls();
  if (mode === "--history") {
    const refs = git(["show-ref", "--head"]).toString().trim();
    const commits = git(["rev-list", "--all"])
      .toString()
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);
    const scanned = new Set();
    for (const commit of commits) {
      for (const entry of git(["ls-tree", "-rz", commit])
        .toString()
        .split("\0")
        .filter(Boolean)) {
        const separator = entry.indexOf("\t");
        const [kind, type, sha] = entry.slice(0, separator).split(" ");
        const file = entry.slice(separator + 1);
        if (kind !== "100644" || type !== "blob")
          throw new Error("Entrada Git não regular.");
        const key = sha + ":" + file;
        if (scanned.has(key)) continue;
        scanSource(file, git(["cat-file", "blob", sha]));
        scanned.add(key);
      }
    }
    console.log(
      "Histórico auditado. " +
        commits.length +
        " commits, " +
        scanned.size +
        " conteúdos, " +
        refs.split("\n").length +
        " referências.",
    );
    return;
  }

  if (mode === "--staged") {
    const paths = git(["ls-files", "-z", "--stage"])
      .toString()
      .split("\0")
      .filter(Boolean);
    for (const entry of paths) {
      const separator = entry.indexOf("\t");
      const [kind, sha, stage] = entry.slice(0, separator).split(" ");
      const file = entry.slice(separator + 1);
      if (kind !== "100644" || stage !== "0")
        throw new Error("Entrada Git não regular ou em conflito.");
      scanSource(file, git(["cat-file", "blob", sha]));
    }
    console.log("Índice Git auditado. " + paths.length + " arquivos.");
    return;
  }

  if (mode !== "--source") throw new Error("Modo de auditoria desconhecido.");
  const paths = git([
    "ls-files",
    "-z",
    "--cached",
    "--others",
    "--exclude-standard",
  ])
    .toString()
    .split("\0")
    .filter(Boolean);
  for (const file of paths) {
    if (!lstatSync(join(root, file)).isFile())
      throw new Error("Arquivo local fora do formato esperado.");
    scanSource(file, readFileSync(join(root, file)));
  }
  for (const file of listDirectory(join(root, "public"))) {
    if (!publicFiles.has(file))
      throw new Error("Arquivo público sem referência aprovada.");
  }
  console.log(
    "Código e diretório público auditados. " + paths.length + " arquivos.",
  );
}

try {
  scan();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
