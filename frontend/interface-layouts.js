/**
 * GeoAlertNER — interface layout controller
 * Turns the four appearance choices into distinct dashboard compositions.
 */
(function () {
  'use strict';

  function initInterfaceLayouts() {
    const root = document.documentElement;
    const selector = document.getElementById('theme-selector');
    const dashboard = document.getElementById('view-dashboard');
    const mapContainer = document.getElementById('map-container');
    const mapView = document.getElementById('view-map');
    if (!selector || !dashboard || !mapContainer || !mapView) return;

    const originalParent = mapContainer.parentElement;
    const originalNextSibling = mapContainer.nextSibling;

    let mapPanel = document.getElementById('dashboard-map-panel');
    if (!mapPanel) {
      mapPanel = document.createElement('section');
      mapPanel.id = 'dashboard-map-panel';
      mapPanel.className = 'panel-card dashboard-map-panel';
      mapPanel.innerHTML =
        '<div class="panel-header"><div class="panel-title"><span>🗺️</span><span>Regional GIS Situation Map</span></div>' +
        '<span class="badge badge-outline text-xs">LIVE GIS · TERRAIN LAYERS</span></div>' +
        '<div id="dashboard-map-slot"></div>';
      const alertsGrid = dashboard.querySelector('.dashboard-main-grid');
      dashboard.insertBefore(mapPanel, alertsGrid || null);
    }

    const dashboardSlot = document.getElementById('dashboard-map-slot');
    let activeTheme = 'simple';

    function restoreMapToRiskMap() {
      if (mapContainer.parentElement !== originalParent) {
        if (originalNextSibling && originalNextSibling.parentElement === originalParent) {
          originalParent.insertBefore(mapContainer, originalNextSibling);
        } else {
          originalParent.appendChild(mapContainer);
        }
      }
    }

    function mountMapOnDashboard() {
      if (dashboardSlot && mapContainer.parentElement !== dashboardSlot) {
        dashboardSlot.appendChild(mapContainer);
      }
      if (window.geoMap && !window.geoMap.map && typeof window.geoMap.init === 'function') {
        window.geoMap.init('map-container');
      }
      [120, 420].forEach(function (delay) {
        window.setTimeout(function () {
          if (window.geoMap && window.geoMap.map) window.geoMap.map.invalidateSize(true);
        }, delay);
      });
    }

    function applyInterface(theme) {
      const valid = ['simple', 'nexus', 'civic', 'atlas'];
      activeTheme = valid.includes(theme) ? theme : 'simple';
      root.setAttribute('data-theme', activeTheme);
      dashboard.setAttribute('data-interface', activeTheme);

      if (activeTheme === 'atlas' && dashboard.classList.contains('active')) {
        mapPanel.style.display = 'block';
        mountMapOnDashboard();
      } else {
        mapPanel.style.display = 'none';
        restoreMapToRiskMap();
      }
    }

    selector.addEventListener('change', function () {
      applyInterface(selector.value);
    });

    // Move the map before the app's normal navigation handler runs.
    document.addEventListener('click', function (event) {
      const navButton = event.target.closest && event.target.closest('.nav-btn[data-view]');
      if (!navButton) return;
      const targetView = navButton.getAttribute('data-view');
      if (targetView === 'map') {
        restoreMapToRiskMap();
        mapPanel.style.display = 'none';
        window.setTimeout(function () {
          if (window.geoMap && window.geoMap.map) window.geoMap.map.invalidateSize(true);
        }, 180);
      } else if (targetView === 'dashboard' && activeTheme === 'atlas') {
        mapPanel.style.display = 'block';
        mountMapOnDashboard();
      }
    }, true);

    applyInterface(selector.value || 'simple');
    console.info('[GeoAlertNER] Distinct dashboard interfaces ready:', activeTheme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInterfaceLayouts, { once: true });
  } else {
    initInterfaceLayouts();
  }
})();
