# History

 - master/HEAD
 - 1.3.3 (2026.12.21)
   * Follow the new design of container tabs of the Nova style of TST: the line is placed outside of the small tab with a gap, and the border of the active tab takes the color of the container.
   * Fix missing outline of the active tab with the Nova style of recent versions of TST, in themed windows.
   * Fix background images of themes on small tabs which were not aligned with the background of the sidebar, in sticky tabs and with the static rendering of tabs of TST.
 - 1.3.2 (2026.12.14)
   * Improve performance on multiselection of many tabs by Shift-click or other ways, especially with deeply nested trees.
 - 1.3.1 (2026.10.1)
   * Show active tab correctly with Nova theme on recent versions of TST.
 - 1.3.0 (2026.8.27)
   * Stylize tabs matching to the active theme of TST 4.4.0 and later automatically, and drop the option to choose theme manually.
 - 1.2.4 (2026.8.26)
   * Add support for "Nova" theme of TST 4.4.0 and later.
   * Switch UI direction on RTL environments (using language with right-to-left direction, like Arabian.)
 - 1.2.3 (2024.3.26)
   * Add support for "Tabs Sidebar" of Watefox G6.0.10 and later.
   * Update `zh_CN` locale by [NightSharp](https://github.com/NightSharp). Thanks!
 - 1.2.2 (2024.2.9)
   * Fix error on future releases of Tree Style Tab.
 - 1.2.1 (2024.2.8)
   * Optimize for future releases of Tree Style Tab.
 - 1.2 (2024.2.2)
   * Optimize with reduced API call.
   * Prepare to support next version TST.
 - 1.1.1 (2022.9.14)
   * Fix wrong mapping for non-descendant tabs at the startup.
 - 1.1.0 (2022.9.13)
   * Follow to changes on TST 3.9.0.
   * Optimize performance. Extra contents in tabs won't be inserted until they become really necessary.
 - 1.0.8 (2021.10.1)
   * The "zh-CN" locale is added by [NightSharp](https://github.com/NightSharp). Thanks!
   * Suppress error for tabs detached from their window.
 - 1.0.7 (2021.6.20)
   * Better appearance of the Proton theme.
   * Apply the height option correctly for the Proton theme.
 - 1.0.6 (2021.6.11)
   * Add "Proton" theme.
 - 1.0.5 (2020.7.29)
   * Better support for the Managed Storage.
 - 1.0.4 (2020.3.28)
   * Add closebox for each last active tab.
   * Show tooltip on each last active tab.
 - 1.0.3 (2020.3.24)
   * Never clear the last active tab information of a parent tab when the parent tab itself is just updated.
   * Change the default behavior of a middle click on last active tabs: do nothing and respect TST's deafult behavior.
   * Add a new choice to ignore and cancel your action completely on last active tabs.
   * Better description for drag and drop behavior options.
   * Update `zh_CN` locale by [NightSharp](https://github.com/NightSharp). Thanks!
 - 1.0.2 (2020.3.19)
   * Fix unstable behavior after the active tab was closed.
 - 1.0.1 (2020.3.9)
   * Better compatibility with [TST Lock Tree Collapsed](https://addons.mozilla.org/firefox/addon/tst-lock-tree-collapsed/).
 - 1.0.0 (2020.3.6)
   * Initial release.
