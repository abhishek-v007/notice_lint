import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "production-policy",
      apply: "build",
      transformIndexHtml: (html) =>
        html.replace(
          "</head>",
          `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'"></head>`,
        ),
    },
  ],
});
