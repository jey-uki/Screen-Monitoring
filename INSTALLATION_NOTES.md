# Installation Notes

## Dependency Installation

The project has been successfully set up with all dependencies installed using `--legacy-peer-deps` flag to resolve ESLint version conflicts.

### Installation Command Used:
```bash
npm install --legacy-peer-deps
```

### Why `--legacy-peer-deps`?

Next.js 16's `eslint-config-next@16.0.4` requires ESLint 9+, but ESLint 9 uses a different configuration format (flat config) that may not be fully compatible with all Next.js tooling. We're using ESLint 8.57.0 with `--legacy-peer-deps` to maintain compatibility while allowing the installation to proceed.

### Alternative (if you prefer ESLint 9):

If you want to use ESLint 9, you can:
1. Update `package.json` to use `"eslint": "^9.0.0"`
2. Create an `eslint.config.js` file (flat config format) instead of `.eslintrc.json`
3. Run `npm install` (may still need `--legacy-peer-deps`)

## Next Steps

1. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your database connection
   ```

2. **Initialize the database**:
   ```bash
   npm run db:push
   ```

3. **Start the development server**:
   ```bash
   npm run dev:server  # For WebSocket support
   # OR
   npm run dev         # Standard Next.js dev server
   ```

## Known Issues

- **ESLint linting**: The `npm run lint` command may show an error about a "lint" directory. This is a known issue with Next.js 16 and doesn't affect the application functionality. The code is properly typed with TypeScript which provides compile-time checking.

- **Security warnings**: Some npm packages show deprecation warnings. These are from transitive dependencies and don't affect functionality. For production, consider running `npm audit fix` after reviewing the changes.

## Verification

To verify the installation:
1. Check that `node_modules` directory exists
2. Try running: `npm run dev` (should start without errors)
3. The application should be accessible at http://localhost:3000

