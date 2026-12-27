/*
 * Storybook Settings: a Google Web Designer component.
 *
 * Put one <storybook-settings> on one page (for example a page named "Settings").
 * Any button that goes to that page opens the settings as a window on top of the
 * page the reader is on, so nothing has to be copied to every page.
 *
 * Sounds are grouped by the start of their id: Music_, SFX_ and Ambient_.
 *
 * Page buttons work by the start of their id too: TapArea_Next, TapArea_Prev, TapArea_Home
 * and TapArea_Set. Google Web Designer does not copy events when a page is duplicated, but it
 * keeps the start of each id, so the buttons on a copied page work without any events.
 * A button that has an event of its own only does what that event says.
 *
 * It also fits the story to any screen, and lets it start when Google's ad script is blocked.
 */
(function () {
  'use strict';
  if (!window.customElements || customElements.get('storybook-settings')) return;

  const DEFAULTS = {
    'title-text': 'Settings', 'done-text': 'Back to the story', 'reset-text': 'Reset',
    'section-texts': 'Sound, Reading', 'option-texts': 'Typed, All at once, On, Off',
    'label-music': 'Music', 'label-effects': 'Sound effects', 'label-ambient': 'Ambient sounds',
    'label-typing': 'Story text', 'label-flashing': 'Flashing lights',
    'music-prefix': 'Music_', 'effects-prefix': 'SFX_', 'ambient-prefix': 'Ambient_',
    'click-sound': '', 'flash-elements': '', 'storage-key': '',
    'next-buttons': 'TapArea_Next', 'previous-buttons': 'TapArea_Prev', 'home-buttons': 'TapArea_Home',
    'settings-buttons': 'TapArea_Set', 'home-page': 'Title',
    'panel-color': '#2B3A52', 'text-color': '#E7DFFF', 'frame-color': '#E8C6A5',
    'accent-color': '#E8C6A5', 'title-color': '#E7DFFF',
    'fit-screen': 'on', 'page-color': '#161D29', 'touch-elements': '',
    'rotate-text': 'Turn your phone sideways to read.',
    'title-font': 'Silkscreen, sans-serif', 'body-font': '"Open Sans", "Segoe UI", sans-serif'
  };
  const SOUNDS = [['music', 'label-music', 'music-prefix'], ['effects', 'label-effects', 'effects-prefix'], ['ambient', 'label-ambient', 'ambient-prefix']];
  const CHOICES = [['typing', 'label-typing', 0], ['flashing', 'label-flashing', 2]];
  const BUTTONS = ['next', 'previous', 'home', 'settings'];
  const WIDTH = 568, HEIGHT = 446;

  // Google Web Designer files wait for Google's ad script. Ad blockers stop it, and so does being
  // offline, and then no page would ever show. This stands in for it: only links need to do anything.
  if (!window.Enabler) {
    const yes = () => true, no = () => false, nothing = () => {};
    const anyName = (known) => new Proxy(known, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? nothing : undefined) });
    const leave = (name, url) => { if (url) window.open(url, '_blank', 'noopener'); };
    window.Enabler = anyName({ isInitialized: yes, isPageLoaded: yes, isVisible: yes, isServingInLiveEnvironment: no, getUrl: (url) => url, exit: leave, exitOverride: leave });
    if (!window.studio) window.studio = { events: { StudioEvent: new Proxy({}, { get: (o, k) => String(k) }) }, module: { ModuleId: {} }, Enabler: window.Enabler };
  }

  // Remember which elements have events of their own. This file loads before they are registered.
  const hasEvent = {}, events = window.gwd && gwd.actions && gwd.actions.events;
  if (events && events.addHandler) {
    const addHandler = events.addHandler;
    events.addHandler = function (id) { hasEvent[id] = true; return addHandler.apply(this, arguments); };
  }

  const CSS = `
:host{display:block}
*{box-sizing:border-box}
[hidden]{display:none!important}
.back{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
.back.modal{background:rgba(24,32,48,.72)}
.panel{position:relative;flex:none;width:560px;padding:20px 32px 22px;outline:none;color:var(--text);background:var(--panel);font-family:var(--body);
 box-shadow:0 -4px var(--border),0 4px var(--border),-4px 0 var(--border),4px 0 var(--border),0 12px rgba(24,32,48,.6);
 --line:currentColor;--line:color-mix(in srgb,var(--text) 55%,var(--panel));--key:transparent;--key:color-mix(in srgb,var(--text) 12%,var(--panel));--well:color-mix(in srgb,#000 30%,var(--panel))}
h2{margin:0 56px 10px 0;font:700 34px/40px var(--title);letter-spacing:1px;color:var(--titlecolor);overflow-wrap:anywhere}
h3{margin:14px 0 4px;font:700 14px/20px var(--body);color:var(--border)}
.row{display:flex;align-items:center;gap:14px;height:44px}
.name{flex:0 0 158px;font-size:17px;line-height:20px;font-weight:600}
button{font:600 15px/20px var(--body);color:inherit;background:var(--key);border:2px solid var(--line);border-radius:0;cursor:pointer;padding:0}
button:hover{border-color:var(--text)}
button:focus-visible,input:focus-visible,.seg input:focus-visible+span{outline:3px solid var(--text);outline-offset:2px}
img{display:block;margin:auto;height:24px;pointer-events:none}
.mute{flex:0 0 40px;height:40px}
.mute img{width:28px;object-fit:contain;object-position:left}.mute .off{display:none}.mute[aria-pressed=true] .off{display:block}.mute[aria-pressed=true] .on{display:none}
.mute[aria-pressed=true]{background:var(--well)}
.close{position:absolute;top:18px;right:24px;width:44px;height:44px}
input[type=range]{-webkit-appearance:none;appearance:none;flex:1;min-width:0;height:32px;margin:0;background:none;cursor:pointer}
input[type=range]::-webkit-slider-runnable-track{height:12px;border:2px solid var(--line);background:linear-gradient(var(--accent),var(--accent)) 0/var(--fill,100%) 100% no-repeat var(--well)}
input[type=range]::-moz-range-track{height:8px;border:2px solid var(--line);background:var(--well)}
input[type=range]::-moz-range-progress{height:8px;background:var(--accent)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:28px;margin-top:-10px;background:var(--text);border:2px solid var(--panel);border-radius:0}
input[type=range]::-moz-range-thumb{width:12px;height:24px;background:var(--text);border:2px solid var(--panel);border-radius:0}
.muted input[type=range]{--fill:0%!important}.muted input[type=range]::-moz-range-progress{background:none}
.muted input[type=range]::-webkit-slider-thumb{background:var(--line)}.muted input[type=range]::-moz-range-thumb{background:var(--line)}
.value{flex:0 0 44px;text-align:right;font-size:15px;font-variant-numeric:tabular-nums}
.seg{display:flex;border:2px solid var(--line)}
.seg label{position:relative}
.seg input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.seg span{display:block;min-width:92px;padding:6px 14px;text-align:center;font-size:15px;line-height:20px;font-weight:600;background:var(--well)}
.seg input:checked+span{background:var(--border);color:var(--onborder)}
.foot{display:flex;justify-content:space-between;gap:12px;margin-top:16px}
.foot button{padding:8px 18px;min-height:44px}
.done{background:var(--accent);border-color:var(--accent);color:var(--onaccent)}
@media (max-width:600px){
.modal .panel{width:calc(100vw - 24px);padding:16px 16px 20px}
.modal h2{font-size:28px;line-height:36px}
.modal .close{top:12px;right:12px}
.modal .row{gap:10px}
.modal .name{flex-basis:108px;font-size:15px}
.modal .value{flex-basis:40px}
.modal .seg span{min-width:0;padding:6px 12px}
}`;

  /* ---------- small helpers ---------- */

  function make(tag, props, children) {
    const el = document.createElement(tag);
    Object.keys(props || {}).forEach((k) => {
      if (k === 'text') el.textContent = props[k];
      else if (k === 'class') el.className = props[k];
      else el.setAttribute(k, props[k]);
    });
    (children || []).forEach((c) => el.appendChild(c));
    return el;
  }

  // The story's own icons: assets/SoundOn.svg, SoundOff.svg and SoundOff4x.png
  const ON = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjIiIGhlaWdodD0iNTkiIHZpZXdCb3g9IjAgMCA2MiA1OSIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBpZD0iQnV0dG9uL0ljb24vU291bmRPbiI+PGcgaWQ9IkJ1dHRvbi9JY29uL1NvdW5kT25fMiI+PGcgaWQ9IlZlY3RvciIgZmlsdGVyPSJ1cmwoI2ZpbHRlcjBfZGlfODg0XzQyMTA2KSI+PHBhdGggZD0iTTMwLjU4NjYgMS4wNzQyNUwxOC40NTQ2IDExLjM3OTZMMTMuNDY3NiAxNS42MTYxSDQuNzAxOTJDNC4yMTcxNCAxNS42MTIzIDMuNzM2NCAxNS43MDU1IDMuMjg3NDMgMTUuODkwNEMyLjgzODQ2IDE2LjA3NTMgMi40MzAxMyAxNi4zNDgxIDIuMDg1OTkgMTYuNjkzM0MxLjc0MTg2IDE3LjAzODUgMS40Njg3MiAxNy40NDkxIDEuMjgyMzMgMTcuOTAxNUMxLjA5NTk0IDE4LjM1MzkgMC45OTk5ODUgMTguODM5MSAxIDE5LjMyOTJWMzYuNjQzN0MxLjAwMjUzIDM3LjYyNzcgMS4zOTAzMyAzOC41NzA2IDIuMDc4NjMgMzkuMjY2NEMyLjc2NjkzIDM5Ljk2MjIgMy42OTk3NSA0MC4zNTQyIDQuNjczMTUgNDAuMzU2N0gxMy40Njc2TDE4LjQ0NTEgNDQuNTgzNkwzMC41ODY2IDU0LjkyNzdDMzEuMjQzNyA1NS40ODc5IDMyLjA0NTUgNTUuODQ2NCAzMi44OTc1IDU1Ljk2MTFDMzMuNzQ5NiA1Ni4wNzU4IDM0LjYxNjMgNTUuOTQxOCAzNS4zOTU1IDU1LjU3NUMzNi4xNzQ3IDU1LjIwODIgMzYuODMzOSA1NC42MjM4IDM3LjI5NTMgNTMuODkwN0MzNy43NTY4IDUzLjE1NzcgMzguMDAxMyA1Mi4zMDY1IDM4IDUxLjQzNzZWNC41NjQzQzM4LjAwMTMgMy42OTU0MiAzNy43NTY4IDIuODQ0MjcgMzcuMjk1MyAyLjExMTIyQzM2LjgzMzkgMS4zNzgxNyAzNi4xNzQ3IDAuNzkzNzc4IDM1LjM5NTUgMC40MjY5NTFDMzQuNjE2MyAwLjA2MDEyNTMgMzMuNzQ5NiAtMC4wNzM4NDE4IDMyLjg5NzUgMC4wNDA4NDU2QzMyLjA0NTUgMC4xNTU1MzMgMzEuMjQzNyAwLjUxNDA5MyAzMC41ODY2IDEuMDc0MjVaIiBmaWxsPSIjRTJFMkZGIi8+PC9nPjxnIGlkPSJWZWN0b3JfMiIgZmlsdGVyPSJ1cmwoI2ZpbHRlcjFfZGlfODg0XzQyMTA2KSI+PHBhdGggZD0iTTU1LjkzMTEgMTUuMDY5MkM1NS4yODA4IDE0LjM4NTEgNTQuMzk5NyAxNC4wMDEgNTMuNDgxMiAxNC4wMDFDNTIuNTYyNiAxNC4wMDEgNTEuNjgxNiAxNC4zODUxIDUxLjAzMTMgMTUuMDY5MkM1MC43MDQ4IDE1LjQwNTYgNTAuNDQ1NCAxNS44MDc1IDUwLjI2ODMgMTYuMjUxMUM1MC4wOTEyIDE2LjY5NDcgNTAgMTcuMTcxMiA1MCAxNy42NTI2QzUwIDE4LjEzMzkgNTAuMDkxMiAxOC42MTA0IDUwLjI2ODMgMTkuMDU0QzUwLjQ0NTQgMTkuNDk3NyA1MC43MDQ4IDE5Ljg5OTUgNTEuMDMxMyAyMC4yMzU5QzUyLjk4MDEgMjIuMzAwOSA1NC4wNzQyIDI1LjA5NTYgNTQuMDc0MiAyOC4wMDg5QzU0LjA3NDIgMzAuOTIyMSA1Mi45ODAxIDMzLjcxNjggNTEuMDMxMyAzNS43ODE4QzUwLjcwNDggMzYuMTE4MiA1MC40NDU0IDM2LjUyMDEgNTAuMjY4MyAzNi45NjM3QzUwLjA5MTIgMzcuNDA3MyA1MCAzNy44ODM4IDUwIDM4LjM2NTJDNTAgMzguODQ2NSA1MC4wOTEyIDM5LjMyMyA1MC4yNjgzIDM5Ljc2NjZDNTAuNDQ1NCA0MC4yMTAzIDUwLjcwNDggNDAuNjEyMSA1MS4wMzEzIDQwLjk0ODVDNTEuMzQ2MSA0MS4yODk5IDUxLjcyNDEgNDEuNTU5NCA1Mi4xNDE4IDQxLjc0MDNDNTIuNTU5NSA0MS45MjEyIDUzLjAwOCA0Mi4wMDk2IDUzLjQ1OTUgNDIuMDAwMkM1My45MTc2IDQyLjAxMDUgNTQuMzcyOCA0MS45MjI2IDU0Ljc5NzcgNDEuNzQxOUM1NS4yMjI1IDQxLjU2MTEgNTUuNjA4MSA0MS4yOTEyIDU1LjkzMTEgNDAuOTQ4NUM1OS4xNzczIDM3LjUxMjEgNjEgMzIuODU5MyA2MSAyOC4wMDg5QzYxIDIzLjE1ODQgNTkuMTc3MyAxOC41MDU2IDU1LjkzMTEgMTUuMDY5MloiIGZpbGw9IiNFMkUyRkYiLz48L2c+PGcgaWQ9IlZlY3Rvcl8zIiBzdHlsZT0ibWl4LWJsZW5kLW1vZGU6Y29sb3IiPjxwYXRoIGQ9Ik0zMC41ODY2IDEuMDc0MjVMMTguNDU0NiAxMS4zNzk2TDE0LjAyNzYgMTUuMTQwNEMxMy42NjYxIDE1LjQ0NzUgMTMuMjA3MiAxNS42MTYxIDEyLjczMjggMTUuNjE2MUg0LjcwMTkyQzQuMjE3MTQgMTUuNjEyMyAzLjczNjQgMTUuNzA1NSAzLjI4NzQzIDE1Ljg5MDRDMi44Mzg0NiAxNi4wNzUzIDIuNDMwMTMgMTYuMzQ4MSAyLjA4NTk5IDE2LjY5MzNDMS43NDE4NiAxNy4wMzg1IDEuNDY4NzIgMTcuNDQ5MSAxLjI4MjMzIDE3LjkwMTVDMS4wOTU5NCAxOC4zNTM5IDAuOTk5OTg1IDE4LjgzOTEgMSAxOS4zMjkyVjM2LjY0MzdDMS4wMDI1MyAzNy42Mjc3IDEuMzkwMzMgMzguNTcwNiAyLjA3ODYzIDM5LjI2NjRDMi43NjY5MyAzOS45NjIyIDMuNjk5NzUgNDAuMzU0MiA0LjY3MzE1IDQwLjM1NjdIMTIuNzMzQzEzLjIwNzIgNDAuMzU2NyAxMy42NjYxIDQwLjUyNTMgMTQuMDI3NiA0MC44MzIzTDE4LjQ0NSA0NC41ODM2TDMwLjU4NjYgNTQuOTI3N0MzMS4yNDM3IDU1LjQ4NzkgMzIuMDQ1NSA1NS44NDY0IDMyLjg5NzUgNTUuOTYxMUMzMy43NDk2IDU2LjA3NTggMzQuNjE2MyA1NS45NDE4IDM1LjM5NTUgNTUuNTc1QzM2LjE3NDcgNTUuMjA4MiAzNi44MzM5IDU0LjYyMzggMzcuMjk1MyA1My44OTA3QzM3Ljc1NjggNTMuMTU3NyAzOC4wMDEzIDUyLjMwNjUgMzggNTEuNDM3NlY0LjU2NDNDMzguMDAxMyAzLjY5NTQyIDM3Ljc1NjggMi44NDQyNyAzNy4yOTUzIDIuMTExMjJDMzYuODMzOSAxLjM3ODE3IDM2LjE3NDcgMC43OTM3NzggMzUuMzk1NSAwLjQyNjk1MUMzNC42MTYzIDAuMDYwMTI1MyAzMy43NDk2IC0wLjA3Mzg0MTggMzIuODk3NSAwLjA0MDg0NTZDMzIuMDQ1NSAwLjE1NTUzMyAzMS4yNDM3IDAuNTE0MDkzIDMwLjU4NjYgMS4wNzQyNVoiIGZpbGw9InVybCgjcGFpbnQwX2xpbmVhcl84ODRfNDIxMDYpIiBmaWxsLW9wYWNpdHk9IjAuNCIvPjwvZz48ZyBpZD0iVmVjdG9yXzQiIHN0eWxlPSJtaXgtYmxlbmQtbW9kZTpjb2xvciI+PHBhdGggZD0iTTU1LjkzMTEgMTUuMDY5MkM1NS4yODA4IDE0LjM4NTEgNTQuMzk5NyAxNC4wMDEgNTMuNDgxMiAxNC4wMDFDNTIuNTYyNiAxNC4wMDEgNTEuNjgxNiAxNC4zODUxIDUxLjAzMTMgMTUuMDY5MkM1MC43MDQ4IDE1LjQwNTYgNTAuNDQ1NCAxNS44MDc1IDUwLjI2ODMgMTYuMjUxMUM1MC4wOTEyIDE2LjY5NDcgNTAgMTcuMTcxMiA1MCAxNy42NTI2QzUwIDE4LjEzMzkgNTAuMDkxMiAxOC42MTA0IDUwLjI2ODMgMTkuMDU0QzUwLjQ0NTQgMTkuNDk3NyA1MC43MDQ4IDE5Ljg5OTUgNTEuMDMxMyAyMC4yMzU5QzUyLjk4MDEgMjIuMzAwOSA1NC4wNzQyIDI1LjA5NTYgNTQuMDc0MiAyOC4wMDg5QzU0LjA3NDIgMzAuOTIyMSA1Mi45ODAxIDMzLjcxNjggNTEuMDMxMyAzNS43ODE4QzUwLjcwNDggMzYuMTE4MiA1MC40NDU0IDM2LjUyMDEgNTAuMjY4MyAzNi45NjM3QzUwLjA5MTIgMzcuNDA3MyA1MCAzNy44ODM4IDUwIDM4LjM2NTJDNTAgMzguODQ2NSA1MC4wOTEyIDM5LjMyMyA1MC4yNjgzIDM5Ljc2NjZDNTAuNDQ1NCA0MC4yMTAzIDUwLjcwNDggNDAuNjEyMSA1MS4wMzEzIDQwLjk0ODVDNTEuMzQ2MSA0MS4yODk5IDUxLjcyNDEgNDEuNTU5NCA1Mi4xNDE4IDQxLjc0MDNDNTIuNTU5NSA0MS45MjEyIDUzLjAwOCA0Mi4wMDk2IDUzLjQ1OTUgNDIuMDAwMkM1My45MTc2IDQyLjAxMDUgNTQuMzcyOCA0MS45MjI2IDU0Ljc5NzcgNDEuNzQxOUM1NS4yMjI1IDQxLjU2MTEgNTUuNjA4MSA0MS4yOTEyIDU1LjkzMTEgNDAuOTQ4NUM1OS4xNzczIDM3LjUxMjEgNjEgMzIuODU5MyA2MSAyOC4wMDg5QzYxIDIzLjE1ODQgNTkuMTc3MyAxOC41MDU2IDU1LjkzMTEgMTUuMDY5MloiIGZpbGw9InVybCgjcGFpbnQxX2xpbmVhcl84ODRfNDIxMDYpIiBmaWxsLW9wYWNpdHk9IjAuNCIvPjwvZz48L2c+PC9nPjxkZWZzPjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZGlfODg0XzQyMTA2IiB4PSIwIiB5PSIwLjAwMDk3NjU2MiIgd2lkdGg9IjM5IiBoZWlnaHQ9IjU5IiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+PGZlRmxvb2QgZmxvb2Qtb3BhY2l0eT0iMCIgcmVzdWx0PSJCYWNrZ3JvdW5kSW1hZ2VGaXgiLz48ZmVDb2xvck1hdHJpeCBpbj0iU291cmNlQWxwaGEiIHR5cGU9Im1hdHJpeCIgdmFsdWVzPSIwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAxMjcgMCIgcmVzdWx0PSJoYXJkQWxwaGEiLz48ZmVPZmZzZXQgZHk9IjIiLz48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSIwLjUiLz48ZmVDb21wb3NpdGUgaW4yPSJoYXJkQWxwaGEiIG9wZXJhdG9yPSJvdXQiLz48ZmVDb2xvck1hdHJpeCB0eXBlPSJtYXRyaXgiIHZhbHVlcz0iMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMC4yIDAiLz48ZmVCbGVuZCBtb2RlPSJub3JtYWwiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9ImVmZmVjdDFfZHJvcFNoYWRvd184ODRfNDIxMDYiLz48ZmVCbGVuZCBtb2RlPSJub3JtYWwiIGluPSJTb3VyY2VHcmFwaGljIiBpbjI9ImVmZmVjdDFfZHJvcFNoYWRvd184ODRfNDIxMDYiIHJlc3VsdD0ic2hhcGUiLz48ZmVDb2xvck1hdHJpeCBpbj0iU291cmNlQWxwaGEiIHR5cGU9Im1hdHJpeCIgdmFsdWVzPSIwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAxMjcgMCIgcmVzdWx0PSJoYXJkQWxwaGEiLz48ZmVPZmZzZXQgZHk9Ii0xLjUiLz48ZmVDb21wb3NpdGUgaW4yPSJoYXJkQWxwaGEiIG9wZXJhdG9yPSJhcml0aG1ldGljIiBrMj0iLTEiIGszPSIxIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ibWF0cml4IiB2YWx1ZXM9IjAgMCAwIDAgMC4yMDc4NDMgMCAwIDAgMCAwLjEyMTU2OSAwIDAgMCAwIDAuMjgyMzUzIDAgMCAwIDAuNSAwIi8+PGZlQmxlbmQgbW9kZT0ibm9ybWFsIiBpbjI9InNoYXBlIiByZXN1bHQ9ImVmZmVjdDJfaW5uZXJTaGFkb3dfODg0XzQyMTA2Ii8+PC9maWx0ZXI+PGZpbHRlciBpZD0iZmlsdGVyMV9kaV84ODRfNDIxMDYiIHg9IjQ5IiB5PSIxNC4wMDEiIHdpZHRoPSIxMyIgaGVpZ2h0PSIzMSIgZmlsdGVyVW5pdHM9InVzZXJTcGFjZU9uVXNlIiBjb2xvci1pbnRlcnBvbGF0aW9uLWZpbHRlcnM9InNSR0IiPjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+PGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB0eXBlPSJtYXRyaXgiIHZhbHVlcz0iMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMTI3IDAiIHJlc3VsdD0iaGFyZEFscGhhIi8+PGZlT2Zmc2V0IGR5PSIyIi8+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iMC41Ii8+PGZlQ29tcG9zaXRlIGluMj0iaGFyZEFscGhhIiBvcGVyYXRvcj0ib3V0Ii8+PGZlQ29sb3JNYXRyaXggdHlwZT0ibWF0cml4IiB2YWx1ZXM9IjAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAuMiAwIi8+PGZlQmxlbmQgbW9kZT0ibm9ybWFsIiBpbjI9IkJhY2tncm91bmRJbWFnZUZpeCIgcmVzdWx0PSJlZmZlY3QxX2Ryb3BTaGFkb3dfODg0XzQyMTA2Ii8+PGZlQmxlbmQgbW9kZT0ibm9ybWFsIiBpbj0iU291cmNlR3JhcGhpYyIgaW4yPSJlZmZlY3QxX2Ryb3BTaGFkb3dfODg0XzQyMTA2IiByZXN1bHQ9InNoYXBlIi8+PGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB0eXBlPSJtYXRyaXgiIHZhbHVlcz0iMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMTI3IDAiIHJlc3VsdD0iaGFyZEFscGhhIi8+PGZlT2Zmc2V0IGR5PSItMS41Ii8+PGZlQ29tcG9zaXRlIGluMj0iaGFyZEFscGhhIiBvcGVyYXRvcj0iYXJpdGhtZXRpYyIgazI9Ii0xIiBrMz0iMSIvPjxmZUNvbG9yTWF0cml4IHR5cGU9Im1hdHJpeCIgdmFsdWVzPSIwIDAgMCAwIDAuMjA3ODQzIDAgMCAwIDAgMC4xMjE1NjkgMCAwIDAgMCAwLjI4MjM1MyAwIDAgMCAwLjUgMCIvPjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW4yPSJzaGFwZSIgcmVzdWx0PSJlZmZlY3QyX2lubmVyU2hhZG93Xzg4NF80MjEwNiIvPjwvZmlsdGVyPjxsaW5lYXJHcmFkaWVudCBpZD0icGFpbnQwX2xpbmVhcl84ODRfNDIxMDYiIHgxPSIxOS41IiB5MT0iMC4wMDA5NzY1NjMiIHgyPSIxOS41IiB5Mj0iNTYuMDAxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agc3RvcC1jb2xvcj0iIzg2NzdFMiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0YzQUVFQyIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJwYWludDFfbGluZWFyXzg4NF80MjEwNiIgeDE9IjU1IiB5MT0iMTQuMDAxIiB4Mj0iNTUiIHkyPSI0Mi4wMDEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBzdG9wLWNvbG9yPSIjODY3N0UyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRjNBRUVDIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PC9zdmc+';
  const OFF = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjkiIGhlaWdodD0iNTkiIHZpZXdCb3g9IjAgMCA2OSA1OSIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBpZD0iQnV0dG9uL0ljb24vU291bmRPZmYiPjxnIGlkPSJCdXR0b24vSWNvbi9Tb3VuZE9mZl8yIj48ZyBpZD0iVmVjdG9yIiBmaWx0ZXI9InVybCgjZmlsdGVyMF9kaV84ODRfNDIxMTEpIj48cGF0aCBkPSJNMzAuNTgwOCAxLjA2MzM3TDE4LjQzOTQgMTEuMzgwNUwxMy40NzczIDE1LjYwODFINC42NzZDMy43MDE4NSAxNS42MTA3IDIuNzY4MzEgMTYuMDAyOCAyLjA3OTQ4IDE2LjY5ODdDMS4zOTA2NCAxNy4zOTQ2IDEuMDAyNTMgMTguMzM3NyAxIDE5LjMyMTlMMSAzNi42NjlDMC45OTk5OTcgMzcuNjU0OCAxLjM4Njk4IDM4LjYwMDQgMi4wNzYwOSAzOS4yOTg0QzIuNzY1MiAzOS45OTY0IDMuNzAwMTkgNDAuMzg5OCA0LjY3NiA0MC4zOTI0SDEzLjQ3NzNMMTguNDM5NCA0NC41OTFMMzAuNTgwOCA1NC45Mjc1QzMxLjIzODQgNTUuNDg3OCAzMi4wNDA5IDU1Ljg0NjQgMzIuODkzNiA1NS45NjExQzMzLjc0NjIgNTYuMDc1OCAzNC42MTM2IDU1Ljk0MTggMzUuMzkzNCA1NS41NzQ5QzM2LjE3MzIgNTUuMjA4IDM2LjgzMjkgNTQuNjIzNSAzNy4yOTQ4IDUzLjg5MDNDMzcuNzU2NiA1My4xNTcxIDM4LjAwMTMgNTIuMzA1OCAzOCA1MS40MzY3VjQuNTU0MTJDMzcuOTk3NCAzLjY4Njc1IDM3Ljc1MDMgMi44MzgwNyAzNy4yODc4IDIuMTA3MzZDMzYuODI1MiAxLjM3NjY1IDM2LjE2NjIgMC43OTQxMjggMzUuMzg3OSAwLjQyNzk0MkMzNC42MDk2IDAuMDYxNzU2MiAzMy43NDQyIC0wLjA3Mjk1MTggMzIuODkyOSAwLjAzOTU3NzJDMzIuMDQxNiAwLjE1MjEwNiAzMS4yMzk2IDAuNTA3MjE5IDMwLjU4MDggMS4wNjMzN1oiIGZpbGw9IiNFMkUyRkYiLz48L2c+PGcgaWQ9IlVuaW9uIiBmaWx0ZXI9InVybCgjZmlsdGVyMV9kaV84ODRfNDIxMTEpIj48cGF0aCBkPSJNNDYuOTI3MSAxNy45MjgxQzQ1LjY5MSAxOS4xNjQ0IDQ1LjY5MSAyMS4xNjg3IDQ2LjkyNzEgMjIuNDA1TDUyLjUyMzEgMjguMDAxTDQ2LjkyNzEgMzMuNTk3QzQ1LjY5MSAzNC44MzMyIDQ1LjY5MSAzNi44Mzc1IDQ2LjkyNzEgMzguMDczOEM0OC4xNjMzIDM5LjMxIDUwLjE2NzcgMzkuMzEgNTEuNDA0IDM4LjA3MzhMNTcgMzIuNDc3OEw2Mi41OTYgMzguMDczOEM2My44MzIyIDM5LjMxIDY1LjgzNjYgMzkuMzEgNjcuMDcyNyAzOC4wNzM4QzY4LjMwOTEgMzYuODM3NSA2OC4zMDkxIDM0LjgzMzIgNjcuMDcyNyAzMy41OTdMNjEuNDc2NyAyOC4wMDFMNjcuMDcyNyAyMi40MDVDNjguMzA5MSAyMS4xNjg3IDY4LjMwOTEgMTkuMTY0NCA2Ny4wNzI3IDE3LjkyODFDNjUuODM2NiAxNi42OTE5IDYzLjgzMjIgMTYuNjkxOSA2Mi41OTYgMTcuOTI4MUw1NyAyMy41MjQxTDUxLjQwNCAxNy45MjgxQzUwLjE2NzcgMTYuNjkxOSA0OC4xNjM1IDE2LjY5MTkgNDYuOTI3MSAxNy45MjgxWiIgZmlsbD0iI0UyRTJGRiIvPjwvZz48ZyBpZD0iR3JvdXAiPjxnIGlkPSJWZWN0b3JfMiIgc3R5bGU9Im1peC1ibGVuZC1tb2RlOmNvbG9yIj48cGF0aCBkPSJNMzAuNTgwOCAxLjA2MzM3TDE4LjQzOTQgMTEuMzgwNUwxNC4wMzc5IDE1LjEzMDVDMTMuNjc2IDE1LjQzODggMTMuMjE2MiAxNS42MDgxIDEyLjc0MDggMTUuNjA4MUg0LjY3NkMzLjcwMTg1IDE1LjYxMDcgMi43NjgzMSAxNi4wMDI4IDIuMDc5NDggMTYuNjk4N0MxLjM5MDY0IDE3LjM5NDYgMS4wMDI1MyAxOC4zMzc3IDEgMTkuMzIxOUwxIDM2LjY2OUMwLjk5OTk5NyAzNy42NTQ4IDEuMzg2OTggMzguNjAwNCAyLjA3NjA5IDM5LjI5ODRDMi43NjUyIDM5Ljk5NjQgMy43MDAxOSA0MC4zODk4IDQuNjc2IDQwLjM5MjRIMTIuNzQ0N0MxMy4yMTc3IDQwLjM5MjQgMTMuNjc1NSA0MC41NjAxIDE0LjAzNjYgNDAuODY1NkwxOC40Mzk0IDQ0LjU5MUwzMC41ODA4IDU0LjkyNzVDMzEuMjM4NCA1NS40ODc4IDMyLjA0MDkgNTUuODQ2NCAzMi44OTM2IDU1Ljk2MTFDMzMuNzQ2MiA1Ni4wNzU4IDM0LjYxMzYgNTUuOTQxOCAzNS4zOTM0IDU1LjU3NDlDMzYuMTczMiA1NS4yMDggMzYuODMyOSA1NC42MjM1IDM3LjI5NDggNTMuODkwM0MzNy43NTY2IDUzLjE1NzEgMzguMDAxMyA1Mi4zMDU4IDM4IDUxLjQzNjdWNC41NTQxMkMzNy45OTc0IDMuNjg2NzUgMzcuNzUwMyAyLjgzODA3IDM3LjI4NzggMi4xMDczNkMzNi44MjUyIDEuMzc2NjUgMzYuMTY2MiAwLjc5NDEyOCAzNS4zODc5IDAuNDI3OTQyQzM0LjYwOTYgMC4wNjE3NTYyIDMzLjc0NDIgLTAuMDcyOTUxOCAzMi44OTI5IDAuMDM5NTc3MkMzMi4wNDE2IDAuMTUyMTA2IDMxLjIzOTYgMC41MDcyMTkgMzAuNTgwOCAxLjA2MzM3WiIgZmlsbD0idXJsKCNwYWludDBfbGluZWFyXzg4NF80MjExMSkiIGZpbGwtb3BhY2l0eT0iMC40Ii8+PC9nPjxnIGlkPSJVbmlvbl8yIiBzdHlsZT0ibWl4LWJsZW5kLW1vZGU6Y29sb3IiPjxwYXRoIGQ9Ik00Ni45MjcxIDE3LjkyODFDNDUuNjkxIDE5LjE2NDQgNDUuNjkxIDIxLjE2ODcgNDYuOTI3MSAyMi40MDVMNTEuMTA4OSAyNi41ODY4QzUxLjg5IDI3LjM2NzggNTEuODkgMjguNjM0MiA1MS4xMDg5IDI5LjQxNTJMNDYuOTI3MSAzMy41OTdDNDUuNjkxIDM0LjgzMzIgNDUuNjkxIDM2LjgzNzUgNDYuOTI3MSAzOC4wNzM4QzQ4LjE2MzMgMzkuMzEgNTAuMTY3NyAzOS4zMSA1MS40MDQgMzguMDczOEw1NS41ODU4IDMzLjg5MkM1Ni4zNjY5IDMzLjExMDkgNTcuNjMzMiAzMy4xMTA5IDU4LjQxNDIgMzMuODkyTDYyLjU5NiAzOC4wNzM4QzYzLjgzMjIgMzkuMzEgNjUuODM2NiAzOS4zMSA2Ny4wNzI3IDM4LjA3MzhDNjguMzA5MSAzNi44Mzc1IDY4LjMwOTEgMzQuODMzMiA2Ny4wNzI3IDMzLjU5N0w2Mi44OTA5IDI5LjQxNTJDNjIuMTA5OSAyOC42MzQxIDYyLjEwOTkgMjcuMzY3OCA2Mi44OTA5IDI2LjU4NjdMNjcuMDcyNyAyMi40MDVDNjguMzA5MSAyMS4xNjg3IDY4LjMwOTEgMTkuMTY0NCA2Ny4wNzI3IDE3LjkyODFDNjUuODM2NiAxNi42OTE5IDYzLjgzMjIgMTYuNjkxOSA2Mi41OTYgMTcuOTI4MUw1OC40MTQyIDIyLjEwOTlDNTcuNjMzMiAyMi44OTEgNTYuMzY2OSAyMi44OTEgNTUuNTg1OCAyMi4xMDk5TDUxLjQwNCAxNy45MjgxQzUwLjE2NzcgMTYuNjkxOSA0OC4xNjM1IDE2LjY5MTkgNDYuOTI3MSAxNy45MjgxWiIgZmlsbD0idXJsKCNwYWludDFfbGluZWFyXzg4NF80MjExMSkiIGZpbGwtb3BhY2l0eT0iMC40Ii8+PC9nPjwvZz48L2c+PC9nPjxkZWZzPjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZGlfODg0XzQyMTExIiB4PSIwIiB5PSIwLjAwMDk3NjU2MiIgd2lkdGg9IjM5IiBoZWlnaHQ9IjU5IiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+PGZlRmxvb2QgZmxvb2Qtb3BhY2l0eT0iMCIgcmVzdWx0PSJCYWNrZ3JvdW5kSW1hZ2VGaXgiLz48ZmVDb2xvck1hdHJpeCBpbj0iU291cmNlQWxwaGEiIHR5cGU9Im1hdHJpeCIgdmFsdWVzPSIwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAxMjcgMCIgcmVzdWx0PSJoYXJkQWxwaGEiLz48ZmVPZmZzZXQgZHk9IjIiLz48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSIwLjUiLz48ZmVDb21wb3NpdGUgaW4yPSJoYXJkQWxwaGEiIG9wZXJhdG9yPSJvdXQiLz48ZmVDb2xvck1hdHJpeCB0eXBlPSJtYXRyaXgiIHZhbHVlcz0iMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMC4yIDAiLz48ZmVCbGVuZCBtb2RlPSJub3JtYWwiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9ImVmZmVjdDFfZHJvcFNoYWRvd184ODRfNDIxMTEiLz48ZmVCbGVuZCBtb2RlPSJub3JtYWwiIGluPSJTb3VyY2VHcmFwaGljIiBpbjI9ImVmZmVjdDFfZHJvcFNoYWRvd184ODRfNDIxMTEiIHJlc3VsdD0ic2hhcGUiLz48ZmVDb2xvck1hdHJpeCBpbj0iU291cmNlQWxwaGEiIHR5cGU9Im1hdHJpeCIgdmFsdWVzPSIwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAxMjcgMCIgcmVzdWx0PSJoYXJkQWxwaGEiLz48ZmVPZmZzZXQgZHk9Ii0xLjUiLz48ZmVDb21wb3NpdGUgaW4yPSJoYXJkQWxwaGEiIG9wZXJhdG9yPSJhcml0aG1ldGljIiBrMj0iLTEiIGszPSIxIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ibWF0cml4IiB2YWx1ZXM9IjAgMCAwIDAgMC4yMDc4NDMgMCAwIDAgMCAwLjEyMTU2OSAwIDAgMCAwIDAuMjgyMzUzIDAgMCAwIDAuNSAwIi8+PGZlQmxlbmQgbW9kZT0ibm9ybWFsIiBpbjI9InNoYXBlIiByZXN1bHQ9ImVmZmVjdDJfaW5uZXJTaGFkb3dfODg0XzQyMTExIi8+PC9maWx0ZXI+PGZpbHRlciBpZD0iZmlsdGVyMV9kaV84ODRfNDIxMTEiIHg9IjQ1IiB5PSIxNy4wMDEiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNSIgZmlsdGVyVW5pdHM9InVzZXJTcGFjZU9uVXNlIiBjb2xvci1pbnRlcnBvbGF0aW9uLWZpbHRlcnM9InNSR0IiPjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+PGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB0eXBlPSJtYXRyaXgiIHZhbHVlcz0iMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMTI3IDAiIHJlc3VsdD0iaGFyZEFscGhhIi8+PGZlT2Zmc2V0IGR5PSIyIi8+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iMC41Ii8+PGZlQ29tcG9zaXRlIGluMj0iaGFyZEFscGhhIiBvcGVyYXRvcj0ib3V0Ii8+PGZlQ29sb3JNYXRyaXggdHlwZT0ibWF0cml4IiB2YWx1ZXM9IjAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAuMiAwIi8+PGZlQmxlbmQgbW9kZT0ibm9ybWFsIiBpbjI9IkJhY2tncm91bmRJbWFnZUZpeCIgcmVzdWx0PSJlZmZlY3QxX2Ryb3BTaGFkb3dfODg0XzQyMTExIi8+PGZlQmxlbmQgbW9kZT0ibm9ybWFsIiBpbj0iU291cmNlR3JhcGhpYyIgaW4yPSJlZmZlY3QxX2Ryb3BTaGFkb3dfODg0XzQyMTExIiByZXN1bHQ9InNoYXBlIi8+PGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB0eXBlPSJtYXRyaXgiIHZhbHVlcz0iMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMTI3IDAiIHJlc3VsdD0iaGFyZEFscGhhIi8+PGZlT2Zmc2V0IGR5PSItMS41Ii8+PGZlQ29tcG9zaXRlIGluMj0iaGFyZEFscGhhIiBvcGVyYXRvcj0iYXJpdGhtZXRpYyIgazI9Ii0xIiBrMz0iMSIvPjxmZUNvbG9yTWF0cml4IHR5cGU9Im1hdHJpeCIgdmFsdWVzPSIwIDAgMCAwIDAuMjA3ODQzIDAgMCAwIDAgMC4xMjE1NjkgMCAwIDAgMCAwLjI4MjM1MyAwIDAgMCAwLjUgMCIvPjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW4yPSJzaGFwZSIgcmVzdWx0PSJlZmZlY3QyX2lubmVyU2hhZG93Xzg4NF80MjExMSIvPjwvZmlsdGVyPjxsaW5lYXJHcmFkaWVudCBpZD0icGFpbnQwX2xpbmVhcl84ODRfNDIxMTEiIHgxPSIxOS41IiB5MT0iMC4wMDA5NzY1NjIiIHgyPSIxOS41IiB5Mj0iNTYuMDAxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agc3RvcC1jb2xvcj0iIzg2NzdFMiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0YzQUVFQyIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJwYWludDFfbGluZWFyXzg4NF80MjExMSIgeDE9IjU3IiB5MT0iMTcuMDAxIiB4Mj0iNTciIHkyPSIzOS4wMDEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBzdG9wLWNvbG9yPSIjODY3N0UyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRjNBRUVDIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PC9zdmc+';
  const CROSS = 'data:image/png;base64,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';

  const icon = (src, cls) => make('img', { src, alt: '', class: cls || '' });

  // Dark or light text, whichever is easier to read on the given colour.
  function inkFor(color) {
    const probe = make('span');
    probe.style.color = color;
    document.documentElement.appendChild(probe);
    const rgb = (getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3)
      .map((v) => { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    probe.remove();
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] > 0.21 ? '#2A2826' : '#FFFFFF';
  }

  /* ---------- one set of choices for the whole story ---------- */

  const store = {
    el: null, deck: null, state: null, modal: null,

    opt(name) { const v = this.el && this.el.getAttribute(name); return v === null || v === undefined ? DEFAULTS[name] : v; },
    list(name) { return this.opt(name).split(',').map((t) => t.trim()).filter(Boolean); },
    key() { return this.opt('storage-key') || 'storybook-settings:' + location.pathname; },

    fresh() {
      const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const sound = () => ({ on: true, volume: 100 });
      return { music: sound(), effects: sound(), ambient: sound(), typing: !calm, flashing: !calm };
    },
    load() {
      const state = this.fresh();
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(this.key())); } catch (e) { /* private mode or damaged data */ }
      if (saved && typeof saved === 'object') {
        SOUNDS.forEach(([k]) => {
          const v = saved[k] || {};
          if (typeof v.on === 'boolean') state[k].on = v.on;
          if (v.volume >= 0 && v.volume <= 100) state[k].volume = Number(v.volume);
        });
        CHOICES.forEach(([k]) => { if (typeof saved[k] === 'boolean') state[k] = saved[k]; });
      }
      this.state = state;
    },
    changed() {
      try { localStorage.setItem(this.key(), JSON.stringify(this.state)); } catch (e) { /* still works until the page closes */ }
      this.apply();
      if (this.modal) this.modal.draw();
      this.el.dispatchEvent(new CustomEvent('settingschange', { bubbles: true, detail: JSON.parse(JSON.stringify(this.state)) }));
    },

    audios() { return this.deck && this.deck.getElementsBySelector ? this.deck.getElementsBySelector('gwd-audio') : [].slice.call(document.querySelectorAll('gwd-audio')); },
    groupOf(audio) { return SOUNDS.find(([, , prefix]) => this.opt(prefix) && audio.id.indexOf(this.opt(prefix)) === 0); },
    apply() {
      this.audios().forEach((audio) => {
        const group = this.groupOf(audio);
        if (!group) return;
        const s = this.state[group[0]];
        audio.volume = s.volume / 100;
        audio.muted = !s.on || s.volume === 0;
      });
      document.documentElement.classList.toggle('storybook-calm', !this.state.flashing);
    },
    // Rows that would do nothing in this story are left out.
    uses(key) {
      const sound = SOUNDS.find(([k]) => k === key);
      if (sound) return this.audios().some((a) => { const g = this.groupOf(a); return g && g[0] === key; });
      if (key === 'flashing') return this.list('flash-elements').length > 0;
      const find = '[gwd-text-effect*="typewriter"]';
      return !!(this.deck && this.deck.getElementsBySelector ? this.deck.getElementsBySelector(find).length : document.querySelector(find));
    },
    finishTyping(page) {
      if (this.state.typing || !page || !page.querySelector || !window.gwd || !gwd.texteffects) return;
      if (page.querySelector('[gwd-text-effect*="typewriter"]')) gwd.texteffects.goToAndPause(page, 600000);
    },
    click() {
      const id = this.opt('click-sound'), audio = id && this.audios().find((a) => a.id === id);
      if (!audio || audio.muted || !audio.nativeElement) return;
      audio.currentTime = 0;
      const playing = audio.nativeElement.play();
      if (playing && playing.catch) playing.catch(() => { /* the browser blocked it */ });
    },

    // A tap on a page button that has no event of its own.
    press(tap) {
      const kind = BUTTONS.find((k) => { const start = this.opt(k + '-buttons'); return start && tap.id.indexOf(start) === 0; });
      if (!kind || hasEvent[tap.id]) return;
      if (kind === 'settings') { this.click(); this.open(); return; }
      const pages = this.deck.getPages().filter((p) => !p.querySelector('storybook-settings'));
      const from = this.deck.getCurrentPage(), at = pages.indexOf(from), home = this.opt('home-page').trim().toLowerCase();
      const to = kind === 'home' ? pages.find((p) => (p.getAttribute('data-gwd-name') || '').trim().toLowerCase() === home)
        : at < 0 ? null : pages[at + (kind === 'next' ? 1 : -1)];
      if (!to || to === from) return;
      this.click();
      // Ambient sounds belong to their page. Music plays on until the reader goes home.
      this.audios().forEach((audio) => {
        const group = this.groupOf(audio), name = group && group[0];
        if (audio.pause && ((name === 'ambient' && from.contains(audio)) || (name === 'music' && kind === 'home'))) audio.pause();
      });
      (this.deck.closest('gwd-google-ad') || this.deck).goToPage(to.id, 'none', 1000, 'linear', 'top');
    },

    start(el) {
      if (this.el) return;
      this.el = el;
      this.deck = el.closest('gwd-pagedeck') || document.querySelector('gwd-pagedeck');
      this.load();
      const ids = this.list('flash-elements').map((id) => '#' + (window.CSS && CSS.escape ? CSS.escape(id) : id));
      // The typing effect can drop the space after a word. Keeping spaces as typed prevents that.
      let css = '[character-word-container-element]{white-space:pre!important}';
      if (ids.length) {
        css += '@keyframes storybook-calm{to{opacity:.45}}' +
          ids.map((i) => `.storybook-calm ${i}{opacity:0}.storybook-calm .gwd-play-animation ${i}{animation:storybook-calm 2.5s ease-out 1s 1 both!important}`).join('');
      }
      const touch = this.list('touch-elements').map((id) => '#' + (window.CSS && CSS.escape ? CSS.escape(id) : id));
      if (touch.length) css += `@media (hover:none){${touch.join()}{opacity:1!important}}`;
      document.head.appendChild(make('style', { text: css }));
      this.fitScreen();
      const ready = () => {
        this.tidyTyped();
        this.fitScreen();
        window.addEventListener('resize', () => this.fitScreen());
        const actions = window.gwd && gwd.actions && gwd.actions.gwdPagedeck;
        if (this.deck && actions && actions.goToPage) {
          const goToPage = actions.goToPage;
          actions.goToPage = function (receiver, pageId) {
            const page = store.deck.getPage && store.deck.getPage(pageId);
            if (page && page.querySelector('storybook-settings')) { store.open(); return undefined; }
            return goToPage.apply(this, arguments);
          };
        }
        this.apply();
      };
      if (this.deck) {
        this.deck.addEventListener('pagesregistered', () => setTimeout(() => this.apply(), 0));
        // While a page is still coming in, the page deck ignores a new page change, but the button's
        // sounds would still run. Ignore the whole tap, so music never gets ahead of the story.
        this.deck.addEventListener('pagetransitionend', () => { this.settled = this.deck.getCurrentPage(); });
        this.deck.addEventListener('action', (e) => {
          if (e.target.localName !== 'gwd-taparea') return;
          if (this.settled && this.deck.getCurrentPage() !== this.settled) e.stopImmediatePropagation();
          else this.press(e.target);
        }, true);
        this.deck.addEventListener('pagepresenting', (e) => { this.apply(); setTimeout(() => this.finishTyping(e.target), 0); });
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
      else ready();
    },
    // Make the whole story as large as the screen allows, in the middle.
    fitScreen() {
      const page = this.deck && this.deck.querySelector('gwd-page');
      if (!this.size && page) this.size = [parseFloat(page.getAttribute('data-gwd-width')), parseFloat(page.getAttribute('data-gwd-height'))];
      if (this.opt('fit-screen') !== 'on' || !this.size || !this.size[0] || !this.size[1]) return;
      const [w, h] = this.size, root = document.documentElement;
      if (!this.hint) {
        const color = this.opt('page-color');
        document.head.appendChild(make('style', { text:
          `html,body{height:100%!important;margin:0!important;overflow:hidden!important;background:${color}!important;touch-action:manipulation}` +
          `.storybook-fit{position:absolute!important;left:0!important;top:0!important;width:${w}px!important;height:${h}px!important;overflow:hidden!important;transform-origin:0 0!important;transform:var(--storybook-fit)!important}` +
          `.storybook-turn{position:fixed;left:16px;right:16px;margin:0;text-align:center;font:600 16px/24px ${this.opt('body-font')};color:${this.opt('text-color')}}` }));
        (this.deck.closest('gwd-google-ad') || this.deck).classList.add('storybook-fit');
        this.hint = make('p', { class: 'storybook-turn', text: this.opt('rotate-text') });
        this.hint.hidden = true;
        document.body.appendChild(this.hint);
      }
      const wide = root.clientWidth, tall = root.clientHeight, scale = Math.min(wide / w, tall / h);
      if (!(scale > 0)) return;
      this.scale = scale;
      const left = (wide - w * scale) / 2, top = (tall - h * scale) / 2;
      root.style.setProperty('--storybook-fit', `translate(${left}px,${top}px) scale(${scale})`);
      this.hint.hidden = !(tall > wide && scale < 0.65);
      this.hint.style.top = top + h * scale + 20 + 'px';
      if (this.modal) this.modal.fitWindow();
    },
    // Spaces are kept as typed, so line breaks and indents from the file must go first.
    // Otherwise the last word of a caption is pushed up a line.
    tidyTyped() {
      const pages = (this.deck && this.deck.getPages && this.deck.getPages()) || [];
      [document].concat(Array.from(pages)).forEach((root) => root.querySelectorAll('[gwd-text-effect]').forEach((el) => {
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
        let last = null, fresh = true;
        const endLine = () => { if (last) last.data = last.data.replace(/ $/, ''); last = null; fresh = true; };
        while (walk.nextNode()) {
          const node = walk.currentNode;
          if (node.nodeType === Node.ELEMENT_NODE) { if (/^(BR|P|DIV|LI)$/.test(node.tagName)) endLine(); continue; }
          let text = node.data.replace(/[ \t\r\n]+/g, ' ');
          if (fresh) text = text.replace(/^ /, '');
          if (text !== node.data) node.data = text;
          if (text) { last = node; fresh = text.endsWith(' '); }
        }
        endLine();
      }));
    },
    open() {
      if (!this.modal) this.modal = new View(make('div'), true);
      this.modal.show();
    },
    close() { if (this.modal) this.modal.hide(); }
  };

  /* ---------- the panel, used for the window and for the design preview ---------- */

  class View {
    constructor(host, modal) {
      this.host = host;
      this.modal = modal;
      this.root = host.shadowRoot || host.attachShadow({ mode: 'open' });
      this.rows = {};
      this.build();
    }

    build() {
      const o = (n) => store.opt(n), sections = store.list('section-texts'), options = store.list('option-texts');
      const live = (k) => !this.modal || store.uses(k);
      const panel = this.panel = make('div', this.modal
        ? { class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'title', tabindex: '-1' } : { class: 'panel' });
      [['--panel', 'panel-color'], ['--text', 'text-color'], ['--border', 'frame-color'], ['--accent', 'accent-color'], ['--titlecolor', 'title-color'], ['--title', 'title-font'], ['--body', 'body-font']]
        .forEach(([v, a]) => panel.style.setProperty(v, o(a)));
      panel.style.setProperty('--onborder', inkFor(o('frame-color')));
      panel.style.setProperty('--onaccent', inkFor(o('accent-color')));
      const button = (cls, props, act) => { const b = make('button', Object.assign({ type: 'button', class: cls }, props)); b.addEventListener('click', act); return b; };
      const x = button('close', { 'aria-label': o('done-text') }, () => store.close());
      x.appendChild(icon(CROSS));
      panel.append(make('h2', { id: 'title', text: o('title-text') }), x);

      const sounds = SOUNDS.filter(([k]) => live(k)), choices = CHOICES.filter(([k]) => live(k));
      if (sounds.length) panel.appendChild(make('h3', { text: sections[0] || 'Sound' }));
      sounds.forEach(([k, label]) => {
        const name = o(label), mute = button('mute', { 'aria-label': name }, () => {
          const s = store.state[k], silent = !s.on || s.volume === 0;
          s.on = silent;
          if (silent && s.volume === 0) s.volume = 50;
          store.changed();
          store.click();
        });
        mute.append(icon(ON, 'on'), icon(OFF, 'off'));
        const range = make('input', { type: 'range', min: 0, max: 100, step: 5, 'aria-label': name });
        range.addEventListener('input', () => {
          const s = store.state[k];
          s.volume = Number(range.value);
          s.on = s.volume > 0;
          store.changed();
        });
        range.addEventListener('change', () => { if (k === 'effects') store.click(); });
        const value = make('span', { class: 'value' });
        const row = make('div', { class: 'row', 'data-key': k }, [make('span', { class: 'name', text: name }), mute, range, value]);
        this.rows[k] = { row, mute, range, value };
        panel.appendChild(row);
      });
      if (choices.length) panel.appendChild(make('h3', { text: sections[1] || 'Reading' }));
      choices.forEach(([k, label, first]) => {
        const seg = make('div', { class: 'seg' }), inputs = [true, false].map((on, i) => {
          const input = make('input', { type: 'radio', name: k, value: on ? 'on' : 'off' });
          input.addEventListener('change', () => {
            store.state[k] = on;
            store.changed();
            store.click();
            if (k === 'typing' && store.deck && store.deck.getCurrentPage) store.finishTyping(store.deck.getCurrentPage());
          });
          seg.appendChild(make('label', {}, [input, make('span', { text: options[first + i] || DEFAULTS['option-texts'].split(', ')[first + i] })]));
          return input;
        });
        this.rows[k] = { inputs };
        panel.appendChild(make('div', { class: 'row', 'data-key': k, role: 'radiogroup', 'aria-label': o(label) }, [make('span', { class: 'name', text: o(label) }), seg]));
      });
      panel.appendChild(make('div', { class: 'foot' }, [
        button('reset', { text: o('reset-text') }, () => { store.reset(); store.click(); }),
        button('done', { text: o('done-text') }, () => store.close())]));

      this.back = make('div', { class: this.modal ? 'back modal' : 'back' }, [panel]);
      this.root.textContent = '';
      this.root.append(make('style', { text: CSS }), this.back);
      if (this.modal) {
        this.host.hidden = true;
        // After a touch, phones also send a mouse press. It must not close the window it just opened.
        this.back.addEventListener('mousedown', (e) => {
          if (e.target !== this.back) return;
          e.preventDefault();
          if (Date.now() - this.shownAt > 500) store.close();
        });
        this.back.addEventListener('keydown', (e) => this.keys(e));
      } else {
        panel.setAttribute('inert', '');
      }
      this.draw();
    }

    draw() {
      SOUNDS.forEach(([k]) => {
        const r = this.rows[k], s = store.state[k];
        if (!r) return;
        const silent = !s.on || s.volume === 0, off = store.list('option-texts')[3] || 'Off';
        r.row.classList.toggle('muted', silent);
        r.mute.setAttribute('aria-pressed', String(silent));
        r.range.value = s.volume;
        r.range.style.setProperty('--fill', s.volume + '%');
        r.value.textContent = silent ? off : s.volume + '%';
        r.range.setAttribute('aria-valuetext', r.value.textContent);
      });
      CHOICES.forEach(([k]) => { if (this.rows[k]) this.rows[k].inputs[store.state[k] ? 0 : 1].checked = true; });
    }

    fit(width, height, most) {
      const wide = this.panel.offsetWidth || WIDTH - 8, tall = this.panel.offsetHeight || HEIGHT;
      const scale = Math.min(most || 1, width / (wide + 8), height / (tall + 16));
      this.panel.style.transform = scale !== 1 && scale > 0 ? `scale(${scale})` : '';
    }

    fitWindow() {
      if (!this.host.hidden) this.fit(this.host.clientWidth, this.host.clientHeight, Math.max(1, store.scale || 1));
    }

    show() {
      if (!this.host.hidden) return;
      this.shownAt = Date.now();
      this.before = document.activeElement;
      this.host.style.cssText = 'position:fixed;inset:0;z-index:1000';
      this.draw();
      document.body.appendChild(this.host);
      this.host.hidden = false;
      this.fitWindow();
      this.panel.focus({ preventScroll: true });
      store.el.dispatchEvent(new CustomEvent('settingsopen', { bubbles: true }));
    }

    hide() {
      if (this.host.hidden) return;
      this.host.hidden = true;
      this.host.style.display = 'none';
      store.click();
      if (this.before && this.before.focus) this.before.focus();
      store.el.dispatchEvent(new CustomEvent('settingsclose', { bubbles: true }));
    }

    // Keep the keyboard inside the window while it is open.
    keys(e) {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); store.close(); return; }
      if (e.key !== 'Tab') return;
      const items = [].slice.call(this.root.querySelectorAll('button,input[type=range],input[type=radio]:checked'));
      const at = this.root.activeElement, first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (at === first || at === this.panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
    }
  }

  store.reset = function () { this.state = this.fresh(); this.changed(); };

  /* ---------- the element ---------- */

  class StorybookSettings extends HTMLElement {
    static get observedAttributes() { return Object.keys(DEFAULTS); }
    connectedCallback() {
      store.start(this);
      if (this.view) return;
      this.view = new View(this, false);
      const fit = () => this.view.fit(this.clientWidth || WIDTH, this.clientHeight || HEIGHT);
      if (window.ResizeObserver) new ResizeObserver(fit).observe(this);
      fit();
    }
    attributeChangedCallback() {
      if (this.view) { this.view.build(); this.view.fit(this.clientWidth || WIDTH, this.clientHeight || HEIGHT); }
    }
    open() { store.open(); }
    close() { store.close(); }
    reset() { store.reset(); }
  }
  customElements.define('storybook-settings', StorybookSettings);
})();
