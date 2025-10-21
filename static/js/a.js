'use strict';

(function () {
  function activateTab(targetTab, allTabs, allPanels) {
    var controlledPanelId = targetTab.getAttribute('aria-controls');

    for (var i = 0; i < allTabs.length; i++) {
      allTabs[i].setAttribute('aria-selected', 'false');
      allTabs[i].setAttribute('tabindex', '-1');
    }
    for (var j = 0; j < allPanels.length; j++) {
      allPanels[j].hidden = true;
    }

    targetTab.setAttribute('aria-selected', 'true');
    targetTab.setAttribute('tabindex', '0');

    if (controlledPanelId) {
      var panel = document.getElementById(controlledPanelId);
      if (panel) {
        panel.hidden = false;
      }
    }

    targetTab.focus();
  }

  function onKeyDown(event, tabs, panels) {
    var key = event.key;
    var currentIndex = -1;
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i] === event.currentTarget) {
        currentIndex = i;
        break;
      }
    }

    var lastIndex = tabs.length - 1;
    var nextIndex = -1;

    switch (key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = currentIndex > 0 ? currentIndex - 1 : lastIndex;
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = currentIndex < lastIndex ? currentIndex + 1 : 0;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = lastIndex;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        activateTab(event.currentTarget, tabs, panels);
        return;
      default:
        return;
    }

    event.preventDefault();
    tabs[nextIndex].focus();
  }

  function setupTabs(container) {
    var tabs = container.querySelectorAll('[role="tab"]');
    var panels = container.querySelectorAll('[role="tabpanel"]');
    if (!tabs.length || !panels.length) return;

    var selectedTab = tabs[0];
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('aria-selected') === 'true') {
        selectedTab = tabs[i];
        break;
      }
    }

    for (var t = 0; t < tabs.length; t++) {
      tabs[t].setAttribute('tabindex', tabs[t] === selectedTab ? '0' : '-1');
    }

    for (var p = 0; p < panels.length; p++) {
      var labelledBy = panels[p].getAttribute('aria-labelledby');
      if (!labelledBy) continue;
      var owningTab = container.querySelector('#' + labelledBy);
      panels[p].hidden = owningTab !== selectedTab;
    }

    for (var k = 0; k < tabs.length; k++) {
      (function (tab) {
        tab.addEventListener('click', function (e) {
          e.preventDefault();
          activateTab(tab, tabs, panels);
        });
        tab.addEventListener('keydown', function (e) {
          onKeyDown(e, tabs, panels);
        });
      })(tabs[k]);
    }
  }

  function init() {
    var containers = document.querySelectorAll('.tabs');
    for (var i = 0; i < containers.length; i++) {
      setupTabs(containers[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
