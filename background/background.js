/*
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.
*/
'use strict';

import {
  configs,
  TST_ID,
  WS_ID,
  callTSTAPI,
  getTSTVersion,
} from '/common/common.js';

function log(...messages) {
  if (configs.debug)
    console.log(...messages);
}

function getStyle() {
  const base = `moz-extension://${location.host}`;
  return `
  tab-item:not(.subtree-collapsed) ::part(%EXTRA_CONTENTS_PART% container) {
    visibility: collapse;
  }

  ::part(%EXTRA_CONTENTS_PART% container) {
    --%EXTRA_CONTENTS_PART%-tab-size: calc(var(--tab-size) * ${Math.min(100, Math.max(1, configs.heightPercentage)) / 100});
    --contents-size: calc(var(--%EXTRA_CONTENTS_PART%-tab-size) - 0.4em);
    --throbber-size: var(--contents-size);
    --tab-surface: var(--tab-surface-regular);
    --tab-text: var(--tab-text-regular);
    --contextual-identity-marker-size: max(2px, calc(var(--contents-size) / 8));
  }

  ::part(%EXTRA_CONTENTS_PART% tab-container) {
    inset-block-start: calc(var(--tab-size) - var(--%EXTRA_CONTENTS_PART%-tab-size));
    inset-block-end: 0;
    inset-inline-start: 0;
    inset-inline-end: 0;
    line-height: 1;
    mask-image: linear-gradient(to left, transparent 0, black 2em);
    overflow: hidden;
    position: absolute;
    z-index: 4000;
  }
  :root.rtl ::part(%EXTRA_CONTENTS_PART% tab-container) {
    mask-image: linear-gradient(to right, transparent 0, black 2em);
  }

  ::part(%EXTRA_CONTENTS_PART% contextual-identity-marker) {
    background-color: var(--contextual-identity-color);
    position: absolute;
    z-index: 4010;
  }

  ::part(%EXTRA_CONTENTS_PART% tab) {
    border-left: var(--tab-highlighter-size) solid transparent;
    background: var(--tab-surface);
    color: var(--tab-text);
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    padding: 0.2em;
    position: relative;
  }

  :root[data-style="nova"] {
    ::part(%EXTRA_CONTENTS_PART%) {
      --tab-border-width: 1px;
    }
    ::part(%EXTRA_CONTENTS_PART% background) {
      background-color: var(--browser-background, var(--tabbar-bg, var(--bg-color, ButtonFace)));
      background-image: /* this is a hack to put another BG color on the base BG color */linear-gradient(to right, var(--browser-toolbar-background-color, transparent) 0%, var(--browser-toolbar-background-color, transparent) 100%), var(--browser-bg-images, none);
      /* The first layer is the base color, and the rest are images of the theme. Images are fixed to be aligned with the background of the sidebar, even if this tab is placed in a sticky container. The list is longer than the number of layers, because a short list is repeated for the following layers. */
      background-attachment: scroll, fixed, fixed, fixed, fixed, fixed, fixed, fixed;
      background-position: top left, var(--browser-bg-position, left);
      background-size: var(--browser-bg-size, auto);
      background-repeat: var(--browser-bg-repeat, none);
      border-radius: var(--contents-size);
      inset-block-start: 0;
      inset-block-end: 0;
      inset-inline-start: 0;
      inset-inline-end: 0;
      position: absolute;
      z-index: 10;
    }
    &.rtl ::part(%EXTRA_CONTENTS_PART% background) {
      background-position: var(--browser-bg-position, right);
    }
    ::part(%EXTRA_CONTENTS_PART% tab-container) {
      border-radius: var(--contents-size);
    }
    ::part(%EXTRA_CONTENTS_PART% tab-container)::before {
      content: "";
      display: none;
      inset-block-start: 0;
      inset-block-end: 0;
      inset-inline-start: 0;
      inset-inline-end: 0;
      position: absolute;
      z-index: 20;
    }
    ::part(%EXTRA_CONTENTS_PART% tab-container active)::before,
    ::part(%EXTRA_CONTENTS_PART% tab-container):hover::before {
      display: inline-block;
    }
    ::part(%EXTRA_CONTENTS_PART% tab-container):hover::before {
      background: var(--tab-surface-hover);
      border-radius: var(--contents-size);
      inset-block-start: 0;
      inset-block-end: 0;
      inset-inline-start: 0;
      inset-inline-end: 0;
    }
    &:not(.lwtheme-applied) {
      ::part(%EXTRA_CONTENTS_PART% background active),
      ::part(%EXTRA_CONTENTS_PART% background active):hover {
        background: var(--tab-border-color-accent);
        border-radius: var(--contents-size);
      }
      ::part(%EXTRA_CONTENTS_PART% tab-container active)::before,
      ::part(%EXTRA_CONTENTS_PART% tab-container active):hover::before {
        --tab-surface: var(--browser-selected-tab-bg, var(--browser-toolbar, var(--tab-background-color-selected)));
        background: var(--tab-surface);
        border-radius: var(--contents-size);
        content: " ";
        display: block;
        inset-block-start: var(--tab-border-width);
        inset-block-end: var(--tab-border-width);
        inset-inline-start: var(--tab-border-width);
        inset-inline-end: var(--tab-border-width);
        position: absolute;
      }
    }
    &.lwtheme-applied {
      ::part(%EXTRA_CONTENTS_PART% background active),
      ::part(%EXTRA_CONTENTS_PART% background active):hover {
        outline: var(--tab-border, var(--tab-outline));
        outline-color: var(--browser-tab-highlighter, var(--tab-border-color-selected, var(--tab-selected-outline-color)));
        outline-offset: var(--tab-outline-offset);
      }
    }
    /* The line of container tabs is placed outside of the pill with a gap, like the Nova style of TST.
       It is vertically centered to the pill, because the pill is placed at the bottom of the box. */
    ::part(%EXTRA_CONTENTS_PART% container) {
      --contextual-identity-line-thickness: var(--tab-context-line-thickness, 2px);
      --contextual-identity-line-gap: var(--tab-context-line-gap, 2px);
      /* 16px is a half of the height of ordinary tabs of TST, so it is a half of the height of the pill here. */
      --contextual-identity-line-length: min(var(--tab-context-line-short-length, 16px), calc(var(--%EXTRA_CONTENTS_PART%-tab-size) / 2));
      --contextual-identity-line-clearance: calc(var(--contextual-identity-line-gap) + var(--contextual-identity-line-thickness));
    }
    ::part(%EXTRA_CONTENTS_PART% contextual-identity-marker) {
      /* border guarantees that it's snapped to device pixels */
      border: 0 solid transparent;
      border-inline-width: calc(var(--contextual-identity-line-thickness) / 2);
      border-radius: 0;
      height: var(--contextual-identity-line-length);
      /* the same range as the pill, to be centered to it */
      inset-block: calc(var(--tab-size) - var(--%EXTRA_CONTENTS_PART%-tab-size)) 0;
      margin-block: auto;
      width: 0;
    }
    &.regular ::part(%EXTRA_CONTENTS_PART% contextual-identity-marker) {
      border-end-end-radius: var(--contextual-identity-line-thickness);
      border-start-end-radius: var(--contextual-identity-line-thickness);
      inset-inline: auto 0;
    }
    &.inverted ::part(%EXTRA_CONTENTS_PART% contextual-identity-marker) {
      border-end-start-radius: var(--contextual-identity-line-thickness);
      border-start-start-radius: var(--contextual-identity-line-thickness);
      inset-inline: 0 auto;
    }
    /* The pill leaves room for the line, and the close box must not cover the line. */
    &.regular ::part(%EXTRA_CONTENTS_PART% tab-container has-contextual-identity),
    &.regular ::part(%EXTRA_CONTENTS_PART% closebox-container has-contextual-identity) {
      inset-inline-end: var(--contextual-identity-line-clearance);
    }
    &.inverted ::part(%EXTRA_CONTENTS_PART% tab-container has-contextual-identity) {
      inset-inline-start: var(--contextual-identity-line-clearance);
    }
    /* The border of the active tab takes the color of the container, except in the forced colors mode. */
    &:not(.forced-colors) {
      &:not(.lwtheme-applied) {
        ::part(%EXTRA_CONTENTS_PART% background active has-contextual-identity),
        ::part(%EXTRA_CONTENTS_PART% background active has-contextual-identity):hover {
          background: var(--contextual-identity-color);
        }
      }
      &.lwtheme-applied {
        ::part(%EXTRA_CONTENTS_PART% background active has-contextual-identity),
        ::part(%EXTRA_CONTENTS_PART% background active has-contextual-identity):hover {
          outline-color: var(--contextual-identity-color);
        }
      }
    }

    ::part(%EXTRA_CONTENTS_PART% closebox) {
      border-radius: var(--tab-border-radius-size);
      display: inline-block;
      font-size: var(--favicon-size);
      height: var(--favicon-size);
      min-height: var(--favicon-size);
      min-width: var(--favicon-size);
      max-height: var(--favicon-size);
      max-width: var(--favicon-size);
      width: var(--favicon-size);
    }
  }

  :root[data-style="proton"] {
    ::part(%EXTRA_CONTENTS_PART% background) {
      background-color: var(--browser-background, var(--tabbar-bg, var(--bg-color, ButtonFace)));
      /* Fixed to be aligned with the background of the sidebar, even if this tab is placed in a sticky container. */
      background-attachment: fixed;
      background-image: var(--browser-bg-images, none);
      background-position: var(--browser-bg-position, left);
      background-size: var(--browser-bg-size, auto);
      background-repeat: var(--browser-bg-repeat, none);
      border-radius: var(--tab-border-radius-size);
      box-shadow: 0 0 0.15em var(--browser-tab-highlighter, var(--tab-active-border-near)),
                  0 0 var(--tab-dropshadow-size) var(--browser-tab-highlighter, var(--tab-active-border-far));
      inset-block-start: var(--tab-dropshadow-size);
      inset-block-end: var(--tab-dropshadow-size);
      inset-inline-start: var(--tab-dropshadow-size);
      inset-inline-end: var(--tab-dropshadow-size);
      position: absolute;
      z-index: 10;
    }

    &.rtl ::part(%EXTRA_CONTENTS_PART% background) {
      background-position: var(--browser-bg-position, right);
    }

    ::part(%EXTRA_CONTENTS_PART% tab-container)::before {
      content: "";
      display: none;
      inset-block-start: var(--tab-dropshadow-size);
      inset-block-end: var(--tab-dropshadow-size);
      inset-inline-start: var(--tab-dropshadow-size);
      inset-inline-end: var(--tab-dropshadow-size);
      position: absolute;
      z-index: 20;
    }
    ::part(%EXTRA_CONTENTS_PART% tab-container active)::before,
    ::part(%EXTRA_CONTENTS_PART% tab-container):hover::before {
      display: inline-block;
      border-radius: var(--tab-border-radius-size);
    }
    ::part(%EXTRA_CONTENTS_PART% tab-container):hover::before {
      background-color: var(--tab-text-regular);
      opacity: 0.11;
    }
    ::part(%EXTRA_CONTENTS_PART% tab-container active)::before,
    ::part(%EXTRA_CONTENTS_PART% tab-container active):hover::before {
      background-color: var(--tab-surface-active);
      background-image: var(--tab-surface-active-bgimage);
      box-shadow: 0 0 0.15em var(--browser-tab-highlighter, var(--tab-active-border-near)),
                  0 0 var(--tab-dropshadow-size) var(--browser-tab-highlighter, var(--tab-active-border-far));
      opacity: 1;
    }
  }

  :root:not([data-style="nova"]):not([data-style="proton"]) {/* photon */
	::part(%EXTRA_CONTENTS_PART% tab-container) {
      inset-block-start: calc(var(--tab-size) - var(--%EXTRA_CONTENTS_PART%-tab-size) - 1px /* for border-top */);
      inset-block-end: -1px /* for border-bottom */;
    }

    ::part(%EXTRA_CONTENTS_PART% tab-container) {
      border: 1px solid var(--tab-border, var(--badge-bg-color, var(--throbber-shadow-color)));
    }
    &:not(.active) ::part(%EXTRA_CONTENTS_PART% tab-container) {
      background: var(--browser-background, var(--tabbar-bg, var(--bg-color-inactive, var(--bg-color, ButtonFace))));
    }

    ::part(%EXTRA_CONTENTS_PART% tab):hover,
    ::part(%EXTRA_CONTENTS_PART% closebox-container):hover {
      --tab-surface: var(--tab-surface-hover);
      border-inline-start-color: var(--tab-border, var(--badge-bg-color, var(--throbber-shadow-color)));
    }

    ::part(%EXTRA_CONTENTS_PART% tab active),
    ::part(%EXTRA_CONTENTS_PART% closebox-container active) {
      --tab-surface: var(--tab-surface-active);
      --tab-text: var(--tab-text-active);
      border-inline-start-color: var(--tab-highlighter);
      text-shadow: var(--tab-text-shadow);
    }

    &:not(.active) ::part(%EXTRA_CONTENTS_PART% tab active),
    &:not(.active) ::part(%EXTRA_CONTENTS_PART% closebox-container active) {
      --tab-surface: var(--tab-surface-active-gradient-inactive, var(--tab-surface-active));
    }
    ::part(%EXTRA_CONTENTS_PART% tab active):hover,
    ::part(%EXTRA_CONTENTS_PART% closebox-container active):hover {
      --tab-surface: var(--tab-surface-active-hover);
      border-inline-start-color: var(--tab-highlighter);
    }
    &:not(.active) ::part(%EXTRA_CONTENTS_PART% tab active):hover,
    &:not(.active) ::part(%EXTRA_CONTENTS_PART% closebox-container active):hover {
      --tab-surface: var(--tab-surface-active-gradient-inactive, var(--tab-surface-active-hover));
    }
  }

  :root:not([data-style="nova"]) { /* photon and proton */
    ::part(%EXTRA_CONTENTS_PART% contextual-identity-marker) {
      border-radius: var(--contextual-identity-marker-size);
      height: auto;
      inset-block: calc(var(--tab-size) - var(--%EXTRA_CONTENTS_PART%-tab-size)) 0;
      width: var(--contextual-identity-marker-size);
    }

    &:is(.regular:not(.rtl), .inverted.rtl) {
      ::part(%EXTRA_CONTENTS_PART% contextual-identity-marker) {
        inset-inline: auto 0;
      }
    }
    &:is(.inverted:not(.rtl), .regular.rtl) {
      ::part(%EXTRA_CONTENTS_PART% contextual-identity-marker) {
        inset-inline: 0 auto;
      }
    }

    &.animation ::part(%EXTRA_CONTENTS_PART% tab) {
      transition: background 0.25s ease-out;
    }
  }

  ::part(%EXTRA_CONTENTS_PART% title) {
    overflow: hidden;
    padding: calc((var(--contents-size) - 1em) / 2) 0;
    position: relative;
    text-overflow: ".."; /*ellipsis*/;
    white-space: pre;
    z-index: 100;
  }

  ::part(%EXTRA_CONTENTS_PART% favicon) {
    height: var(--contents-size);
    padding-bottom: calc((var(--contents-size) - var(--favicon-size)) / 2);
    margin-inline-end: 0.25em;
    padding-top: calc((var(--contents-size) - var(--favicon-size)) / 2);
    position: relative;
    max-height: var(--favicon-size);
    max-width: var(--favicon-size);
    width: var(--contents-size);
    z-index: 100;
  }

  ::part(%EXTRA_CONTENTS_PART% favicon sanitized) {
    visibility: hidden;
  }

  ::part(%EXTRA_CONTENTS_PART% favicon loading) {
    display: none;
  }

  ::part(%EXTRA_CONTENTS_PART% multiselected-highlighter) {
    background: var(--multiselected-color);
    inset-block-start: 0;
    inset-block-end: 0;
    inset-inline-start: 0;
    inset-inline-end: 0;
    opacity: 0;
    pointer-events: none; /* this is required, otherwise "title" of tab label never be shown as a tooltip */
    position: absolute;
    z-index: 50;
  }

  ::part(%EXTRA_CONTENTS_PART% multiselected-highlighter highlighted) {
    opacity: var(--multiselected-color-opacity);
  }

  /* throbber */

  tab-item.subtree-collapsed ::part(%EXTRA_CONTENTS_PART% throbber) {
    margin-right: 0.25em;
    display: none;

    font-size: var(--throbber-size);
    height: var(--throbber-size);
    min-height: var(--throbber-size);
    min-width: var(--throbber-size);
    max-height: var(--throbber-size);
    max-width: var(--throbber-size);
    overflow: hidden;
    padding: 0;
    pointer-events: none;
    position: relative;
    width: var(--throbber-size);
  }
  tab-item.subtree-collapsed ::part(%EXTRA_CONTENTS_PART% throbber loading) {
    display: inline-block;
  }

  tab-item.subtree-collapsed ::part(%EXTRA_CONTENTS_PART% throbber-image active) {
    --throbber-color: var(--throbber-color-active);
  }

  tab-item.subtree-collapsed ::part(%EXTRA_CONTENTS_PART% throbber-image) {
    height: var(--throbber-size);
    position: absolute;
    width: calc(var(--throbber-size) * 60);

    fill: var(--throbber-color);
    box-shadow: 0 0 2px var(--throbber-shadow-color);
    -moz-context-properties: fill;
    background: url("${base}/resources/throbber.svg") no-repeat;
  }
  :root.simulate-svg-context-fill tab-item.subtree-collapsed ::part(%EXTRA_CONTENTS_PART% throbber-image) {
    background: var(--throbber-color);
    mask: url("${base}/resources/throbber.svg") no-repeat left center / 100%;
  }
  :root.animation tab-item.subtree-collapsed ::part(%EXTRA_CONTENTS_PART% throbber-image) {
    animation: throbber 1.05s var(--throbber-animation-steps) infinite;
  }

  /* closebox */

  ::part(%EXTRA_CONTENTS_PART% closebox) {
    display: inline-block;
    font-size: var(--favicon-size);
    height: var(--favicon-size);
    min-height: var(--favicon-size);
    min-width: var(--favicon-size);
    max-height: var(--favicon-size);
    max-width: var(--favicon-size);
    width: var(--favicon-size);
  }

  ::part(%EXTRA_CONTENTS_PART% closebox-container) {
    background: var(--tab-surface);
    inset-block-end: calc((var(--%EXTRA_CONTENTS_PART%-tab-size) - var(--favicon-size)) / 2);
    box-shadow: 0 0 0.1em rgba(0, 0, 0, 0.3);
    font-size: calc(var(--favicon-size) * 0.9);
    opacity: 0;
    position: absolute;
    inset-inline-end: 0;
    z-index: 5000;
  }
  :root.animation:not([data-style="nova"]) ::part(%EXTRA_CONTENTS_PART% closebox-container) {
    transition: background 0.15s ease-out,
                box-shadow 0.15s ease-out,
                opacity 0.15s ease-out;
  }

  ::part(%EXTRA_CONTENTS_PART% closebox-bg) {
    position: absolute;
    z-index: 5500;
  }

  ::part(%EXTRA_CONTENTS_PART% closebox-icon) {
    background: var(--tab-text);
    mask: url("${base}/resources/close-16.svg") no-repeat left center / 100%;
    opacity: 0.8;
    pointer-events: none; /* this is required, otherwise closebox-bg never become :hover */
    position: absolute;
    z-index: 6000;
  }
  :root.rtl ::part(%EXTRA_CONTENTS_PART% closebox-icon) {
    mask: url("${base}/resources/close-16.svg") no-repeat right center / 100%;
  }

  tab-item:hover ::part(%EXTRA_CONTENTS_PART% closebox-container) {
    opacity: 1;
  }

  tab-item:hover ::part(%EXTRA_CONTENTS_PART% closebox-bg):hover {
    background: var(--in-content-button-background);
  }
`;
}

