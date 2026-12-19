import { createRoot } from "react-dom/client";
import "../src/styles.css";
import { VitaDock } from "../src/components/vita-dock";

const root = document.getElementById("root");
if (root) createRoot(root).render(<VitaDock />);
