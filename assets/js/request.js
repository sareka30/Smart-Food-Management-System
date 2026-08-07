/* ==========================================================================
   AI-Based Food Waste Management System - NGO Food Request & Claim Module
   ========================================================================== */

const RequestModule = {
  init() {
    this.loadAvailableDonations();
    this.bindEvents();
  },

  bindEvents() {
    const reqForm = document.getElementById('ngo-request-form');
    if (reqForm) {
      reqForm.addEventListener('submit', (e) => this.handleRequestSubmit(e));
    }
  },

  // Handle Emergency NGO Request Submission
  async handleRequestSubmit(e) {
    e.preventDefault();
    const currentUser = Auth.getCurrentUser();

    const peopleCount = parseInt(document.getElementById('req-people').value);
    const urgency = document.getElementById('req-urgency').value;
    const location = document.getElementById('req-location').value;
    const notes = document.getElementById('req-notes').value;

    const newRequest = {
      id: Utils.generateId('req'),
      ngoId: currentUser ? currentUser.id : 'ngo_guest',
      ngoName: currentUser ? currentUser.name : 'Community NGO Shelter',
      peopleCount,
      urgency,
      location,
      notes,
      status: 'Active',
      createdAt: new Date().toISOString()
    };

    await dbManager.saveItem('requests', newRequest);
    App.showToast('Emergency Food Support Request Published!', 'success');
    Notifications.show(`Emergency Food Request (${peopleCount} People)`, {
      body: `Location: ${location} | Urgency: ${urgency}`
    });
    e.target.reset();
    this.loadAvailableDonations();
  },

  // Load Donations and Apply AI Matching Algorithm
  async loadAvailableDonations() {
    const container = document.getElementById('ngo-donations-grid');
    if (!container) return;

    const donations = await dbManager.getStore('donations');
    const ngos = await dbManager.getStore('users');
    const currentNGO = Auth.getCurrentUser() || { lat: 13.0878, lng: 80.2785, capacity: 200 };

    const available = donations.filter(d => d.status === 'Available');

    if (available.length === 0) {
      container.innerHTML = `<div class="glass-card" style="text-align:center; padding:3rem; grid-column: 1/-1;"><i class="fas fa-hand-holding-heart" style="font-size:3rem; color:var(--text-muted);"></i><p style="margin-top:1rem; color:var(--text-secondary);">No unclaimed donations currently available.</p></div>`;
      return;
    }

    container.innerHTML = available.map(d => {
      // Calculate AI Smart Match Score
      const match = AIEngine.matchBestNGO(d, [currentNGO]);
      const matchScore = match ? match.matchScore : 88;
      const distance = Utils.calculateDistance(currentNGO.lat, currentNGO.lng, d.lat, d.lng);

      return `
        <div class="glass-card flex-column gap-2">
          <div class="flex-between">
            <span class="badge badge-success">${d.category}</span>
            <span class="badge badge-info" style="font-size:0.8rem;"><i class="fas fa-brain"></i> Match: ${matchScore}%</span>
          </div>
          <img src="${d.photo}" alt="${d.foodName}" style="width:100%; height:160px; object-fit:cover; border-radius:var(--radius-sm);" />
          <div>
            <h4 style="font-size:1.1rem; margin-bottom:0.25rem;">${Utils.sanitizeHTML(d.foodName)}</h4>
            <p style="font-size:0.85rem; color:var(--text-secondary);"><i class="fas fa-building"></i> ${Utils.sanitizeHTML(d.donorName)}</p>
          </div>
          <div style="font-size:0.85rem; background:var(--input-bg); padding:0.6rem; border-radius:var(--radius-sm); display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
            <div><i class="fas fa-utensils" style="color:var(--accent-emerald);"></i> ${d.quantity} meals</div>
            <div><i class="fas fa-map-marker-alt" style="color:var(--accent-primary);"></i> ${distance} km away</div>
            <div><i class="fas fa-hourglass-half" style="color:var(--accent-amber);"></i> ${d.shelfLifeHours}h left</div>
            <div><i class="fas fa-leaf" style="color:var(--accent-teal);"></i> ${d.co2SavedKg || 12}kg CO₂</div>
          </div>
          <button class="btn btn-primary" style="width:100%;" onclick="RequestModule.claimDonation('${d.id}')">
            <i class="fas fa-check-circle"></i> Claim Food for NGO
          </button>
        </div>
      `;
    }).join('');
  },

  // NGO Claims Donation
  async claimDonation(donationId) {
    const donations = await dbManager.getStore('donations');
    const donation = donations.find(d => d.id === donationId);
    if (!donation) return;

    const currentUser = Auth.getCurrentUser();
    donation.status = 'Claimed / Pending Pickup';
    donation.claimedBy = currentUser ? currentUser.name : 'Annadanam NGO';
    donation.claimedAt = new Date().toISOString();

    await dbManager.saveItem('donations', donation);
    
    // Create delivery task for volunteers
    const newDelivery = {
      id: Utils.generateId('del'),
      donationId: donation.id,
      foodName: donation.foodName,
      donorName: donation.donorName,
      ngoName: donation.claimedBy,
      pickupLat: donation.lat,
      pickupLng: donation.lng,
      dropLat: currentUser ? currentUser.lat || 13.0878 : 13.0878,
      dropLng: currentUser ? currentUser.lng || 80.2785 : 80.2785,
      status: 'Ready for Pickup',
      assignedVolunteer: null
    };

    await dbManager.saveItem('deliveries', newDelivery);
    App.showToast('Donation claimed! Added to Volunteer Delivery Queue.', 'success');
    this.loadAvailableDonations();
  }
};