const THROBBER_ANIMATION = `
  @keyframes throbber {
    0%   { transform: translateX(0); }
    100% { transform: translateX(-100%); }
  }
`;

const contentsForTab = new Map();
const activeTabInTree = new Map();
const lastActiveTabInTree = new Map();
const parentForTab = new Map();
let lastExpandingTree;

let mCanSendBulkMessages = false;
let mGetTreeType = 'get-tree';

async function registerToTST() {
  try {
    const [TSTVersion, treeItemsMap] = await Promise.all([
      getTSTVersion(),
      initAllTreeItems(),
      callTSTAPI({
        type:           'register-self',
        name:           browser.i18n.getMessage('extensionName'),
        //icons: browser.runtime.getManifest().icons,
        listeningTypes: [
          'sidebar-show',
          'tabs-rendered',
          'try-expand-tree-from-focused-collapsed-tab',
          'try-expand-tree-from-focused-parent',
          'try-move-focus-from-collapsing-tree',
          'try-redirect-focus-from-collaped-tab',
          'tab-mousedown',
          'extra-contents-mousedown',
          'extra-contents-clicked',
          'extra-contents-dblclicked',
          'tree-attached',
          'tree-detached',
          'tree-collapsed-state-changed'
        ],
        allowBulkMessaging: true,
        lightTree:          true,
        style:              getStyle(),
      }),
      callTSTAPI({
        type: 'clear-all-extra-contents',
      }),
    ]);
    if (TSTVersion && parseInt(TSTVersion.split('.')[0]) >= 4) {
      mCanSendBulkMessages = true;
      mGetTreeType = 'get-light-tree';
    }
    else {
      mCanSendBulkMessages = false;
      mGetTreeType = 'get-tree';
    }
    // This need to be done after all old contents are cleared!
    await renderAllContents(treeItemsMap);
  }
  catch(error) {
    // TST is not available, or failed to initialize
    log(error);
  }
}
configs.$loaded.then(registerToTST);

