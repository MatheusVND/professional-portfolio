import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { root } from "./content-model.mjs";

const base = (process.env.PORTFOLIO_BASE ?? "/")
  .split("/")
  .filter(Boolean)
  .join("/");
const url = "http://127.0.0.1:4174/" + (base ? base + "/" : "");
const directory = join(root, ".local");
mkdirSync(directory, { recursive: true });

const server = spawn(
  process.execPath,
  [
    join(root, "node_modules", "vite", "bin", "vite.js"),
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "4174",
    "--strictPort",
  ],
  { cwd: root, stdio: "ignore" },
);

try {
  let ready = false;
  for (
    let attempt = 0;
    attempt < 30 && !ready && server.exitCode === null;
    attempt++
  ) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(500) });
      ready = response.ok;
      await response.body?.cancel();
    } catch {
      await setTimeout(250);
    }
  }
  if (!ready) throw new Error("Servidor de prévia indisponível.");

  for (const profile of ["mobile", "desktop"]) {
    const output = join(directory, "lighthouse-" + profile + ".json");
    const lighthouse = join(
      root,
      "node_modules",
      "lighthouse",
      "cli",
      "index.js",
    );
    const result = spawnSync(
      process.execPath,
      [
        lighthouse,
        url,
        "--quiet",
        "--output=json",
        "--output-path=" + output,
        "--chrome-flags=--headless=new --disable-background-networking",
        ...(profile === "desktop" ? ["--preset=desktop"] : []),
      ],
      { cwd: root, stdio: "inherit", timeout: 120_000 },
    );
    if (result.status !== 0)
      throw new Error("Falha do Lighthouse em " + profile + ".");
    const { categories } = JSON.parse(readFileSync(output, "utf8"));
    const scores = Object.entries(categories).map(
      ([key, { score }]) => key + "=" + Math.round(score * 100),
    );
    console.log(profile + " " + scores.join(" "));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  server.kill();
}
