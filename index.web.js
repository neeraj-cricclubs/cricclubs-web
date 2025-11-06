import process from "process";
import { AppRegistry } from "react-native";
import "react-native-gesture-handler";
import { name as appName } from "./app.json";
import "./fonts.css";
import { ReduxApp } from "./index.js";

window.process = process;

// Register the app
AppRegistry.registerComponent(appName, () => ReduxApp);

// Mount the app for the web
AppRegistry.runApplication(appName, {
  rootTag: document.getElementById("root"),
});
