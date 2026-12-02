/**
 * GeoAlertNER — four original dashboard concepts
 * NEXUS COMMAND · CIVIC INTELLIGENCE · ATLAS GEOINT · FRONTIER
 */
(function () {
  'use strict';

  function initInterfaceLayouts() {
    const root = document.documentElement;
    const selector = document.getElementById('theme-selector');
    const dashboard = document.getElementById('view-dashboard');
    const mapContainer = document.getElementById('map-container');
    const mapView = document.getElementById('view-map');
    const overview = dashboard && dashboard.querySelector('.dashboard-main-grid');
    if (!selector || !dashboard || !mapContainer || !mapView || !overview) return;

    const originalParent = mapContainer.parentElement;
    const originalNextSibling = mapContainer.nextSibling;
    let mapPanel = document.getElementById('dashboard-map-panel');

    if (!mapPanel) {
      mapPanel = document.createElement('section');
      mapPanel.id = 'dashboard-map-panel';
      mapPanel.className = 'panel-card dashboard-map-panel';
      mapPanel.innerHTML =
        '<div class="panel-header"><div><div class="panel-eyebrow">REGIONAL INTELLIGENCE</div>' +
        '<div class="panel-title"><span>🗺️</span><span>Live GIS Situation Map</span></div></div>' +
        '<div class="map-panel-actions"><span class="map-live-indicator"><i></i> LIVE LAYERS</span>' +
        '<button class="btn btn-xs btn-outline-primary" type="button" id="btn-dashboard-map-refresh">↻ Refresh</button></div></div>' +
        '<div class="map-panel-caption">Hazard zones · terrain layers · shelters · field reports</div>' +
        '<div id="dashboard-map-slot"></div>';
      dashboard.insertBefore(mapPanel, overview);
    }

    const slot = document.getElementById('dashboard-map-slot');
    const allowed = ['nexus', 'civic', 'atlas', 'frontier'];
    let activeTheme = 'nexus';

    function restoreMap() {
      if (mapContainer.parentElement !== originalParent) {
        if (originalNextSibling && originalNextSibling.parentElement === originalParent) {
          originalParent.insertBefore(mapContainer, originalNextSibling);
        } else {
          originalParent.appendChild(mapContainer);
        }
      }
    }

    function mountMap() {
      if (slot && mapContainer.parentElement !== slot) slot.appendChild(mapContainer);
      if (window.geoMap && !window.geoMap.map && typeof window.geoMap.init === 'function') {
        window.geoMap.init('map-container');
      }
      [100, 350, 800].forEach(function (delay) {
        window.setTimeout(function () {
          if (window.geoMap && window.geoMap.map) window.geoMap.map.invalidateSize(true);
        }, delay);
      });
    }

    function applyInterface(value) {
      activeTheme = allowed.includes(value) ? value : 'nexus';
      root.setAttribute('data-theme', activeTheme);
      dashboard.setAttribute('data-interface', activeTheme);
      selector.value = activeTheme;
      mapPanel.style.display = 'block';
      if (dashboard.classList.contains('active')) mountMap();
    }

    selector.addEventListener('change', function () {
      applyInterface(selector.value);
    });

    document.addEventListener('click', function (event) {
      const nav = event.target.closest && event.target.closest('.nav-btn[data-view]');
      if (!nav) return;
      const target = nav.getAttribute('data-view');
      if (target === 'map') {
        restoreMap();
        window.setTimeout(function () {
          if (window.geoMap && window.geoMap.map) window.geoMap.map.invalidateSize(true);
        }, 180);
      } else if (target === 'dashboard') {
        mountMap();
      }
    }, true);

    const refresh = document.getElementById('btn-dashboard-map-refresh');
    if (refresh) refresh.addEventListener('click', function () {
      if (window.geoMap && typeof window.geoMap.refreshAllLayers === 'function') {
        window.geoMap.refreshAllLayers();
      }
    });

    applyInterface(selector.value || 'nexus');
    console.info('[GeoAlertNER] Original four interface concepts loaded:', activeTheme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInterfaceLayouts, { once: true });
  } else {
    initInterfaceLayouts();
  }
})();
