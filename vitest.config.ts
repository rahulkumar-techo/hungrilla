import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  // Resolves the `@/*` path alias from tsconfig so tests can import app code.
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    globals: true,
    // All test files live under src/test/.
    include: ["src/test/**/*.test.{ts,tsx}"],
  },
});
