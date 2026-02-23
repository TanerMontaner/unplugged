/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^expo-sharing$": "<rootDir>/tests/__mocks__/expo-sharing.ts",
    "^expo-haptics$": "<rootDir>/tests/__mocks__/expo-haptics.ts",
    "^lottie-react-native$": "<rootDir>/tests/__mocks__/lottie-react-native.ts",
    "^react-native-purchases$": "<rootDir>/tests/__mocks__/react-native-purchases.ts",
  },
  testMatch: ["**/*.test.ts"],
};