configs.$addObserver(key => {
  switch (key) {
    case 'heightPercentage':
    case 'closebox':
      registerToTST();
      return;
  }
});

let lastExpandingTreeClearTimer;

function onMessageExternal(message, sender) {
  switch (sender.id) {
    case TST_ID:
    case WS_ID:
      if (message && message.messages) {
        for (const oneMessage of message.messages) {
          onMessageExternal(oneMessage, sender);
        }
        break;
      }
      switch (message.type) {
        case 'ready':
          registerToTST();
          break;

        case 'sidebar-show':
          getTreeItemsMapForWindow(message.windowId)
            .then(treeItemsMap => renderAllContents(treeItemsMap));
          break;

        case 'tabs-rendered': {
          const tabsById = new Map(message.tabs.map(tab => [tab.id, tab]));
          const lastActiveTabIdsToGet = new Map();
          for (const tab of message.tabs) {
            if (tab.states.includes('collapsed'))
              continue;
            const lastActiveId = activeTabInTree.get(tab.id);
            if (!lastActiveId ||
                !tab.states.includes('subtree-collapsed'))
              continue;
            log(`tab is rendered with collapsed active tab: ${tab.id} => ${lastActiveId}`);
            const lastActiveTab = tabsById.get(lastActiveId);
            if (lastActiveTab)
              renderContents(tab.id, lastActiveTab);
            else
              lastActiveTabIdsToGet.set(tab.id, lastActiveId);
          }
          Promise.all([...new Set([...lastActiveTabIdsToGet.values()])].map(id => browser.tabs.get(id)))
            .then(lastActiveTabs => {
              const lastActiveTabsById = new Map(lastActiveTabs.map(tab => [tab.id, tab]));
              for (const [id, lastActiveTabId] of lastActiveTabIdsToGet.entries()) {
                renderContents(id, lastActiveTabsById.get(lastActiveTabId));
              }
            });
        }; break;

        case 'try-expand-tree-from-focused-parent':
          //if (!activeTabInTree.get(message.tab.id))
          //  return;
          lastExpandingTree = message.tab.id;
          return;

        case 'try-expand-tree-from-focused-collapsed-tab':
        case 'try-move-focus-from-collapsing-tree':
          return Promise.resolve(true);

        case 'try-redirect-focus-from-collaped-tab':
          return callTSTAPI({
            type: mGetTreeType,
            tabs: message.tab.ancestorTabIds
          }).then(ancestors => {
            return ancestors.some(tab =>
              // We must see lastActiveTabInTree to refer the last state
              // before updated on tabs.onActivated.
              lastActiveTabInTree.get(tab.id) == message.tab.id &&
              !tab.states.includes('collapsed'));
          });

        case 'tab-mousedown':
          if (message.originalTarget) // ignore backward compatibility message
            return;
        case 'extra-contents-mousedown':
          if (message.button != 0 ||
              message.twisty ||
              message.soundButton ||
              message.closebox ||
              message.altKey ||
              message.ctrlKey ||
              message.metaKey ||
              message.shiftKey)
            return;
          if (message.originalTarget) {
            const lastActive = activeTabInTree.get(message.tab.id);
            if (lastActive) {
              if (/^<[^>]+part="([^"]* )?closebox(-(icon|bg))?[^"]*"/.test(message.originalTarget))
                return Promise.resolve(doActionFor(lastActive, 'close'));
              return Promise.resolve(doActionFor(lastActive, configs.onClick));
            }
          }
          else if (!message.tab.states.includes('subtree-collapsed')) {
            // Clear last active descendant for a parent tab
            // when it is clicked/focused while it is expanded.
            reserveToUpdateTab(message.tab.id);
          }
          break;

        case 'extra-contents-clicked':
          if (message.button == 1 &&
              message.originalTarget) {
            const lastActive = activeTabInTree.get(message.tab.id);
            if (lastActive)
              return Promise.resolve(doActionFor(lastActive, configs.onMiddleClick));
          }
          break;

        case 'extra-contents-dblclicked':
          if (message.button != 0 ||
              message.twisty ||
              message.soundButton ||
              message.closebox ||
              message.altKey ||
              message.ctrlKey ||
              message.metaKey ||
              message.shiftKey)
            return;
          if (message.originalTarget) {
            const lastActive = activeTabInTree.get(message.tab.id);
            if (lastActive)
              return Promise.resolve(doActionFor(lastActive, configs.onDblClick));
          }
          break;

        case 'tree-attached':
          browser.tabs.query({
            windowId: message.tab.windowId,
            active:   true,
          })
            .then(activeTabs => {
              if (activeTabs.length <= 0 ||
                  message.tab.id != activeTabs[0].id)
                return;

              log(`Update for newly attached active tab ${message.tab.id}`);
              reserveToUpdateTab(message.tab.id);
            });
          break;

        case 'tree-detached':
          if (activeTabInTree.get(message.oldParent.id) == message.tab.id) {
            log(`Update for detached tab ${message.tab.id}, from ${message.oldParent.id}`);
            reserveToUpdateTab(message.oldParent.id, null, { clear: true });
          }
          break;

        case 'tree-collapsed-state-changed': {
          const lastActiveId = activeTabInTree.get(message.tab.id);
          log(`tree collapsed state changed: ${message.tab.id} => ${lastActiveId} [${message.collapsed ? 'collapsed' : 'expaded'}]`);
          if (lastActiveId &&
              message.collapsed)
            callTSTAPI({
              type: mGetTreeType,
              tab:  lastActiveId
            }).then(treeItem => {
              if (!message.tab.states.includes('collapsed'))
                renderContents(message.tab.id, treeItem);
              tryUpdateSuccessorTabFor(treeItem);
            });
          if (lastExpandingTreeClearTimer)
            clearTimeout(lastExpandingTreeClearTimer);
          lastExpandingTreeClearTimer = setTimeout(() => {
            lastExpandingTreeClearTimer = null;
            lastExpandingTree = null;
          }, 250);
        }; break;
      }
      break;

    default:
      switch (message.type) {
        case 'will-cancel-expansion-from-focused-collapsed-tab':
          return Promise.resolve(message.ancestorTabIds.some(id =>
            // We must see lastActiveTabInTree to refer the last state
            // before updated on tabs.onActivated.
            activeTabInTree.get(id) == message.tabId ||
            lastActiveTabInTree.get(id) == message.tabId
          ));
      }
      break;
  }
}
browser.runtime.onMessageExternal.addListener(onMessageExternal);

