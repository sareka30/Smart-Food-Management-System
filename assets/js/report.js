/* ==========================================================================
   AI-Based Food Waste Management System - PDF Report Engine (jsPDF)
   ========================================================================== */

const ReportGenerator = {
  // Generate Donation Activity PDF Report
  async generateDonationReport() {
    if (typeof jspdf === 'undefined' && typeof jsPDF === 'undefined') {
      App.showToast('jsPDF library initializing...', 'info');
    }

    const { jsPDF } = window.jspdf || window;
    const doc = new jsPDF();
    const donations = await dbManager.getStore('donations');

    // Header Branding
    doc.setFillColor(16, 185, 129); // Emerald
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('AI Food Waste Management System', 15, 18);
    doc.setFontSize(10);
    doc.text('Official Food Donation & Rescue Audit Report', 15, 25);

    // Metadata
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Generated Date: ${new Date().toLocaleDateString()}`, 15, 45);
    doc.text(`Total Donations Recorded: ${donations.length}`, 15, 52);

    let y = 65;
    doc.setFontSize(12);
    doc.text('Donation Records Summary:', 15, y);
    y += 10;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('ID', 15, y);
    doc.text('Food Item', 40, y);
    doc.text('Donor', 90, y);
    doc.text('Qty', 140, y);
    doc.text('Status', 165, y);
    y += 4;
    doc.line(15, y, 195, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    donations.slice(0, 15).forEach((d, idx) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(d.id.substring(0, 10), 15, y);
      doc.text(d.foodName.substring(0, 24), 40, y);
      doc.text((d.donorName || 'Donor').substring(0, 22), 90, y);
      doc.text(`${d.quantity} meals`, 140, y);
      doc.text(d.status, 165, y);
      y += 8;
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('Verified by AI Food Rescue Algorithm | Zero-Food-Waste Initiative 2026', 15, 285);

    doc.save(`Food_Donation_Report_${Date.now()}.pdf`);
    App.showToast('Donation PDF Report Generated & Downloaded!', 'success');
  },

  // Generate Volunteer Certificate PDF
  generateVolunteerCertificate(userName = 'Rahul Sharma') {
    const { jsPDF } = window.jspdf || window;
    const doc = new jsPDF('landscape');

    // Decorative Border
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(4);
    doc.rect(10, 10, 277, 190);

    doc.setFillColor(16, 185, 129);
    doc.rect(12, 12, 273, 20, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('AI FOOD RESCUE INITIATIVE - CERTIFICATE OF RECOGNITION', 25, 26);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(26);
    doc.setFont('helvetica', 'bold');
    doc.text('CERTIFICATE OF HEROISM', 75, 65);

    doc.setFontSize(13);
    doc.setFont('helvetica', 'normal');
    doc.text('This certificate is proudly awarded to', 110, 85);

    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 185, 129);
    doc.text(userName.toUpperCase(), 105, 105);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('For outstanding dedication, volunteer service, and rescuing surplus food to feed needy communities.', 45, 125);
    doc.text('Your contribution has prevented food waste and significantly reduced CO2 emissions.', 60, 135);

    doc.setFont('helvetica', 'bold');
    doc.text('Issued Date: August 2026', 40, 175);
    doc.text('Official Seal: AI Sustainability Board', 180, 175);

    doc.save(`Volunteer_Certificate_${userName.replace(/\s+/g, '_')}.pdf`);
    App.showToast('Volunteer Certificate PDF Exported!', 'success');
  }
};
