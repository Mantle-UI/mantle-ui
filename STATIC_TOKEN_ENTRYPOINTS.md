# Selective static Aura

The normal imports are unchanged. Use the complete Aura stylesheet when you want the existing default token values for every component:

```js
import { Button } from '@mantle-ui/react/button';
import '@mantle-ui/react/themes/aura.css';
```

For an app that uses only part of Mantle UI, you can instead select Aura in each component import. These entrypoints import their CSS automatically. There is no bundler plugin, application-specific build setting, or separate CSS import.

```js
import { Button } from '@mantle-ui/react/static/aura/button';
import { Calendar } from '@mantle-ui/react/static/aura/calendar';
import { Dialog } from '@mantle-ui/react/static/aura/dialog';
import { DataTable, Column } from '@mantle-ui/react/static/aura/datatable';

const loadDialog = () => import('@mantle-ui/react/static/aura/dialog');
```

The selective entries share the same appearance stylesheet and common Aura defaults. Each entry supplies the token values for its component and known built-in dependencies. Aura follows the system light/dark setting. The default declarations stay on the document root in the "mantle-preset-values" cascade layer, so an application can still override public CSS custom properties, including by inheritance inside a section:

```css
.compact-preview {
    --mantle-dialog-root-border-radius: 12px;
}
```

If you put your override in a named cascade layer, declare that layer after "mantle-preset-values". An override on an ancestor follows ordinary CSS inheritance: a portal mounted elsewhere in the DOM will not inherit it. Mount an overlay inside the same section when you want the section's values to reach it.

A component used inside your own template should use its own selective Aura entry. The selective lane does not supply unrelated component defaults for manually authored Mantle class names, or for an application override that refers to an unloaded component's token. Use the complete Aura stylesheet for those cases. Do not mix the full and selective static stylesheet lanes, or use a runtime preset to select static Aura.

There is no aggregate selective-Aura barrel. Import the component subpath so the bundler can associate its token CSS with that component. Plain Node imports resolve the JavaScript without attempting to execute CSS. For server rendering, first paint still depends on the framework or application's normal CSS asset collection.

## Server rendering and saved color preferences

- **System preference:** The selective Aura CSS uses `prefers-color-scheme`. A class such as `html.dark` does not change it.
- **Saved light/dark choice:** If your server already knows the user's choice (for example, from a cookie), use ordinary component imports. Build or serve the full `@mantle-ui/react/themes/aura-light-emerald.css` and `@mantle-ui/react/themes/aura-dark-emerald.css` as separate stylesheet assets, and link only the chosen asset in the initial document head. A dark choice then works even when the OS prefers light, without waiting for JavaScript. Do not also import selective Aura CSS in that app.

With a backend such as PHP and a Vite build, collect the first response's styles from the [client manifest](https://vite.dev/guide/backend-integration), including static imports and any entry for content already rendered in that response. A client-only Dialog can wait for its own chunk. Putting a dark class on the initial HTML is an alternative only when the CSS was generated for that same selector.

Button, Calendar, Dialog, and DataTable have explicit packed browser coverage. The distribution manifest records which further entrypoints are generated mechanically and which incompatible module shapes, if any, were excluded. The ordinary full-Aura paths remain the compatibility fallback.
