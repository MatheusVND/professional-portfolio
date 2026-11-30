import { readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { readContent, root, schemas, validateAsset } from "./content-model.mjs";

const [key, source] = process.argv.slice(2);

try {
  if (!Object.hasOwn(schemas, key ?? "") || !source) {
    throw new Error("Uso: npm run update:content -- <seção> <arquivo.json>");
  }

  const result = schemas[key].safeParse(
    JSON.parse(readFileSync(resolve(source), "utf8")),
  );
  if (!result.success)
    throw new Error("O arquivo não atende ao esquema da seção.");
  readContent();
  if (key === "profile" && result.data.photo)
    validateAsset(root, result.data.photo.file);
  if (key === "contacts" && result.data.resume)
    validateAsset(root, result.data.resume.file);

  const destination = join(root, "src", "data", key + ".json");
  const temporary = join(
    dirname(destination),
    "." + key + "-" + process.pid + ".tmp",
  );
  writeFileSync(temporary, JSON.stringify(result.data, null, 2) + "\n", {
    flag: "wx",
  });
  try {
    renameSync(temporary, destination);
  } catch (error) {
    unlinkSync(temporary);
    throw error;
  }
  console.log(
    "Seção atualizada. Revise o diff e execute a validação antes de cadastrar mídia.",
  );
} catch {
  console.error(
    "Atualização interrompida. Use uma seção válida, um JSON revisado e confira se a mídia referenciada existe. Revise o diff.",
  );
  process.exitCode = 1;
}
