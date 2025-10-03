const Encore = require('@symfony/webpack-encore');

if (!Encore.isRuntimeEnvironmentConfigured()) {
  Encore.configureRuntimeEnvironment(process.env.NODE_ENV || 'dev');
}

Encore
  .enablePostCssLoader()
  .setOutputPath('public/build/')
  .setPublicPath('/build')
  .addEntry('app', './assets/app.js')
  .splitEntryChunks()
  // Make sure TypeScript files are processed
  .enableTypeScriptLoader()
  // Update this line to include .tsx files
  .enableReactPreset()
  .addStyleEntry('app-styles', './assets/styles/app.css')
  .enableStimulusBridge('./assets/controllers.json')
  .enableSingleRuntimeChunk()
  .cleanupOutputBeforeBuild()
  .enableSourceMaps(!Encore.isProduction())
  .enableVersioning(Encore.isProduction())
  .configureBabelPresetEnv((config) => {
    config.useBuiltIns = 'usage';
    config.corejs = '3.38';
  })
  .configureWatchOptions((watchOptions) => {
    watchOptions.ignored = [
      '**/node_modules/**',
      '**/public/build/**',
      '**/var/**',
    ];
  });

module.exports = Encore.getWebpackConfig();
