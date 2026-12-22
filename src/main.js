import "./index.css";
// --- Seams for later phases (fill in Phase 3–6) ---
// Phase 3: theme init (apply html[data-theme] before first paint)
// Phase 5: scroll-spy + nav active state
// Phase 5/6: data-driven render of sections from projects.json
// Phase 6: contact form wiring
const app = document.querySelector("#app");
if (app) {
    app.innerHTML = "<h1>Portfolio (build OK)</h1>";
}
console.log("Build scaffold loaded.");
//# sourceMappingURL=main.js.map