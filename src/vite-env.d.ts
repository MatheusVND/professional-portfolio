/// <reference types="vite/client" />

declare module "virtual:portfolio-content" {
  const content: import("../scripts/content-model.mjs").PublicContent;
  export default content;
}
