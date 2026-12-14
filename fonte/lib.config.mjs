import { fileURLToPath } from "node:url";
const app = process.env.APP_DIR, aqui = fileURLToPath(new URL(".", import.meta.url));
export default { root: app, base: "./", define: { "process.env.NODE_ENV": "\"production\"" }, publicDir: false, resolve: { alias: { "@app": app, qrcode: app + "/node_modules/qrcode" } }, build: { outDir: aqui + "../assets/lib", emptyOutDir: false, copyPublicDir: false, lib: { entry: aqui + "lib.ts", formats: ["iife"], name: "_l", fileName: () => "app30.js" } } };
