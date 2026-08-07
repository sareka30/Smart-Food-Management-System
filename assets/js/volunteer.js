/* ==========================================================================
   AI-Based Food Waste Management System - Volunteer & Route Tracking Module
   ========================================================================== */

const VolunteerModule = {
  activeDelivery: null,

  init() {
    this.loadDeliveriesList();
    this.loadLeaderboard();
  },

  async loadDeliveriesList() {
    const container = document.getElementById('volunteer-deliveries-list');
    if (!container) return;

    const deliveries = await dbManager.getStore('deliveries');
    const donations = await dbManager.getStore('donations');

    if (deliveries.length === 0) {
      // Create fallback delivery task from available claimed donations
      const claimed = donations.filter(d => d.status.includes('Claimed'));
      if (claimed.length > 0) {
        for (const c of claimed) {
          const del = {
            id: Utils.generateId('del'),
            donationId: c.id,
            foodName: c.foodName,
            donorName: c.donorName,
            ngoName: c.claimedBy || 'Annadanam NGO',
            pickupLat: c.lat,
            pickupLng: c.lng,
            dropLat: 13.0878,
            dropLng: 80.2785,
            status: 'Ready for Pickup',
            assignedVolunteer: null
          };
          await dbManager.saveItem('deliveries', del);
        }
      }
    }

    const updatedDeliveries = await dbManager.getStore('deliveries');
    const readyTasks = updatedDeliveries.filter(d => d.status === 'Ready for Pickup' || d.status === 'In Delivery');

    if (readyTasks.length === 0) {
      container.innerHTML = `<div class="glass-card" style="text-align:center; padding:3rem;"><i class="fas fa-truck" style="font-size:3rem; color:var(--text-muted);"></i><p style="margin-top:1rem; color:var(--text-secondary);">No pending deliveries available in your region.</p></div>`;
      return;
    }

    container.innerHTML = readyTasks.map(del => `
      <div class="glass-card flex-column gap-2" style="border-left: 4px solid var(--accent-emerald);">
        <div class="flex-between">
          <span class="badge badge-warning">${del.status}</span>
          <span style="font-size:0.8rem; font-weight:600; color:var(--accent-purple);"><i class="fas fa-coins"></i> +50 Rescue Points</span>
        </div>
        <h4 style="font-size:1.15rem;">${Utils.sanitizeHTML(del.foodName)}</h4>
        <div style="font-size:0.85rem; color:var(--text-secondary);" class="flex-column gap-1">
          <div><i class="fas fa-store" style="color:var(--accent-emerald); width:20px;"></i> <strong>Pickup:</strong> ${Utils.sanitizeHTML(del.donorName)}</div>
          <div><i class="fas fa-heart" style="color:var(--accent-rose); width:20px;"></i> <strong>Deliver To:</strong> ${Utils.sanitizeHTML(del.ngoName)}</div>
        </div>
        <div class="flex gap-2" style="margin-top:0.5rem;">
          <button class="btn btn-primary btn-sm" style="flex:1;" onclick="VolunteerModule.acceptDelivery('${del.id}')">
            <i class="fas fa-route"></i> Track Route
          </button>
          <button class="btn btn-secondary btn-sm" onclick="VolunteerModule.openQRScanModal('${del.id}')">
            <i class="fas fa-qrcode"></i> Scan QR
          </button>
        </div>
      </div>
    `).join('');
  },

  // Accept Delivery & Plot Leaflet Route
  async acceptDelivery(deliveryId) {
    const deliveries = await dbManager.getStore('deliveries');
    const del = deliveries.find(d => d.id === deliveryId);
    if (!del) return;

    this.activeDelivery = del;
    del.status = 'In Delivery';
    const currentUser = Auth.getCurrentUser();
    if (currentUser) del.assignedVolunteer = currentUser.name;

    await dbManager.saveItem('deliveries', del);
    App.showToast(`Delivery Task Assigned! Routing started.`, 'info');

    // Initialize Map and Plot Route
    MapModule.init('volunteer-map', del.pickupLat, del.pickupLng, 14);
    MapModule.clearMarkers();
    MapModule.addMarker(del.pickupLat, del.pickupLng, `Pickup: ${del.donorName}`, del.foodName, 'donor');
    MapModule.addMarker(del.dropLat, del.dropLng, `Dropoff: ${del.ngoName}`, 'Destination NGO Shelter', 'ngo');
    MapModule.plotRoute(del.pickupLat, del.pickupLng, del.dropLat, del.dropLng);

    this.loadDeliveriesList();
  },

  // Open Simulated HTML5 QR Code Scanner Modal
  openQRScanModal(deliveryId) {
    const modal = document.getElementById('scanner-modal');
    if (!modal) return;

    const modalBody = document.getElementById('scanner-modal-body');
    if (modalBody) {
      modalBody.innerHTML = `
        <div style="text-align:center;">
          <h3 style="margin-bottom:0.5rem;"><i class="fas fa-qrcode" style="color:var(--accent-emerald);"></i> QR Code Scanner</h3>
          <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:1.5rem;">Align QR code inside frame to verify delivery completion</p>
          <div style="position:relative; width:260px; height:260px; margin:0 auto 1.5rem; border:3px dashed var(--accent-emerald); border-radius:var(--radius-md); overflow:hidden; background:#000;" class="flex-center">
            <i class="fas fa-camera" style="font-size:3rem; color:rgba(255,255,255,0.4); animation:pulse-glow 1.5s infinite;"></i>
            <div style="position:absolute; top:50%; left:0; width:100%; height:2px; background:var(--accent-emerald); box-shadow:0 0 10px var(--accent-emerald); animation:scan-line 2s infinite ease-in-out;"></div>
          </div>
          <button class="btn btn-primary btn-lg" style="width:100%;" onclick="VolunteerModule.completeDelivery('${deliveryId}')">
            <i class="fas fa-check-circle"></i> Simulate Verified Scan & Complete
          </button>
        </div>
      `;
      modal.classList.add('active');
    }
  },

  // Complete Verified Delivery Task
  async completeDelivery(deliveryId) {
    const deliveries = await dbManager.getStore('deliveries');
    const del = deliveries.find(d => d.id === deliveryId);
    if (!del) return;

    del.status = 'Completed';
    del.completedAt = new Date().toISOString();
    await dbManager.saveItem('deliveries', del);

    // Update Donation Status
    const donations = await dbManager.getStore('donations');
    const don = donations.find(d => d.id === del.donationId);
    if (don) {
      don.status = 'Delivered & Consumed';
      await dbManager.saveItem('donations', don);
    }

    // Award Points to Volunteer User
    const currentUser = Auth.getCurrentUser();
    if (currentUser) {
      currentUser.points = (currentUser.points || 0) + 50;
      currentUser.deliveriesCompleted = (currentUser.deliveriesCompleted || 0) + 1;
      Auth.setCurrentUser(currentUser);
      await dbManager.saveItem('users', currentUser);
    }

    const modal = document.getElementById('scanner-modal');
    if (modal) modal.classList.remove('active');

    App.showToast('Delivery Verified & Completed! +50 Points Awarded!', 'success');
    Notifications.show('Delivery Completed!', { body: `${del.foodName} delivered to ${del.ngoName}` });
    this.loadDeliveriesList();
    this.loadLeaderboard();
  },

  // Render Leaderboard
  async loadLeaderboard() {
    const container = document.getElementById('volunteer-leaderboard');
    if (!container) return;

    const users = await dbManager.getStore('users');
    const volunteers = users.filter(u => u.role === 'volunteer' || u.points > 0);
    volunteers.sort((a, b) => (b.points || 0) - (a.points || 0));

    container.innerHTML = volunteers.map((v, rank) => `
      <div class="glass-card flex-between" style="padding:0.85rem 1.25rem;">
        <div class="flex items-center gap-2">
          <div style="width:32px; height:32px; border-radius:50%; background:${rank === 0 ? '#f59e0b' : rank === 1 ? '#94a3b8' : '#b45309'}; color:white; font-weight:800; display:flex; align-items:center; justify-content:center;">${rank + 1}</div>
          <img src="${v.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" style="width:40px; height:40px; border-radius:50%; object-fit:cover;" />
          <div>
            <h5 style="font-size:0.95rem;">${Utils.sanitizeHTML(v.name)}</h5>
            <span style="font-size:0.75rem; color:var(--text-muted);">${v.badge || 'Waste Hero'}</span>
          </div>
        </div>
        <div style="font-family:var(--font-heading); font-weight:800; color:var(--accent-emerald); font-size:1.1rem;">
          ${v.points || 100} pts
        </div>
      </div>
    `).join('');
  }
};
