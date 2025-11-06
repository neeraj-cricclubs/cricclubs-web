const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");
const path = require("path");

const {
  withSentryConfig
} = require("@sentry/react-native/metro");

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  resolver: {
    extraNodeModules: {
      stream: require.resolve("stream-browserify"),
      crypto: require.resolve("react-native-crypto"),
    },
    // Exclude `svg` from the default asset extensions
    assetExts: getDefaultConfig(__dirname).resolver.assetExts.filter(
      (ext) => ext !== "svg"
    ),
    // Include `svg` in the source extensions
    sourceExts: [...getDefaultConfig(__dirname).resolver.sourceExts, "svg"],
  },
  transformer: {
    // Add SVG transformer
    babelTransformerPath: require.resolve("react-native-svg-transformer"),
  },
};

module.exports = withSentryConfig(mergeConfig(getDefaultConfig(__dirname), config));