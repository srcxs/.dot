import { viteStaticCopy } from "vite-plugin-static-copy";
import { controllerPath } from "@mercuryworkshop/scramjet-controller/path";
import { scramjetPath } from "@mercuryworkshop/scramjet/path";

export default {
  plugins: [
    viteStaticCopy({
      structured: false,
      targets: [
        { src: `${scramjetPath}/scramjet.js`, dest: "scramjet" },
        { src: `${scramjetPath}/scramjet.wasm`, dest: "scramjet" },
        { src: `${controllerPath}/controller.api.js`, dest: "controller" },
        { src: `${controllerPath}/controller.inject.js`, dest: "controller" },
        { src: `${controllerPath}/controller.sw.js`, dest: "controller" },
        { src: "node_modules/@mercuryworkshop/epoxy-tls/full/epoxy.wasm", dest: "." },
      ],
    }),
  ],
  build: {
    outDir: "main/scramjet-assets",
    emptyOutDir: true,
    rollupOptions: {
      input: "main/js/scramjet.js",
      output: {
        entryFileNames: "scramjet.js",
        chunkFileNames: "chunks/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
};
