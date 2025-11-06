# React Native Web - Configuration Guide

## Table of Contents

1. [Webpack Configuration](#webpack-configuration)
2. [Babel Configuration](#babel-configuration)
3. [Dependencies](#dependencies)
4. [Styling for Web](#styling-for-web)
5. [Web-Specific Considerations](#web-specific-considerations)
6. [Troubleshooting](#troubleshooting)

## Webpack Configuration

Key aspects of the webpack configuration for React Native Web:

```javascript
// webpack.config.js
module.exports = {
  // ...
  resolve: {
    alias: {
      "react-native$": "react-native-web",
      // Other aliases for web compatibility
    },
    extensions: [".web.js", ".js", ".jsx", ".ts", ".tsx"],
    mainFields: ["browser", "module", "main"],
  },
  // ...
};
```

### Babel Configuration

This project uses `babel-loader` with the following presets and plugins:

```javascript
// babel.config.js
module.exports = {
  presets: [
    "module:metro-react-native-babel-preset",
    "@babel/preset-env",
    "@babel/preset-react",
    "@babel/preset-typescript",
  ],
  plugins: [
    "@babel/plugin-proposal-export-namespace-from",
    "react-native-web",
    // ... other plugins
  ],
};
```

### Package.json Dependencies

Key dependencies for React Native Web:

```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "react-native": "0.72.5",
    "react-native-web": "~0.18.12"
    // ... other dependencies
  },
  "devDependencies": {
    "@babel/plugin-proposal-export-namespace-from": "^7.18.9",
    "babel-plugin-react-native-web": "^0.19.2"
    // ... other devDependencies
  }
}
```

## Limitations

### Native Modules

Many React Native modules don't have web support. In this project, several modules are explicitly disabled in the webpack config:

```javascript
alias: {
  'react-native-share': false,
  'react-native-autocomplete-dropdown': false,
  'react-native-date-picker': false,
  'react-native-youtube-iframe': false,
  'react-native-view-shot': false,
  'react-native-three-dots-loader': false,
  'react-native-maps': false,
  'react-native-fs': false,
  '@react-native-community/blur': false,
  'react-native-inappbrowser-reborn': false,
  // ... other disabled modules
}
```

### Styling Differences

1. **Flexbox**: While React Native Web implements the flexbox spec, there are subtle differences in behavior between web and native.
2. **Units**: React Native uses unitless dimensions, while web uses pixels by default.
3. **Shadows**: `shadow` properties work differently on web and may require vendor prefixes.
4. **Transforms**: Some transform properties might behave differently.

### Performance Considerations

1. **Bundle Size**: The web bundle can become large due to polyfills and compatibility layers.
2. **Rendering**: The virtual DOM reconciliation on web is different from native rendering.
3. **Memory Usage**: Web applications typically use more memory than native apps.

### Known Issues

1. **react-native-gesture-handler**: Requires special handling on web.
2. **react-native-reanimated**: May require additional configuration.
3. **react-native-svg**: Needs special webpack configuration.
4. **react-native-webview**: Limited functionality compared to native.

## Babel Configuration

For React Native Web, ensure your Babel configuration includes:

```javascript
// babel.config.js
module.exports = {
  presets: ["module:metro-react-native-babel-preset"],
  plugins: [
    "@babel/plugin-proposal-export-namespace-from",
    "react-native-web",
    // ... other plugins
  ],
};
```

## Dependencies

Key dependencies for React Native Web:

```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "react-native": "0.72.5",
    "react-native-web": "~0.18.12",
    "@babel/plugin-proposal-export-namespace-from": "^7.18.9",
    "babel-plugin-react-native-web": "^0.19.2"
  }
}
```

## Platform-Specific Code

Use the `.web.js` extension for web-specific code:

```
MyComponent.js       # Shared code
MyComponent.web.js   # Web-specific code
MyComponent.ios.js   # iOS-specific code
MyComponent.android.js # Android-specific code
```

## Styling for Web

1. **Responsive Design**:

   - Use `useWindowDimensions` hook for responsive layouts
   - Implement media queries when needed

2. **Web-Specific Styles**:

   ```javascript
   import { Platform, StyleSheet } from "react-native";

   const styles = StyleSheet.create({
     container: {
       // Shared styles
       ...Platform.select({
         web: {
           // Web-specific styles
           cursor: "pointer",
           ":hover": {
             opacity: 0.8,
           },
         },
       }),
     },
   });
   ```

## Web-Specific Considerations

1. **Polyfills**:

   ```javascript
   // index.web.js
   import "react-native-url-polyfill/auto";
   import "react-native-get-random-values";
   ```

2. **Linking**:

   ```javascript
   // Handle web URLs
   const handleLink = (url) => {
     if (Platform.OS === "web") {
       window.open(url, "_blank");
     } else {
       Linking.openURL(url);
     }
   };
   ```

3. **Webpack Aliases**:
   ```javascript
   // webpack.config.js
   resolve: {
     alias: {
       'react-native$': 'react-native-web',
       // Add other necessary aliases
     },
     extensions: ['.web.js', '.js', '.jsx', '.ts', '.tsx'],
   }
   ```

## Troubleshooting

### Common Web-Specific Issues

1. **Module not found**

   - Ensure the module has web support or provide a web implementation
   - Check webpack aliases and resolve configurations

2. **Styling issues**

   - Verify vendor prefixes for CSS properties
   - Check for platform-specific styles
   - Use browser dev tools to inspect computed styles

3. **Performance problems**

   - Implement code splitting for large bundles
   - Use React.memo and useCallback for expensive renders
   - Profile with Chrome DevTools Performance tab

4. **Routing issues**
   - Ensure client-side routing is properly configured
   - Handle 404s with a catch-all route

### Debugging Web Version

1. Use browser's developer tools (F12)

   - Elements tab for DOM inspection
   - Console for JavaScript errors
   - Network tab for API calls
   - Performance tab for profiling

2. React DevTools

   - Install the browser extension
   - Inspect component hierarchy and props
   - Profile component renders

3. Redux DevTools
   - Monitor state changes
   - Time travel debugging
   - Action logging

## Deployment

The web version is hosted on Vercel with the following environments:

### Production

- **URL**: [https://cricclubs-web.vercel.app/](https://https://cricclubs-web.vercel.app/)
- **Branch**: `main`
- **GitHub Repository**: [https://github.com/Umashankar7013/cricclubs-web/tree/main](https://github.com/Umashankar7013/cricclubs-web/tree/main)

### Test

- **Branch**: `test-env`
- **GitHub Repository**: [https://github.com/Umashankar7013/cricclubs-web/tree/test-env](https://github.com/Umashankar7013/cricclubs-web/tree/test-env)

### Deployment Process

1. Push changes to the respective branch
2. Vercel automatically triggers a new deployment
3. Preview URLs are created for pull requests
4. Production deployments are automatically created from the `main` branch

### Getting Help

- [React Native Web Documentation](https://necolas.github.io/react-native-web/)
- [GitHub Issues](https://github.com/necolas/react-native-web/issues)
- [Reactiflux Discord](https://www.reactiflux.com/)
