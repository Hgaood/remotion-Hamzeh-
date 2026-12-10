import { createRoot } from "react-dom/client";
import { App } from "./App";
import { loadBoldFont } from "./composition/font";
import "./styles.css";

loadBoldFont();
createRoot(document.getElementById("root")!).render(<App />);
