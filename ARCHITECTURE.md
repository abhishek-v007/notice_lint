# Architecture

React and Vite produce a static site. Strict TypeScript applies to the UI and the browser-independent engine. The engine takes a string and an optional configuration, and returns UTF-16 evidence offsets, rule contributions and trust signals. It has no imports from React, DOM or storage. `compare` classifies rule IDs across two results under the same configuration. This boundary can support a future CLI.

The page keeps draft text, baseline, proposed edits and comparison results in memory. Only the rule configuration is written to local storage. The application has no analytics, remote fonts, outbound analysis requests, remote redirect resolution or raw HTML rendering. The production Content Security Policy disables connections and limits resource loading to first-party assets. Static hosting still exposes normal asset-request metadata to the host. Clipboard, downloads, extensions, and host modifications sit outside the application privacy boundary.

The editor bounds input size. Line comparisons cap the dynamic programming grid and fall back to showing full before and after text for large comparisons. File imports validate schema, version and size before use. Reports export IDs, scores and offsets by explicit user action.
