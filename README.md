# Open AIDoc

Open AIDoc is a public-interest multi-language documentation hub. It tracks upstream docs of popular open-source libraries and translates them with Gemini into Simplified/Traditional Chinese, Japanese, Korean, and more.

## Quick start

```bash
pnpm i
pnpm docs:dev          # main site
pnpm kotlin-cn:dev     # Kotlin CN satellite
pnpm translate         # local translation helper UI
pnpm translate:watch   # same, restarts when its source changes (not on Windows: reading a file restarts it)
```
