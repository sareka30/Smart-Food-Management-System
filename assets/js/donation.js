/* ==========================================================================
   AI-Based Food Waste Management System - Food Donation Module
   ========================================================================== */

const DonationModule = {
  cameraStream: null,
  capturedPhotoData: null,

  init() {
    this.bindEvents();
    this.loadDonationsList();
  },

  bindEvents() {
    const form = document.getElementById('donation-form');
    if (form) {
      form.addEventListener('submit', (e) => this.handleDonationSubmit(e));
    }
  },

  // HTML5 Camera API - Start Live Video Stream
  async startCamera() {
    const video = document.getElementById('camera-video');
    const container = document.getElementById('camera-container');
    if (!video || !container) return;

    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = this.cameraStream;
      video.play();
      container.style.display = 'block';
      App.showToast('HTML5 Camera Stream Active', 'info');
    } catch (err) {
      App.showToast('Camera access permission denied or unavailable', 'error');
    }
  },

  // HTML5 Camera API - Capture Canvas Snapshot
  captureSnapshot() {
    const video = document.getElementById('camera-video');
    const canvas = document.getElementById('camera-canvas');
    const preview = document.getElementById('photo-preview');
    if (!video || !canvas || !preview) return;

    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    this.capturedPhotoData = canvas.toDataURL('image/jpeg', 0.8);
    preview.src = this.capturedPhotoData;
    preview.style.display = 'block';

    // Stop Stream
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach(track => track.stop());
      document.getElementById('camera-container').style.display = 'none';
    }
    App.showToast('Photo Snapshot Captured!', 'success');
  },

  // Form Submission & AI Analysis Processing
  async handleDonationSubmit(e) {
    e.preventDefault();
    const currentUser = Auth.getCurrentUser();
    if (!currentUser) {
      App.showToast('Please login to post a food donation.', 'warning');
      return;
    }

    const foodName = document.getElementById('food-name').value;
    const category = document.getElementById('food-category').value;
    const foodType = document.getElementById('food-type').value;
    const quantity = parseInt(document.getElementById('food-qty').value);
    const weightKg = parseFloat(document.getElementById('food-weight').value);
    const cookingTime = document.getElementById('cooking-time').value;
    const storageTemp = document.getElementById('storage-temp').value;
    const packagingType = document.getElementById('packaging-type').value;
    const pickupAddress = document.getElementById('pickup-address').value || currentUser.address || 'City Center';

    // Run AI Simulation Predictions
    const aiAnalysis = AIEngine.predictFreshnessAndShelfLife(category, cookingTime, storageTemp, packagingType);
    const priority = AIEngine.calculateDonationPriority(aiAnalysis.freshnessScore, aiAnalysis.shelfLifeHours, quantity);
    const impact = AIEngine.calculateImpact(weightKg);

    // Duplicate Check
    const existing = await dbManager.getStore('donations');
    const dupCheck = AIEngine.detectDuplicateOrRisk({ foodName, donorId: currentUser.id }, existing);
    if (dupCheck.isDuplicate) {
      App.showToast(dupCheck.message, 'warning');
      return;
    }

    const donationId = Utils.generateId('don');
    const qrText = `DONATION_ID:${donationId}|FOOD:${foodName}|QTY:${quantity}|EXP:${aiAnalysis.expiryTime}`;

    const newDonation = {
      id: donationId,
      foodName,
      category,
      foodType,
      quantity,
      weightKg,
      cookingTime,
      expiryTime: aiAnalysis.expiryTime,
      storageTemp,
      packagingType,
      freshnessScore: aiAnalysis.freshnessScore,
      shelfLifeHours: aiAnalysis.shelfLifeHours,
      priority,
      status: 'Available',
      donorId: currentUser.id,
      donorName: currentUser.name || 'Anonymous Donor',
      pickupAddress,
      lat: currentUser.lat || 13.0827 + (Math.random() - 0.5) * 0.05,
      lng: currentUser.lng || 80.2707 + (Math.random() - 0.5) * 0.05,
      photo: this.capturedPhotoData || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
      qrCode: qrText,
      co2SavedKg: impact.co2SavedKg,
      createdAt: new Date().toISOString()
    };

    await dbManager.saveItem('donations', newDonation);
    
    // Trigger Browser Notification
    Notifications.show(`New Food Donation Added: ${foodName}`, {
      body: `Freshness Score: ${aiAnalysis.freshnessScore}% | Quantity: ${quantity} meals`
    });

    App.showToast('Donation Posted with AI Quality Certificate!', 'success');
    this.renderQRCode(qrText);
    this.loadDonationsList();
    e.target.reset();
  },

  // QR Code Rendering
  renderQRCode(qrDataText) {
    const qrContainer = document.getElementById('qr-canvas-container');
    if (!qrContainer) return;
    qrContainer.innerHTML = '';

    if (typeof QRCode !== 'undefined') {
      new QRCode(qrContainer, {
        text: qrDataText,
        width: 160,
        height: 160,
        colorDark: "#10b981",
        colorLight: "#ffffff"
      });
    } else {
      // SVG Fallback QR code graphic
      qrContainer.innerHTML = `<div style="padding:1rem; background:white; border-radius:10px;"><i class="fas fa-qrcode" style="font-size:5rem; color:#10b981;"></i><p style="font-size:0.75rem; color:#64748b; margin-top:0.5rem;">${qrDataText.substring(0,25)}...</p></div>`;
    }
  },

  // Render Donations List
  async loadDonationsList() {
    const container = document.getElementById('donations-list-container');
    if (!container) return;

    const donations = await dbManager.getStore('donations');
    if (donations.length === 0) {
      container.innerHTML = `<div class="glass-card" style="text-align:center; padding:3rem;"><i class="fas fa-box-open" style="font-size:3rem; color:var(--text-muted);"></i><p style="margin-top:1rem; color:var(--text-secondary);">No active food donations found.</p></div>`;
      return;
    }

    container.innerHTML = donations.map(d => `
      <div class="glass-card flex-column gap-2" style="position:relative;">
        <div class="flex-between">
          <span class="badge ${d.foodType === 'Veg' ? 'badge-success' : 'badge-danger'}">${d.foodType}</span>
          <span class="badge ${d.priority === 'Critical' ? 'badge-danger' : d.priority === 'High' ? 'badge-warning' : 'badge-info'}">AI Priority: ${d.priority}</span>
        </div>
        <img src="${d.photo}" alt="${d.foodName}" style="width:100%; height:160px; object-fit:cover; border-radius:var(--radius-sm);" />
        <div>
          <h4 style="font-size:1.1rem; margin-bottom:0.25rem;">${Utils.sanitizeHTML(d.foodName)}</h4>
          <p style="font-size:0.85rem; color:var(--text-secondary);"><i class="fas fa-store"></i> ${Utils.sanitizeHTML(d.donorName)}</p>
        </div>
        <div class="flex-between" style="font-size:0.85rem; background:var(--input-bg); padding:0.5rem 0.75rem; border-radius:var(--radius-sm);">
          <span><i class="fas fa-chart-line" style="color:var(--accent-emerald);"></i> Freshness: <strong>${d.freshnessScore}%</strong></span>
          <span><i class="fas fa-clock" style="color:var(--accent-amber);"></i> Shelf Life: <strong>${d.shelfLifeHours}h</strong></span>
        </div>
        <div class="flex-between" style="font-size:0.85rem; color:var(--text-muted);">
          <span>Qty: ${d.quantity} meals (${d.weightKg} kg)</span>
          <span class="badge badge-success">${d.status}</span>
        </div>
        <button class="btn btn-sm btn-secondary" onclick="DonationModule.showQRModal('${d.id}')"><i class="fas fa-qrcode"></i> View QR Tag</button>
      </div>
    `).join('');
  },

  async showQRModal(donationId) {
    const donations = await dbManager.getStore('donations');
    const item = donations.find(d => d.id === donationId);
    if (!item) return;

    const modal = document.getElementById('qr-modal');
    const modalBody = document.getElementById('qr-modal-body');
    if (modal && modalBody) {
      modalBody.innerHTML = `
        <div style="text-align:center;">
          <h3 style="margin-bottom:0.5rem;">${Utils.sanitizeHTML(item.foodName)}</h3>
          <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:1.5rem;">Scan this QR code during pickup & delivery verification</p>
          <div id="modal-qr-target" class="flex-center" style="margin-bottom:1.5rem;"></div>
          <div style="font-size:0.8rem; background:var(--input-bg); padding:0.75rem; border-radius:var(--radius-sm); text-align:left;">
            <div><strong>ID:</strong> ${item.id}</div>
            <div><strong>Expiry:</strong> ${Utils.formatDate(item.expiryTime)}</div>
            <div><strong>Freshness:</strong> ${item.freshnessScore}%</div>
          </div>
        </div>
      `;
      modal.classList.add('active');
      this.renderQRCode(item.qrCode || item.id);
    }
  }
};
