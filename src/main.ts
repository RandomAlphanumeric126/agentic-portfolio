import { App } from "./index.ts";
import { createApp } from "./index.ts";

function onReady(): void {
  const app = createApp();
  App.mount(app);
}
