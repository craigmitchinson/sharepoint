import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { StudioRoom } from "./studio";
import { styles } from "./styles";
import { lightsDown } from "./tokens";

const sheet = document.createElement("style"); sheet.textContent = styles; document.head.append(sheet);
for (const [k, v] of Object.entries(lightsDown)) document.documentElement.style.setProperty(k, v);
createRoot(document.getElementById("root")!).render(<StrictMode><StudioRoom waiting={<div className="waiting"><p>Opening the studio</p></div>}><App /></StudioRoom></StrictMode>);