browser.tabs.onRemoved.addListener(async tabId => {
  const parentId = parentForTab.get(tabId);
  if (parentId) {
    const lastActiveId = activeTabInTree.get(parentId);
    if (lastActiveId) {
      const tab = await callTSTAPI({
        type: mGetTreeType,
        tab:  parentId
      });
      if (tab) {
        for (const ancestorId of [parentId].concat(tab.ancestorTabIds)) {
          const activeId     = activeTabInTree.get(ancestorId);
          const lastActiveId = lastActiveTabInTree.get(ancestorId);
          if (activeId != tabId &&
              lastActiveId != tabId)
            continue;
          // Clear these information immediately to prevent updating by tree-detached.
          contentsForTab.delete(ancestorId);
          activeTabInTree.delete(ancestorId);
          setTimeout(() => {
            if (!activeTabInTree.has(ancestorId))
              lastActiveTabInTree.delete(ancestorId);
          }, 0);
          log(`Update for removed tab ${tabId}, ancestor = ${ancestorId}`);
          reserveToUpdateTab(ancestorId, null, { clear: true });
        }
      }
    }
  }
  contentsForTab.delete(tabId);
  activeTabInTree.delete(tabId);
  setTimeout(() => {
    if (!activeTabInTree.has(tabId))
      lastActiveTabInTree.delete(tabId);
  }, 0);
  parentForTab.delete(tabId);
});

