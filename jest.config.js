/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^expo-sharing$": "<rootDir>/tests/__mocks__/expo-sharing.ts",
    "^expo-haptics$": "<rootDir>/tests/__mocks__/expo-haptics.ts",
  },
  testMatch: ["**/*.test.ts"],
};
