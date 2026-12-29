// Jest runs the source through Babel. Vite keeps using its own pipeline for dev and build.
module.exports = {
  // jsdom plus Node's fetch, so MSW can intercept calls
  testEnvironment: './jest.environment.cjs',
  testEnvironmentOptions: { customExportConditions: [''] },
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.js'],
  transform: {
    '\\.m?[jt]sx?$': [
      'babel-jest',
      {
        babelrc: false,
        configFile: false,
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          ['@babel/preset-react', { runtime: 'automatic' }],
        ],
        // api.js reads import.meta.env, which only Vite understands
        plugins: ['babel-plugin-transform-vite-meta-env'],
      },
    ],
  },
  // MSW depends on a few packages that ship as ES modules only
  transformIgnorePatterns: ['/node_modules/(?!(msw|@mswjs|until-async|rettime|@open-draft)/)'],
}