browser.tabs.onActivated.addListener(async activeInfo => {
  const [tab, previousTab] = await callTSTAPI({
    type: mGetTreeType,
    tabs: [activeInfo.tabId, activeInfo.previousTabId]
  });

  const ancestors = await callTSTAPI({
    type: mGetTreeType,
    tabs: tab.ancestorTabIds
  });
  const wasFocusableLastActiveInTree = ancestors.some(ancestor =>
    activeTabInTree.get(ancestor.id) == tab.id
  ) && !tab.states.includes('collapsed');
  if (wasFocusableLastActiveInTree &&
      previousTab &&
      (previousTab.states.includes('collapsed') ||
       !previousTab.states.includes('subtree-collapsed'))) {
    log(`Update for previous active tab ${activeInfo.previousTabId}`);
    reserveToUpdateTab(activeInfo.previousTabId);
  }

  log(`Update for new active tab ${activeInfo.tabId}`);
  reserveToUpdateTab(activeInfo.tabId);
  if (tab.states.includes('collapsed'))
    tryUpdateSuccessorTabFor(tab);
});

browser.tabs.onUpdated.addListener(async (tabId, _changeInfo, tab) => {
  log(`Update for updated tab ${tabId}`);
  reserveToUpdateTab(tabId, tab, { update: true });
}, { properties: ['title', 'favIconUrl', 'status'] });

