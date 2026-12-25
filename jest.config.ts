import type { Config } from "jest";

const config: Config = {
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
  testMatch: ["**/*.test.(ts|tsx)"],
  // Every source file counts, also one that no test loads.
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/**/*.test.{ts,tsx}"],
  // Checked by `npm run test:coverage`, which CI runs. Raise these, never lower them.
  coverageThreshold: {
    global: { statements: 99, branches: 99, functions: 99, lines: 99 },
  },
};

export default config;
