/**
 * @format
 */
import React from "react";
import { AppRegistry, Text, TextInput } from "react-native";
import "react-native-gesture-handler";
import { Provider } from "react-redux";
import App from "./App";
import { name as appName } from "./app.json";
import store from "./src/store/store";

export const ReduxApp = () => (
  <Provider store={store}>
    <App />
  </Provider>
);

AppRegistry.registerComponent(appName, () => ReduxApp);

if (Text.defaultProps == null) {
  Text.defaultProps = {};
  Text.defaultProps.allowFontScaling = false;
}

if (TextInput.defaultProps == null) {
  TextInput.defaultProps = {};
  TextInput.defaultProps.allowFontScaling = false;
}