const highlightedTabsInWindow = new Map();
const reservedOnHighlighted = new Map();

browser.tabs.onHighlighted.addListener(highlightInfo => {
  const timer = reservedOnHighlighted.get(highlightInfo.windowId);
  if (timer)
    clearTimeout(timer);

  reservedOnHighlighted.set(highlightInfo.windowId, setTimeout(async () => {
    reservedOnHighlighted.delete(highlightInfo.windowId);

    const oldHighlighted = highlightedTabsInWindow.get(highlightInfo.windowId) || new Set();
    const newHighlighted = new Set(highlightInfo.tabIds);
    highlightedTabsInWindow.set(highlightInfo.windowId, newHighlighted);

    // Highlighted state is shown only in the contents of collapsed trees,
    // so we need to update only trees showing tabs whose state has been changed.
    // Don't call "get-tree" for each tab, it is too heavy for many tabs.
    const changedIds = new Set([
      ...[...oldHighlighted].filter(id => !newHighlighted.has(id)),
      ...[...newHighlighted].filter(id => !oldHighlighted.has(id)),
    ]);
    const ancestorIdsForLastActiveId = new Map();
    for (const [ancestorId, lastActiveId] of activeTabInTree.entries()) {
      if (!changedIds.has(lastActiveId))
        continue;
      const ancestorIds = ancestorIdsForLastActiveId.get(lastActiveId) || [];
      ancestorIds.push(ancestorId);
      ancestorIdsForLastActiveId.set(lastActiveId, ancestorIds);
    }
    for (const [lastActiveId, ancestorIds] of ancestorIdsForLastActiveId.entries()) {
      browser.tabs.get(lastActiveId).then(tab => {
        log(`Update for highlighted/unhighlighted tab ${lastActiveId}`);
        const contents = buildContentsForTab(tab);
        for (const ancestorId of ancestorIds) {
          reserveToSetContents(ancestorId, tab.id, contents);
        }
      }).catch(_error => {});
    }
  }, 150));
});

browser.windows.onRemoved.addListener(windowId => {
  reservedOnHighlighted.delete(windowId);
});




async function initAllTreeItems() {
  const windows = await browser.windows.getAll({ populate: true });
  log('initAllTreeItems ', windows);
  const treeItemEntries = (await Promise.all(windows.map(async window => {
    const treeItemsMap = await getTreeItemsMapForWindow(window);
    const tabs = Array.from(treeItemsMap.values()).sort((a, b) => a.lastAccessed - b.lastAccessed)
    const lastActiveTabIdsMap = new Map(await Promise.all(tabs.map(tab =>
      Promise.all([tab.id, browser.sessions.getTabValue(tab.id, 'lastActiveTabId').catch(_error => null)])
    )));
    log(` window ${window.id}: `, { tabs, treeItemsMap, lastActiveTabIdsMap });
    return tabs.map(tab => {
      const treeItem = treeItemsMap.get(tab.id);
      const lastActiveTabId = lastActiveTabIdsMap.get(tab.id);
      const lastActiveTabTreeItem = lastActiveTabId && treeItemsMap.get(lastActiveTabId);
      if (lastActiveTabId)
        log(`  trying to map ${tab.id}: `, { treeItem, lastActiveTabId, lastActiveTabTreeItem });
      if (lastActiveTabId &&
          lastActiveTabTreeItem &&
          lastActiveTabTreeItem.ancestorTabIds.includes(tab.id)) {
        log(`  tab ${tab.windowId}-${tab.id} => ${lastActiveTabId}`);
        activeTabInTree.set(tab.id, lastActiveTabId);
        lastActiveTabInTree.set(tab.id, lastActiveTabId);
        parentForTab.set(lastActiveTabId, treeItem.ancestorTabIds[0]);
      }
      return [tab.id, treeItem];
    });
  }))).flat();
  log('initAllTreeItems: treeItemEntries = ', treeItemEntries);
  return new Map(treeItemEntries);
}

