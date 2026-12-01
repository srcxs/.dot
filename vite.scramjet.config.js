import { viteStaticCopy } from "vite-plugin-static-copy";
import { controllerPath } from "@mercuryworkshop/scramjet-controller/path";
import { scramjetPath } from "@mercuryworkshop/scramjet/path";

export default {
  plugins: [
    viteStaticCopy({
      structured: false,
      targets: [
        { src: `${scramjetPath}/*`, dest: "scramjet" },
        { src: `${controllerPath}/*`, dest: "controller" },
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
