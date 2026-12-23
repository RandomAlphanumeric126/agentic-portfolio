import "./styles/main.css";

import { mount as mountHero } from "./components/hero/hero";
import { mount as mountAbout } from "./components/about/about";
import { mount as mountSkills } from "./components/skills/skills";
import { mount as mountFeatured } from "./components/featured/featured";
import { mount as mountContact } from "./components/contact/contact";
import {
  mount as mountNav,
  bindScrollSpy,
} from "./components/navigation/navigation";

/**
 * Mount a component's returned element into its static `<section id="...">` stub.
 *
 * The stubs are siblings of `#app` in index.html; each render component fills its own stub,
 * NOT `#app`. Each component's `mount()` returns `HTMLElement` synchronously, but Featured's
 * returns `Promise<HTMLElement>` (it awaits `projects.json`), so we `await` every result.
 *
 * @param id the section id (matches the static stub in index.html).
 * @param mount the component mount function.
 */
async function mountInto(
  id: string,
  mount: () => HTMLElement | Promise<HTMLElement>,
): Promise<void> {
  const section = document.getElementById(id);
  const el = await mount();
  if (section) section.append(el);
}

/**
 * Bootstrap the render layer: mount the five sections into their stubs, mount the sticky nav
 * into the `<header nav>` stub, then bind the scroll-spy.
 */
async function bootstrap(): Promise<void> {
  await mountInto("hero", mountHero);
  await mountInto("about", mountAbout);
  await mountInto("skills", mountSkills);
  await mountInto("featured", mountFeatured);
  await mountInto("contact", mountContact);

  const headerNav = document.querySelector("header nav");
  if (headerNav) headerNav.append(mountNav());

  bindScrollSpy();
}

// Mount after the DOM is parsed, or immediately if it is already ready.
if (document.readyState !== "loading") {
  bootstrap();
} else {
  document.addEventListener("DOMContentLoaded", bootstrap);
}

export const App = bootstrap;