async function getTreeItemsMapForWindow(windowIdOrWindow) {
  const windowId = typeof windowIdOrWindow == 'number' ? windowIdOrWindow : windowIdOrWindow.id;
  const tabs = await (async () => {
    if (typeof windowIdOrWindow == 'number' ||
        !windowIdOrWindow.tabs)
      return browser.tabs.query({ windowId });
    return windowIdOrWindow.tabs;
  })();
  const treeItems = await callTSTAPI({
    type: 'get-tree',
    tabs: tabs.map(tab => tab.id),
    windowId,
  });
  // "get-tree" can return treeItems in different order, so we cannot map them based on their indices.
  const treeItemsMap = new Map(treeItems.map(treeItem => [treeItem.id, treeItem]));
  log('getTreeItemsMapForWindow: ', { tabs, treeItems, treeItemsMap });
  return new Map(tabs.map(tab => {
    if (!treeItemsMap.get(tab.id))
      log(`!missing tree item with id ${tab.id}`);
    return [tab.id, { ...tab, ...treeItemsMap.get(tab.id) }];
  }));
}


function reserveToUpdateTab(tabId, lastActiveTab, options = {}) {
  const timer = reserveToUpdateTab.reserved.get(tabId);
  if (timer)
    clearTimeout(timer);
  reserveToUpdateTab.reserved.set(tabId, setTimeout(() => {
    reserveToUpdateTab.reserved.delete(tabId);
    updateTab(tabId, lastActiveTab, options);
  }, 0));
}
reserveToUpdateTab.reserved = new Map();

async function updateTab(
  tabId,
  lastActiveTab = null,
  { initializing = false,
    clear = false,
    update = false,
    treeItem = null } = {}
) {
  const [nativeTab, tree] = await Promise.all([
    treeItem || browser.tabs.get(tabId).catch(_error => null),
    treeItem || callTSTAPI({
      type: 'get-tree',
      tab:  tabId
    }).catch(_error => null)
  ]);
  if (!nativeTab || !tree)
    return;

  const tab = { ...nativeTab, ...tree };
  if (!lastActiveTab)
    lastActiveTab = tab;

  log(`<updateTab ${tabId}>`, {
    lastActiveTab:        lastActiveTab && lastActiveTab.id,
    update,
    clear,
    initializing,
    children:             tab.children.length,
    notLastExpandingTree: tabId != lastExpandingTree,
    collapsed:            tab.states.includes('collapsed'),
    subtreeCollapsed:     tab.states.includes('subtree-collapsed')
  });

  // Clear last active descendant when a parent tab
  // itself gets focused while it is completely expanded.
  if (clear ||
      initializing ||
      tab.children.length == 0 ||
      (!update &&
       tabId != lastExpandingTree &&
       (!tab.states.includes('collapsed') &&
        !tab.states.includes('subtree-collapsed'))))
    reserveToSetContents(tabId, null, null);

  if (tab.ancestorTabIds.length == 0) {
    parentForTab.delete(tab.id);
    return;
  }

  parentForTab.set(tab.id, tab.ancestorTabIds[0]);

  const contents = !clear && lastActiveTab && buildContentsForTab(lastActiveTab);
  let lastAncestor = null;
  for (const ancestorId of tab.ancestorTabIds) {
    if (lastActiveTab &&
        (!update ||
         activeTabInTree.get(ancestorId) == lastActiveTab.id))
      reserveToSetContents(ancestorId, lastActiveTab.id, contents);
    if (lastAncestor)
      parentForTab.set(lastAncestor, ancestorId);
    lastAncestor = ancestorId;
  }
}

function reserveToSetContents(tabId, lastActiveTabId, contents) {
  const timer = reserveToSetContents.reserved.get(tabId);
  if (timer)
    clearTimeout(timer);
  reserveToSetContents.reserved.set(tabId, setTimeout(() => {
    reserveToSetContents.reserved.delete(tabId);
    if (lastActiveTabId && contents) {
      contentsForTab.set(tabId, contents);
      activeTabInTree.set(tabId, lastActiveTabId);
      setTimeout(() => {
        lastActiveTabInTree.set(tabId, activeTabInTree.get(tabId));
      }, 0);
      browser.sessions.setTabValue(tabId, 'lastActiveTabId', lastActiveTabId);
      log(`Set ${lastActiveTabId} as the last active tab of ${tabId}`);
    }
    else {
      contentsForTab.delete(tabId);
      activeTabInTree.delete(tabId);
      setTimeout(() => {
        if (!activeTabInTree.has(tabId))
          lastActiveTabInTree.delete(tabId);
      }, 0);
      browser.sessions.removeTabValue(tabId, 'lastActiveTabId');
      log(`Unset last active tab of ${tabId}`);
    }
    renderContents(tabId);
  }, 0));
}
reserveToSetContents.reserved = new Map();

const mPendingRenderContentsMessages = new Map();

