/* ==========================================================================
   AI-Based Food Waste Management System - AI Simulation Engine
   ========================================================================== */

const AIEngine = {
  // 1. AI Freshness & Shelf Life Prediction Algorithm
  predictFreshnessAndShelfLife(category, cookingTimeStr, storageTemp, packagingType) {
    const cookingTime = new Date(cookingTimeStr || Date.now());
    const now = new Date();
    const hoursElapsed = Math.max(0, (now - cookingTime) / (1000 * 3600));

    // Base Shelf Life Matrix (in Hours)
    const categoryBaseHours = {
      'Cooked Meals': 8,
      'Buffet Surplus': 6,
      'Bakery & Desserts': 24,
      'Packaged Food': 72,
      'Fruits & Vegetables': 48,
      'Dairy Products': 12,
      'Beverages': 18
    };

    const baseHours = categoryBaseHours[category] || 10;
    
    // Thermal Storage Multipliers
    let tempMultiplier = 1.0;
    if (storageTemp && storageTemp.includes('Hot')) tempMultiplier = 0.85; // Degrades faster if kept warm
    if (storageTemp && storageTemp.includes('Refrigerated')) tempMultiplier = 1.6; // Preserves longer

    // Packaging Multipliers
    let packMultiplier = 1.0;
    if (packagingType === 'Sealed Container') packMultiplier = 1.25;
    if (packagingType === 'Vacuum Packed') packMultiplier = 1.5;
    if (packagingType === 'Loose / Open') packMultiplier = 0.75;

    const totalShelfLifeHours = Math.round(baseHours * tempMultiplier * packMultiplier);
    const remainingHours = Math.max(0, totalShelfLifeHours - hoursElapsed);
    const freshnessScore = Math.max(0, Math.min(100, Math.round((remainingHours / totalShelfLifeHours) * 100)));

    let riskLevel = 'Low Risk';
    if (freshnessScore < 60) riskLevel = 'Moderate Risk';
    if (freshnessScore < 30) riskLevel = 'High Risk - Expedite';
    if (freshnessScore < 15) riskLevel = 'Unsafe / Expired';

    return {
      freshnessScore,
      shelfLifeHours: parseFloat(remainingHours.toFixed(1)),
      totalShelfLifeHours,
      riskLevel,
      expiryTime: new Date(now.getTime() + remainingHours * 3600 * 1000).toISOString()
    };
  },

  // 2. AI Donation Priority Determination
  calculateDonationPriority(freshnessScore, remainingHours, quantity) {
    if (freshnessScore < 35 || remainingHours < 2) return 'Critical';
    if (freshnessScore < 65 || remainingHours < 4) return 'High';
    if (quantity > 100) return 'High';
    if (freshnessScore < 85) return 'Medium';
    return 'Low';
  },

  // 3. AI Smart Receiver & NGO Matcher Algorithm
  matchBestNGO(donation, ngosList) {
    if (!ngosList || ngosList.length === 0) return null;

    const scoredNGOs = ngosList.map(ngo => {
      const distance = Utils.calculateDistance(donation.lat, donation.lng, ngo.lat, ngo.lng);
      
      // Distance Score (0 - 40 pts)
      const distanceScore = Math.max(0, 40 - distance * 3);
      
      // Capacity Score (0 - 30 pts)
      const capacityRatio = Math.min(1, (ngo.capacity || 100) / (donation.quantity || 10));
      const capacityScore = capacityRatio * 30;

      // Urgency / Priority Score (0 - 30 pts)
      let urgencyScore = 15;
      if (donation.priority === 'Critical') urgencyScore = 30;
      if (donation.priority === 'High') urgencyScore = 25;

      const totalMatchScore = Math.round(distanceScore + capacityScore + urgencyScore);

      return {
        ngo,
        distance,
        matchScore: Math.min(100, totalMatchScore),
        estimatedTimeMins: Math.round(distance * 4 + 10) // Approx speed
      };
    });

    // Sort by Match Score Descending
    scoredNGOs.sort((a, b) => b.matchScore - a.matchScore);
    return scoredNGOs[0];
  },

  // 4. AI Carbon & Environmental Impact Calculator
  calculateImpact(weightKg) {
    const kg = parseFloat(weightKg) || 0;
    return {
      co2SavedKg: parseFloat((kg * 2.5).toFixed(1)),
      waterSavedLiters: Math.round(kg * 1000),
      moneySavedINR: Math.round(kg * 250),
      mealsServed: Math.round(kg / 0.4)
    };
  },

  // 5. AI Duplicate & Safety Risk Detection
  detectDuplicateOrRisk(newDonation, existingDonations) {
    const dup = existingDonations.find(d => 
      d.foodName.toLowerCase() === newDonation.foodName.toLowerCase() &&
      d.donorId === newDonation.donorId &&
      d.status === 'Available'
    );
    if (dup) {
      return { isDuplicate: true, message: 'Matching active donation already posted recently.' };
    }
    return { isDuplicate: false };
  }
};
