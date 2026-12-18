const surfaceCss = ({ prefix, component, selector }) => `
${selector} {
    background: var(--${prefix}-${component}-root-background);
    border: var(--${prefix}-${component}-root-border-width) solid var(--${prefix}-${component}-root-border-color);
    border-radius: var(--${prefix}-${component}-root-border-radius);
    color: var(--${prefix}-${component}-root-color);
}
`;

/** Flat skin rules leave resize, scroll and active-tab geometry to the components. */
export const ContainersCss = ({ prefix = 'mantle' } = {}) => `
.mantle-accordion {
    color: var(--${prefix}-accordion-root-color);
}

.mantle-accordion > .mantle-accordion-tab + .mantle-accordion-tab {
    margin-top: var(--${prefix}-accordion-root-gap);
}

.mantle-accordion > .mantle-accordion-tab > .mantle-accordion-header > .mantle-accordion-header-link {
    background: var(--${prefix}-accordion-header-background);
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-accordion-header-border-color);
    border-radius: var(--${prefix}-accordion-header-border-radius);
    color: var(--${prefix}-accordion-header-color);
    font-weight: var(--${prefix}-accordion-header-font-weight);
    gap: var(--${prefix}-accordion-header-gap);
    padding: var(--${prefix}-accordion-header-padding);
    transition: background var(--${prefix}-accordion-root-transition-duration), color var(--${prefix}-accordion-root-transition-duration), box-shadow var(--${prefix}-accordion-root-transition-duration);
}

.mantle-accordion > .mantle-accordion-tab > .mantle-accordion-header:not(.mantle-disabled) > .mantle-accordion-header-link:hover {
    background: var(--${prefix}-accordion-header-hover-background);
    color: var(--${prefix}-accordion-header-hover-color);
}

.mantle-accordion > .mantle-accordion-tab > .mantle-accordion-header.mantle-highlight > .mantle-accordion-header-link {
    background: var(--${prefix}-accordion-header-active-background);
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    color: var(--${prefix}-accordion-header-active-color);
}

.mantle-accordion > .mantle-accordion-tab > .mantle-accordion-header.mantle-highlight:not(.mantle-disabled) > .mantle-accordion-header-link:hover {
    background: var(--${prefix}-accordion-header-active-hover-background);
    color: var(--${prefix}-accordion-header-active-hover-color);
}

.mantle-accordion > .mantle-accordion-tab > .mantle-accordion-header:not(.mantle-disabled) > .mantle-accordion-header-link:focus-visible {
    box-shadow: var(--${prefix}-accordion-header-focus-shadow);
    outline: 0;
}

.mantle-accordion > .mantle-accordion-tab > .mantle-accordion-header.mantle-disabled {
    opacity: var(--${prefix}-accordion-root-disabled-opacity);
    pointer-events: none;
}

.mantle-accordion > .mantle-accordion-tab > .mantle-accordion-header .mantle-accordion-toggle-icon {
    color: var(--${prefix}-accordion-icon-color);
}

.mantle-accordion > .mantle-accordion-tab > .mantle-accordion-header.mantle-highlight .mantle-accordion-toggle-icon {
    color: var(--${prefix}-accordion-icon-active-color);
}

.mantle-accordion > .mantle-accordion-tab > .mantle-toggleable-content > .mantle-accordion-content {
    background: var(--${prefix}-accordion-content-background);
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-accordion-content-border-color);
    border-top: 0;
    border-radius: 0 0 var(--${prefix}-accordion-content-border-radius) var(--${prefix}-accordion-content-border-radius);
    color: var(--${prefix}-accordion-content-color);
    padding: var(--${prefix}-accordion-content-padding);
}

${surfaceCss({ prefix, component: 'card', selector: '.mantle-card' })}

.mantle-card {
    box-shadow: var(--${prefix}-card-root-shadow);
}

.mantle-card > .mantle-card-header {
    background: var(--${prefix}-card-header-background);
    border-radius: var(--${prefix}-card-header-border-radius) var(--${prefix}-card-header-border-radius) 0 0;
    color: var(--${prefix}-card-header-color);
}

.mantle-card > .mantle-card-header > img {
    border-top-left-radius: inherit;
    border-top-right-radius: inherit;
}

.mantle-card > .mantle-card-body {
    padding: var(--${prefix}-card-body-padding);
}

.mantle-card > .mantle-card-body > .mantle-card-title {
    color: var(--${prefix}-card-title-color);
    font-size: var(--${prefix}-card-title-font-size);
    font-weight: var(--${prefix}-card-title-font-weight);
    margin-bottom: var(--${prefix}-card-title-margin-bottom);
}

.mantle-card > .mantle-card-body > .mantle-card-subtitle {
    color: var(--${prefix}-card-subtitle-color);
    font-size: var(--${prefix}-card-subtitle-font-size);
    font-weight: var(--${prefix}-card-subtitle-font-weight);
    margin-bottom: var(--${prefix}-card-subtitle-margin-bottom);
}

.mantle-card > .mantle-card-body > .mantle-card-content {
    color: var(--${prefix}-card-content-color);
    padding: var(--${prefix}-card-content-padding-y) 0;
}

.mantle-card > .mantle-card-body > .mantle-card-footer {
    color: var(--${prefix}-card-footer-color);
    padding-top: var(--${prefix}-card-footer-padding-top);
}

.mantle-divider.mantle-divider-horizontal {
    margin: var(--${prefix}-divider-root-horizontal-margin);
}

.mantle-divider.mantle-divider-vertical {
    margin: var(--${prefix}-divider-root-vertical-margin);
}

.mantle-divider.mantle-divider-horizontal::before {
    border-top-width: var(--${prefix}-divider-root-border-width);
    border-top-color: var(--${prefix}-divider-root-border-color);
}

.mantle-divider.mantle-divider-vertical::before {
    border-left-width: var(--${prefix}-divider-root-border-width);
    border-left-color: var(--${prefix}-divider-root-border-color);
}

.mantle-divider.mantle-divider-horizontal.mantle-divider-solid::before { border-top-style: solid; }
.mantle-divider.mantle-divider-horizontal.mantle-divider-dashed::before { border-top-style: dashed; }
.mantle-divider.mantle-divider-horizontal.mantle-divider-dotted::before { border-top-style: dotted; }
.mantle-divider.mantle-divider-vertical.mantle-divider-solid::before { border-left-style: solid; }
.mantle-divider.mantle-divider-vertical.mantle-divider-dashed::before { border-left-style: dashed; }
.mantle-divider.mantle-divider-vertical.mantle-divider-dotted::before { border-left-style: dotted; }

.mantle-divider > .mantle-divider-content {
    background: var(--${prefix}-divider-content-background);
    color: var(--${prefix}-divider-content-color);
}

.mantle-divider.mantle-divider-horizontal > .mantle-divider-content {
    padding: var(--${prefix}-divider-content-horizontal-padding);
}

.mantle-divider.mantle-divider-vertical > .mantle-divider-content {
    padding: var(--${prefix}-divider-content-vertical-padding);
}

.mantle-divider > .mantle-divider-content:empty {
    background: transparent;
    padding: 0;
}

${surfaceCss({ prefix, component: 'fieldset', selector: '.mantle-fieldset' })}

.mantle-fieldset {
    padding: var(--${prefix}-fieldset-root-padding);
}

.mantle-fieldset > .mantle-fieldset-legend {
    background: var(--${prefix}-fieldset-legend-background);
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-fieldset-legend-border-color);
    border-radius: var(--${prefix}-fieldset-legend-border-radius);
    color: var(--${prefix}-fieldset-legend-color);
    font-weight: var(--${prefix}-fieldset-legend-font-weight);
    padding: 0;
}

.mantle-fieldset > .mantle-fieldset-legend > a,
.mantle-fieldset > .mantle-fieldset-legend > .mantle-fieldset-legend-text {
    border-radius: inherit;
    color: inherit;
    gap: var(--${prefix}-fieldset-legend-gap);
    padding: var(--${prefix}-fieldset-legend-padding);
    transition: background var(--${prefix}-fieldset-root-transition-duration), color var(--${prefix}-fieldset-root-transition-duration), box-shadow var(--${prefix}-fieldset-root-transition-duration);
}

.mantle-fieldset.mantle-fieldset-toggleable > .mantle-fieldset-legend > a[aria-expanded="true"] {
    background: var(--${prefix}-fieldset-legend-expanded-background);
    color: var(--${prefix}-fieldset-legend-expanded-color);
}

.mantle-fieldset.mantle-fieldset-toggleable > .mantle-fieldset-legend > a:hover {
    background: var(--${prefix}-fieldset-legend-hover-background);
    color: var(--${prefix}-fieldset-legend-hover-color);
}

.mantle-fieldset.mantle-fieldset-toggleable > .mantle-fieldset-legend > a[aria-expanded="true"]:hover {
    background: var(--${prefix}-fieldset-legend-hover-background);
    color: var(--${prefix}-fieldset-legend-hover-color);
}

.mantle-fieldset.mantle-fieldset-toggleable > .mantle-fieldset-legend > a:focus-visible {
    box-shadow: var(--${prefix}-fieldset-legend-focus-shadow);
    outline: 0;
}

.mantle-fieldset > .mantle-fieldset-legend .mantle-fieldset-toggler {
    color: var(--${prefix}-fieldset-icon-color);
}

.mantle-fieldset > .mantle-fieldset-legend > a[aria-expanded="true"] .mantle-fieldset-toggler {
    color: var(--${prefix}-fieldset-icon-expanded-color);
}

.mantle-fieldset > .mantle-toggleable-content > .mantle-fieldset-content {
    color: var(--${prefix}-fieldset-content-color);
    padding: var(--${prefix}-fieldset-content-padding);
}

${surfaceCss({ prefix, component: 'panel', selector: '.mantle-panel' })}

.mantle-panel > .mantle-panel-header {
    background: var(--${prefix}-panel-header-background);
    border-bottom: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-panel-header-border-color);
    border-radius: var(--${prefix}-panel-header-border-radius) var(--${prefix}-panel-header-border-radius) 0 0;
    color: var(--${prefix}-panel-header-color);
    gap: var(--${prefix}-panel-header-gap);
    padding: var(--${prefix}-panel-header-padding);
}

.mantle-panel > .mantle-panel-header > .mantle-panel-title {
    color: var(--${prefix}-panel-title-color);
    font-weight: var(--${prefix}-panel-title-font-weight);
}

.mantle-panel > .mantle-panel-header > .mantle-panel-icons {
    display: inline-flex;
    align-items: center;
    gap: var(--${prefix}-panel-icons-gap);
}

.mantle-panel .mantle-panel-toggler.mantle-panel-header-icon {
    background: var(--${prefix}-panel-toggler-background);
    border: 0;
    border-radius: var(--${prefix}-panel-toggler-border-radius);
    color: var(--${prefix}-panel-toggler-color);
    height: var(--${prefix}-panel-toggler-size);
    width: var(--${prefix}-panel-toggler-size);
    padding: 0;
    transition: background var(--${prefix}-panel-toggler-transition-duration), color var(--${prefix}-panel-toggler-transition-duration), box-shadow var(--${prefix}-panel-toggler-transition-duration);
}

.mantle-panel .mantle-panel-toggler.mantle-panel-header-icon[aria-expanded="true"] {
    color: var(--${prefix}-panel-toggler-expanded-color);
}

.mantle-panel .mantle-panel-toggler.mantle-panel-header-icon:enabled:hover,
.mantle-panel .mantle-panel-toggler.mantle-panel-header-icon[aria-expanded="true"]:enabled:hover {
    background: var(--${prefix}-panel-toggler-hover-background);
    color: var(--${prefix}-panel-toggler-hover-color);
}

.mantle-panel .mantle-panel-toggler.mantle-panel-header-icon:enabled:focus-visible {
    box-shadow: var(--${prefix}-panel-toggler-focus-shadow);
    outline: 0;
}

.mantle-panel .mantle-panel-toggler.mantle-panel-header-icon:disabled {
    opacity: var(--${prefix}-panel-toggler-disabled-opacity);
}

.mantle-panel > .mantle-toggleable-content > .mantle-panel-content {
    background: var(--${prefix}-panel-content-background);
    color: var(--${prefix}-panel-content-color);
    padding: var(--${prefix}-panel-content-padding);
}

.mantle-panel > .mantle-toggleable-content:last-child > .mantle-panel-content {
    border-bottom-left-radius: var(--${prefix}-panel-root-border-radius);
    border-bottom-right-radius: var(--${prefix}-panel-root-border-radius);
}

.mantle-panel > .mantle-panel-footer {
    background: var(--${prefix}-panel-footer-background);
    border-top: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-panel-footer-border-color);
    border-radius: 0 0 var(--${prefix}-panel-root-border-radius) var(--${prefix}-panel-root-border-radius);
    color: var(--${prefix}-panel-footer-color);
    padding: var(--${prefix}-panel-footer-padding);
}

.mantle-scrollpanel {
    background: var(--${prefix}-scrollpanel-root-background);
    border-radius: var(--${prefix}-scrollpanel-root-border-radius);
    color: var(--${prefix}-scrollpanel-root-color);
}

.mantle-scrollpanel > .mantle-scrollpanel-wrapper {
    border-radius: var(--${prefix}-scrollpanel-wrapper-border-radius);
}

.mantle-scrollpanel > .mantle-scrollpanel-wrapper > .mantle-scrollpanel-content {
    color: var(--${prefix}-scrollpanel-content-color);
}

.mantle-scrollpanel > .mantle-scrollpanel-bar {
    background: var(--${prefix}-scrollpanel-bar-background);
    border-radius: var(--${prefix}-scrollpanel-bar-border-radius);
    opacity: var(--${prefix}-scrollpanel-bar-opacity);
    transition: opacity var(--${prefix}-scrollpanel-bar-transition-duration) linear, background var(--${prefix}-scrollpanel-bar-transition-duration), box-shadow var(--${prefix}-scrollpanel-bar-transition-duration);
}

.mantle-scrollpanel:hover > .mantle-scrollpanel-bar,
.mantle-scrollpanel:focus-within > .mantle-scrollpanel-bar {
    opacity: var(--${prefix}-scrollpanel-bar-hover-opacity);
}

.mantle-scrollpanel > .mantle-scrollpanel-bar:hover {
    background: var(--${prefix}-scrollpanel-bar-hover-background);
}

.mantle-scrollpanel > .mantle-scrollpanel-bar.mantle-scrollpanel-grabbed,
.mantle-scrollpanel > .mantle-scrollpanel-bar:active {
    background: var(--${prefix}-scrollpanel-bar-active-background);
    opacity: var(--${prefix}-scrollpanel-bar-active-opacity);
}

.mantle-scrollpanel > .mantle-scrollpanel-bar:focus-visible {
    box-shadow: var(--${prefix}-scrollpanel-bar-focus-shadow);
    opacity: var(--${prefix}-scrollpanel-bar-active-opacity);
    outline: 0;
}

${surfaceCss({ prefix, component: 'splitter', selector: '.mantle-splitter' })}

.mantle-splitter > .mantle-splitter-panel {
    background: var(--${prefix}-splitter-panel-background);
    color: var(--${prefix}-splitter-panel-color);
}

.mantle-splitter-panel .mantle-splitter {
    border: 0;
}

.mantle-splitter > .mantle-splitter-gutter {
    background: var(--${prefix}-splitter-gutter-background);
    transition: background var(--${prefix}-splitter-gutter-transition-duration);
}

.mantle-splitter > .mantle-splitter-gutter:hover {
    background: var(--${prefix}-splitter-gutter-hover-background);
}

.mantle-splitter > .mantle-splitter-gutter.mantle-splitter-gutter-resizing,
.mantle-splitter > .mantle-splitter-gutter[data-p-splitter-gutter-resizing="true"] {
    background: var(--${prefix}-splitter-gutter-active-background);
}

.mantle-splitter > .mantle-splitter-gutter > .mantle-splitter-gutter-handle {
    background: var(--${prefix}-splitter-handle-background);
    border-radius: var(--${prefix}-splitter-handle-border-radius);
}

.mantle-splitter > .mantle-splitter-gutter:hover > .mantle-splitter-gutter-handle {
    background: var(--${prefix}-splitter-handle-hover-background);
}

.mantle-splitter > .mantle-splitter-gutter.mantle-splitter-gutter-resizing > .mantle-splitter-gutter-handle,
.mantle-splitter > .mantle-splitter-gutter[data-p-splitter-gutter-resizing="true"] > .mantle-splitter-gutter-handle {
    background: var(--${prefix}-splitter-handle-active-background);
}

.mantle-splitter > .mantle-splitter-gutter > .mantle-splitter-gutter-handle:focus-visible {
    background: var(--${prefix}-splitter-handle-focus-background);
    box-shadow: var(--${prefix}-splitter-handle-focus-shadow);
    outline: 0;
}

.mantle-splitter.mantle-splitter-horizontal > .mantle-splitter-gutter > .mantle-splitter-gutter-handle {
    height: var(--${prefix}-splitter-handle-length);
}

.mantle-splitter.mantle-splitter-vertical > .mantle-splitter-gutter > .mantle-splitter-gutter-handle {
    width: var(--${prefix}-splitter-handle-length);
}

.mantle-tabview {
    color: var(--${prefix}-tabview-root-color);
}

.mantle-tabview > .mantle-tabview-nav-container {
    position: relative;
}

.mantle-tabview > .mantle-tabview-nav-container > .mantle-tabview-nav-content {
    overflow: hidden;
}

.mantle-tabview.mantle-tabview-scrollable > .mantle-tabview-nav-container {
    background: var(--${prefix}-tabview-nav-background);
    border-radius: var(--${prefix}-tabview-root-border-radius) var(--${prefix}-tabview-root-border-radius) 0 0;
    display: flex;
}

.mantle-tabview.mantle-tabview-scrollable > .mantle-tabview-nav-container > .mantle-tabview-nav-content {
    flex: 1 1 0%;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
}

.mantle-tabview.mantle-tabview-scrollable > .mantle-tabview-nav-container > .mantle-tabview-nav-content::-webkit-scrollbar {
    display: none;
}

.mantle-tabview .mantle-tabview-nav {
    background: var(--${prefix}-tabview-nav-background);
    border: 0;
    border-bottom: var(--${prefix}-tabview-nav-border-width) solid var(--${prefix}-tabview-nav-border-color);
    border-radius: var(--${prefix}-tabview-root-border-radius) var(--${prefix}-tabview-root-border-radius) 0 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--${prefix}-tabview-nav-gap);
    list-style: none;
    margin: 0;
    padding: var(--${prefix}-tabview-nav-padding);
    position: relative;
}

.mantle-tabview.mantle-tabview-scrollable .mantle-tabview-nav {
    /* The container paints scrollable strips and both arrow backgrounds once. */
    background: transparent;
    box-sizing: border-box;
    flex-wrap: nowrap;
    /* Extend the list's underline through the complete scroll extent. */
    min-width: 100%;
    width: max-content;
}

.mantle-tabview .mantle-tabview-nav > li > .mantle-tabview-nav-link {
    background: var(--${prefix}-tabview-header-background);
    border: 0 solid var(--${prefix}-tabview-header-border-color);
    border-bottom-width: var(--${prefix}-tabview-nav-border-width);
    border-radius: var(--${prefix}-tabview-header-border-radius) var(--${prefix}-tabview-header-border-radius) 0 0;
    color: var(--${prefix}-tabview-header-color);
    cursor: pointer;
    display: flex;
    align-items: center;
    font-weight: var(--${prefix}-tabview-header-font-weight);
    gap: var(--${prefix}-tabview-header-gap);
    margin-bottom: calc(-1 * var(--${prefix}-tabview-nav-border-width));
    padding: var(--${prefix}-tabview-header-padding);
    text-decoration: none;
    white-space: nowrap;
    transition: background var(--${prefix}-tabview-header-transition-duration), color var(--${prefix}-tabview-header-transition-duration), box-shadow var(--${prefix}-tabview-header-transition-duration);
}

.mantle-tabview .mantle-tabview-nav > li:not(.mantle-disabled) > .mantle-tabview-nav-link:hover {
    background: var(--${prefix}-tabview-header-hover-background);
    color: var(--${prefix}-tabview-header-hover-color);
}

.mantle-tabview .mantle-tabview-nav > li.mantle-highlight > .mantle-tabview-nav-link,
.mantle-tabview .mantle-tabview-nav > li > .mantle-tabview-nav-link[aria-selected="true"],
.mantle-tabview .mantle-tabview-nav > li.mantle-highlight:not(.mantle-disabled) > .mantle-tabview-nav-link:hover {
    background: var(--${prefix}-tabview-header-selected-background);
    border-color: var(--${prefix}-tabview-header-selected-border-color);
    color: var(--${prefix}-tabview-header-selected-color);
}

.mantle-tabview .mantle-tabview-nav > li:not(.mantle-disabled) > .mantle-tabview-nav-link:focus-visible {
    box-shadow: var(--${prefix}-tabview-header-focus-shadow);
    outline: 0;
}

.mantle-tabview .mantle-tabview-nav > li.mantle-disabled {
    opacity: var(--${prefix}-tabview-header-disabled-opacity);
    pointer-events: none;
}

.mantle-tabview .mantle-tabview-nav-link > .mantle-tabview-close {
    color: var(--${prefix}-tabview-close-icon-color);
}

.mantle-tabview .mantle-tabview-nav > li:not(.mantle-disabled) .mantle-tabview-close:hover {
    color: var(--${prefix}-tabview-close-icon-hover-color);
}

.mantle-tabview .mantle-tabview-nav > li:not(.mantle-disabled) .mantle-tabview-close:focus-visible {
    box-shadow: var(--${prefix}-tabview-close-icon-focus-shadow);
    outline: 0;
}

.mantle-tabview .mantle-tabview-nav > .mantle-tabview-ink-bar {
    background: var(--${prefix}-tabview-inkbar-background);
    bottom: 0;
    height: var(--${prefix}-tabview-inkbar-height);
    position: absolute;
    pointer-events: none;
    transition: left var(--${prefix}-tabview-inkbar-transition-duration), width var(--${prefix}-tabview-inkbar-transition-duration);
}

.mantle-tabview > .mantle-tabview-panels {
    background: var(--${prefix}-tabview-panels-background);
    border-radius: 0 0 var(--${prefix}-tabview-panels-border-radius) var(--${prefix}-tabview-panels-border-radius);
    color: var(--${prefix}-tabview-panels-color);
    padding: var(--${prefix}-tabview-panels-padding);
}

.mantle-tabview > .mantle-tabview-panels > .mantle-tabview-panel.mantle-hidden {
    display: none;
}

.mantle-tabview > .mantle-tabview-nav-container > .mantle-tabview-nav-btn {
    background: var(--${prefix}-tabview-nav-button-background);
    border: 0;
    color: var(--${prefix}-tabview-nav-button-color);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: stretch;
    flex: 0 0 auto;
    height: auto;
    padding: 0;
    position: relative;
    inset: auto;
    width: var(--${prefix}-tabview-nav-button-width);
    z-index: 1;
}

.mantle-tabview > .mantle-tabview-nav-container > .mantle-tabview-nav-btn:enabled:hover {
    background: var(--${prefix}-tabview-nav-button-hover-background);
    color: var(--${prefix}-tabview-nav-button-hover-color);
}

.mantle-tabview > .mantle-tabview-nav-container > .mantle-tabview-nav-btn:enabled:focus-visible {
    box-shadow: var(--${prefix}-tabview-nav-button-focus-shadow);
    outline: 0;
}

@media (forced-colors: active) {
    .mantle-tabview .mantle-tabview-nav > li:not(.mantle-disabled) > .mantle-tabview-nav-link:focus-visible,
    .mantle-tabview .mantle-tabview-nav > li:not(.mantle-disabled) .mantle-tabview-close:focus-visible,
    .mantle-tabview > .mantle-tabview-nav-container > .mantle-tabview-nav-btn:enabled:focus-visible {
        outline: 2px solid Highlight;
        outline-offset: -2px;
    }
}

${surfaceCss({ prefix, component: 'toolbar', selector: '.mantle-toolbar' })}

.mantle-toolbar {
    gap: var(--${prefix}-toolbar-root-gap);
    padding: var(--${prefix}-toolbar-root-padding);
}

.mantle-toolbar > .mantle-toolbar-group-start,
.mantle-toolbar > .mantle-toolbar-group-left {
    gap: var(--${prefix}-toolbar-start-gap);
}

.mantle-toolbar > .mantle-toolbar-group-center {
    gap: var(--${prefix}-toolbar-center-gap);
}

.mantle-toolbar > .mantle-toolbar-group-end,
.mantle-toolbar > .mantle-toolbar-group-right {
    gap: var(--${prefix}-toolbar-end-gap);
}
`;