async function renderContents(tabId, lastActiveTab = null) {
  const lastActiveTabId = activeTabInTree.get(tabId);
  const contents = contentsForTab.get(tabId) || (
    lastActiveTabId &&
    await (async () => {
      if (!lastActiveTab ||
          !lastActiveTab.url)
        lastActiveTab = await browser.tabs.get(lastActiveTabId);
      if (!lastActiveTab)
        return null;
      const contents = buildContentsForTab(lastActiveTab);
      contentsForTab.set(tabId, contents);
      return contents;
    })()
  );
  log(`renderContents ${tabId} ${contents ? '(has contents)' : '(no contents)'}`, lastActiveTab);
  if (contents)
    mPendingRenderContentsMessages.set(tabId, {
      type:  'set-extra-contents',
      place: 'tab-front',
      tabId,
      style: THROBBER_ANIMATION, // Gecko doesn't apply animation defined in the owner document to shadow DOM elements...
      contents
    });
  else
    mPendingRenderContentsMessages.set(tabId, {
      type:  'clear-extra-contents',
      place: 'tab-front',
      tabId,
    });

  const startAt = `${Date.now()}-${parseInt(Math.random() * 65000)}`;
  renderContents.lastStartedAt = startAt;
  window.requestAnimationFrame(() => {
    if (renderContents.lastStartedAt != startAt)
      return;
    const messages = [...mPendingRenderContentsMessages.values()];
    mPendingRenderContentsMessages.clear();
    if (mCanSendBulkMessages) {
      callTSTAPI({ messages });
    }
    else {
      for (const message of messages) {
        callTSTAPI(message);
      }
    }
  });
}


function buildContentsForTab(tab) {
  const active = tab.active ? 'active' : '';
  const highlighted = !tab.active && tab.highlighted ? 'highlighted' : '';

  const icon = [
    `<span id="throbber"
           part="throbber ${tab.status}"
           ><span part="throbber-image ${active}"></span></span>`,
    `<img id="favicon"
          part="favicon ${tab.status}"
          src="${tab.favIconUrl}">`
  ].join('');
  const label = `
    <span id="tab"
          part="title ${active}"
          title="${sanitizeForHTML(tab.title)}"
          >${sanitizeForHTML(tab.title)}</span>
  `.trim();
  const highlighter = `
    <span id="highlighter"
          part="multiselected-highlighter ${highlighted} ${active}"></span>
  `.trim();
  const hasContextualIdentity = tab.cookieStoreId?.startsWith('firefox-container-') ? 'has-contextual-identity' : '';
  const contextualIdentityColor = `--contextual-identity-color: var(--contextual-identity-color-${tab.cookieStoreId})`;
  const contextualIdentityMarker = `
    <span id="contextual-identity-marker"
          part="contextual-identity-marker ${hasContextualIdentity} ${active}"
          style="${contextualIdentityColor}"></span>
  `.trim();
  const closebox = configs.closebox ? `
    <span id="closebox"
          part="closebox closebox-container ${hasContextualIdentity} ${active}"
          title="${sanitizeForHTML(browser.i18n.getMessage('closeboxTooltip'))}"
          ><span id="closebox-bg"
                 part="closebox closebox-bg"
                 ></span
           ><span id="closebox-icon"
                  part="closebox closebox-icon"></span></span>
  `.trim() : '';

  const regularActionDragData = {
    type: 'tab',
    data: {
      id:          tab.id,
      asTree:      /tree/.test(configs.tabDragBehavior),
      allowLink:   /link/.test(configs.tabDragBehavior),
      allowDetach: /detach/.test(configs.tabDragBehavior)
    }
  };
  const shiftedActionDragData = {
    type: 'tab',
    data: {
      id:          tab.id,
      asTree:      /tree/.test(configs.tabDragBehaviorShift),
      allowLink:   /link/.test(configs.tabDragBehaviorShift),
      allowDetach: /detach/.test(configs.tabDragBehaviorShift)
    }
  };
  const dragData = {
    'default':       regularActionDragData,
    'Ctrl':          regularActionDragData,
    'MacCtrl':       regularActionDragData,
    'Shift':         shiftedActionDragData,
    'Ctrl+Shift':    shiftedActionDragData,
    'MacCtrl+Shift': shiftedActionDragData
  };
  return `
    <span id="tab-container"
          part="tab-container ${hasContextualIdentity} ${active}"
          style="${contextualIdentityColor}"
          ><span part="background ${hasContextualIdentity} ${active}"></span
          ><span id="tab"
                 part="tab ${active}"
                 draggable="true"
                 data-drag-data="${sanitizeForHTML(JSON.stringify(dragData))}"
                 data-tab-id="${tab.id}"
                 >${icon}${label}${highlighter}</span></span>${contextualIdentityMarker}${closebox}
  `.trim();
}

function sanitizeForHTML(string) {
  return string.replace(/&/g, '&amp;').replace(/\"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function renderAllContents(treeItemsMap) {
  return Promise.all(Array.from(treeItemsMap.values(), treeItem => {
    const lastActiveTabId = activeTabInTree.get(treeItem.id);
    if (!lastActiveTabId ||
        treeItem.states.includes('collapsed') ||
        !treeItem.states.includes('subtree-collapsed'))
      return;
    return renderContents(treeItem.id, lastActiveTabId && treeItemsMap.get(lastActiveTabId));
  }));
}


async function tryUpdateSuccessorTabFor(treeItem) {
  if (!treeItem)
    return;
  const ancestors = await callTSTAPI({
    type: 'get-tree',
    tabs: treeItem.ancestorTabIds
  });
  if (!ancestors)
    return;
  const nearestVisibleAncestor = ancestors.find(treeItem => !treeItem.states.includes('collapsed'));
  if (nearestVisibleAncestor)
    browser.tabs.update(treeItem.id, {
      successorTabId: nearestVisibleAncestor.id
    });
}

async function expandTreeFor(tabId) {
  const treeItem = await callTSTAPI({
    type: 'get-tree',
    tab:  tabId
  });
  for (const ancestorId of treeItem.ancestorTabIds) {
    callTSTAPI({
      type: 'expand-tree',
      tab:  ancestorId
    });
  }
}

function doActionFor(tabId, action) {
  switch (action) {
    case 'focus':
      browser.tabs.update(tabId, { active: true });
      return true;

    case 'close':
      browser.tabs.remove(tabId);
      return true;

    case 'expand':
      expandTreeFor(tabId);
      return true;

    case 'cancel':
      return true;

    default:
      return false;
  }
}
