# Source

Copied unchanged from https://github.com/nateherkai/scroll-craft
(commit 75d81f74e83692add18cd7a8a8e078b8a887a579, MIT License, see LICENSE).

Notes for Creativity:
- No API key is needed when building from the client's own photos or footage.
- `scripts/kie.mjs` generates AI images/video through the paid kie.ai service and
  only runs if `KIE_AI_API_KEY` is set. With `--ref`, it uploads that local image
  to kie.ai's file host, so never pass client photos without the client's OK.
- `scripts/serve.mjs --lan` makes the build folder visible to everyone on the
  same Wi-Fi while it runs.
