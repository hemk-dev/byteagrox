/** @type {import('jest').Config} */
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/../jest.setup.ts'],
  moduleNameMapper: {
    '^@byteagrox/auth$': '<rootDir>/../../../packages/auth/src/index.ts',
    '^@byteagrox/types$': '<rootDir>/../../../packages/types/src/index.ts',
    '^@byteagrox/validation$': '<rootDir>/../../../packages/validation/src/index.ts',
    '^@byteagrox/database$': '<rootDir>/../../../packages/database/src/index.ts',
  },
};
