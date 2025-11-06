module.exports = {
  presets: [
    "module:@react-native/babel-preset",
    "@babel/preset-typescript",
    "@babel/preset-react",
    "@babel/preset-flow",
  ],
  plugins: [
    "react-native-web",
    "react-native-reanimated/plugin",
    "@babel/plugin-transform-modules-commonjs",
    [
      "@babel/plugin-transform-runtime",
      {
        corejs: false,
        helpers: true,
        regenerator: true,
      },
    ],
    ["@babel/plugin-transform-class-properties", { loose: true }],
    ["@babel/plugin-transform-private-methods", { loose: true }],
    ["@babel/plugin-transform-private-property-in-object", { loose: true }],
  ],
};
