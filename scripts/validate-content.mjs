import { readContent } from "./content-model.mjs";

try {
  const publication = process.argv.includes("--publication");
  const { projects } = readContent({ publication });
  console.log("Conteúdo válido. Projetos visíveis: " + projects.length + ".");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
