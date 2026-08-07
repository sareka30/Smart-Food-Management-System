/* ==========================================================================
   AI-Based Food Waste Management System - Utilities & Helpers
   ========================================================================== */

const Utils = {
  // Generate Unique ID
  generateId(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  },

  // Format Date & Time
  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  // Relative Time String ("2 hours ago", "in 45 mins")
  getRelativeTime(dateStr) {
    if (!dateStr) return 'N/A';
    const now = new Date();
    const target = new Date(dateStr);
    const diffMs = target - now;
    const diffMins = Math.round(diffMs / (1000 * 60));

    if (diffMins === 0) return 'Just now';
    if (diffMins > 0) {
      if (diffMins < 60) return `In ${diffMins} mins`;
      const hours = Math.floor(diffMins / 60);
      return `In ${hours} hr${hours > 1 ? 's' : ''}`;
    } else {
      const absMins = Math.abs(diffMins);
      if (absMins < 60) return `${absMins} mins ago`;
      const hours = Math.floor(absMins / 60);
      return `${hours} hr${hours > 1 ? 's' : ''} ago`;
    }
  },

  // Haversine Distance Formula between 2 Lat/Lng Coordinates in Kilometers
  calculateDistance(lat1, lon1, lat2, lon2) {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 5.0; // Fallback estimate
    const R = 6371; // Radius of Earth in KM
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(2));
  },

  // XSS Prevention Sanitizer
  sanitizeHTML(str) {
    if (!str) return '';
    const temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
  },

  // Language Translation Dictionary
  translations: {
    en: {
      hero_title: "AI-Powered Food Waste Reduction & Rescue Platform",
      hero_subtitle: "Connecting restaurants, hotels, hostels, and homes with NGOs and volunteers using Artificial Intelligence to eliminate hunger and food waste.",
      donate_btn: "Donate Surplus Food",
      request_btn: "Request Food Support",
      food_saved: "Food Saved Today",
      meals_distributed: "Meals Distributed",
      active_donors: "Active Donors",
      volunteers: "Volunteers",
      waste_counter: "Live Waste Reduction Counter",
      login: "Login",
      register: "Register",
      dashboard: "Dashboard",
      donor: "Donor Portal",
      ngo: "NGO Portal",
      volunteer: "Volunteer Portal",
      admin: "Admin Panel",
      reports: "Reports",
      settings: "Settings",
      profile: "Profile"
    },
    ta: {
      hero_title: "செயற்கை நுண்ணறிவு மூலம் உணவு கழிவு குறைப்பு தளம்",
      hero_subtitle: "உணவகங்கள், ஹோட்டல்கள் மற்றும் வீடுகளை தொண்டு நிறுவனங்களுடன் இணைக்கிறது.",
      donate_btn: "உணவு வழங்கிடுக",
      request_btn: "உணவு கோருக",
      food_saved: "இன்று சேமிக்கப்பட்ட உணவு",
      meals_distributed: "வழங்கப்பட்ட உணவுகள்",
      login: "உள்நுழை"
    },
    hi: {
      hero_title: "एआई-संचालित खाद्य अपशिष्ट निवारण मंच",
      hero_subtitle: "रेस्तरां, होटलों और घरों को एनजीओ और स्वयंसेवकों से जोड़ना।",
      donate_btn: "भोजन दान करें",
      request_btn: "भोजन का अनुरोध करें",
      food_saved: "आज बचाया गया भोजन",
      meals_distributed: "वितरित भोजन",
      login: "लॉग इन"
    },
    kn: {
      hero_title: "ಎಐ-ಆಧಾರಿತ ಆಹಾರ ಪೋಲು ತಡೆಗಟ್ಟುವ ವೇದಿಕೆ",
      donate_btn: "ಆಹಾರ ದಾನ ಮಾಡಿ",
      request_btn: "ಆಹಾರ ವಿನಂತಿಸಿ"
    },
    te: {
      hero_title: "AI ಆಧಾರಿತ ಆಹಾರ ತ್ಯಾಜ್ಯ ನಿವಾರಣಾ ವೇದಿಕೆ",
      donate_btn: "ఆహారం విరాళం ఇవ్వండి",
      request_btn: "ఆహారం అభ్యర్థించండి"
    },
    ml: {
      hero_title: "എഐ അധിഷ്ഠിത ഭക്ഷണ പാഴാക്കൽ പ്രതിരോധ പ്ലാറ്റ്ഫോം",
      donate_btn: "ഭക്ഷണം ദാനം ചെയ്യുക",
      request_btn: "ഭക്ഷണം അഭ്യർത്ഥിക്കുക"
    },
    mr: {
      hero_title: "एआय-आधारित अन्न नासाडी निवारण मंच",
      donate_btn: "अन्न दान करा",
      request_btn: "अन्नाची विनंती करा"
    },
    gu: {
      hero_title: "AI આધારિત ખોરાક બગાડ નિવારણ પ્લેટફોર્મ",
      donate_btn: "ખોરાક દાન કરો",
      request_btn: "ખોરાકની વિનંતી કરો"
    },
    bn: {
      hero_title: "এআই-চালিত খাদ্য অপচয় রোধ প্ল্যাটফর্ম",
      donate_btn: "খাবার দান করুন",
      request_btn: "খাবারের অনুরোধ করুন"
    },
    or: {
      hero_title: "AI-ଚାଳିତ ଖାଦ୍ୟ ନଷ୍ଟ ନିବାରଣ ପ୍ଲାଟଫର୍ମ",
      donate_btn: "ଖାଦ୍ୟ ଦାନ କରନ୍ତୁ",
      request_btn: "ଖାଦ୍ୟ ଅନୁରୋଧ କରନ୍ତୁ"
    },
    pa: {
      hero_title: "AI-ਅਧਾਰਿਤ ਭੋਜਨ ਦੀ ਬਰਬਾਦੀ ਰੋਕੂ ਪਲੇਟਫਾਰਮ",
      donate_btn: "ਭੋਜਨ ਦਾਨ ਕਰੋ",
      request_btn: "ਭੋਜਨ ਦੀ ਮੰਗ ਕਰੋ"
    },
    as: {
      hero_title: "AI-চালিত খাদ্য অপচয় ৰোধ প্লেটফৰ্ম",
      donate_btn: "খাদ্য দান কৰক",
      request_btn: "খাদ্যৰ অনুৰোধ কৰক"
    }
  }
};
