/* @refresh reload */
import { render } from "solid-js/web";
import App from "./App";
import "./styles/global.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found. Ensure index.html has a #root div.");
}

render(() => <App />, root);
