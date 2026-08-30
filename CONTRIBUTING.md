# Contributing

This is a personal project, but the same rules apply whether it's just you or others later:

1. Never commit `.env`/`.env.local` or any real API key.
2. New tools go in `lib/tools/` implementing the `ToolDefinition` interface from `lib/types.ts`, then get registered in `lib/tools/registry.ts`. A tool must return real output — never fabricate a result.
3. Run before pushing:
   ```
   npm run lint
   npm test
   npm run build
   ```
4. Keep commits scoped and named by type: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
5. UI changes should be checked at tablet portrait, tablet landscape, and phone widths — this app is tablet-first.
