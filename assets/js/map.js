/* ==========================================================================
   AI-Based Food Waste Management System - Leaflet Map Integration Module
   ========================================================================== */

const MapModule = {
  map: null,
  markersLayer: null,
  routePolyline: null,

  init(containerId = 'leaflet-map', initialLat = 13.0827, initialLng = 80.2707, zoom = 13) {
    const el = document.getElementById(containerId);
    if (!el || typeof L === 'undefined') return;

    if (this.map) {
      this.map.remove();
    }

    this.map = L.map(containerId).setView([initialLat, initialLng], zoom);

    // OpenStreetMap Tile Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(this.map);

    this.markersLayer = L.layerGroup().addTo(this.map);
  },

  // Add Custom Color-Coded Marker
  addMarker(lat, lng, title, detailsHTML, type = 'donor') {
    if (!this.map) return;

    // Color definitions per type
    const colors = {
      donor: '#10b981', // Emerald
      ngo: '#2563eb',   // Blue
      volunteer: '#8b5cf6', // Purple
      receiver: '#f59e0b'  // Amber
    };

    const color = colors[type] || '#10b981';

    const customIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `<div style="background-color:${color}; width:28px; height:28px; border-radius:50%; border:3px solid white; box-shadow:0 0 10px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:0.75rem;"><i class="fas fa-map-marker-alt"></i></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    const marker = L.marker([lat, lng], { icon: customIcon }).addTo(this.markersLayer);
    
    const popupContent = `
      <div style="padding:0.5rem;">
        <h4 style="margin-bottom:0.25rem; font-size:1.05rem;">${Utils.sanitizeHTML(title)}</h4>
        <div style="font-size:0.85rem; color:var(--text-secondary);">${detailsHTML}</div>
      </div>
    `;
    
    marker.bindPopup(popupContent);
    return marker;
  },

  // Plot Delivery Route Line between Donor & NGO
  plotRoute(startLat, startLng, endLat, endLng) {
    if (!this.map) return;
    if (this.routePolyline) {
      this.map.removeLayer(this.routePolyline);
    }

    const latlngs = [
      [startLat, startLng],
      [endLat, endLng]
    ];

    this.routePolyline = L.polyline(latlngs, {
      color: '#10b981',
      weight: 5,
      opacity: 0.8,
      dashArray: '10, 10',
      lineCap: 'round'
    }).addTo(this.map);

    this.map.fitBounds(this.routePolyline.getBounds(), { padding: [40, 40] });
  },

  clearMarkers() {
    if (this.markersLayer) {
      this.markersLayer.clearLayers();
    }
  }
};
