/* ==========================================================================
   AI-Based Food Waste Management System - Auth & Session Manager
   ========================================================================== */

const Auth = {
  CURRENT_USER_KEY: 'ai_food_current_user',

  // Get currently logged-in user
  getCurrentUser() {
    const raw = localStorage.getItem(this.CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  // Save current user session
  setCurrentUser(user) {
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
  },

  // Logout current user
  logout() {
    localStorage.removeItem(this.CURRENT_USER_KEY);
    window.location.href = 'login.html';
  },

  // Authenticate user
  async login(email, password, role) {
    const users = await dbManager.getStore('users');
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return { success: false, message: 'No account found with this email address.' };
    }

    if (role && user.role !== role && user.role !== 'admin') {
      return { success: false, message: `Account is registered as ${user.role.toUpperCase()}, not ${role.toUpperCase()}.` };
    }

    if (user.status === 'pending') {
      return { success: false, message: 'Your account registration is pending Admin approval.' };
    }

    // Set session
    this.setCurrentUser(user);
    return { success: true, user };
  },

  // Register new user
  async register(userData) {
    const users = await dbManager.getStore('users');
    const existing = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());

    if (existing) {
      return { success: false, message: 'Email address is already registered.' };
    }

    const newUser = {
      id: Utils.generateId('user'),
      name: userData.name,
      email: userData.email,
      role: userData.role || 'donor',
      orgType: userData.orgType || 'Individual',
      status: userData.role === 'admin' ? 'approved' : 'approved', // Default approved for smooth demo
      photo: userData.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      phone: userData.phone || '',
      address: userData.address || 'City Center',
      points: 100,
      joined: new Date().toISOString().split('T')[0]
    };

    await dbManager.saveItem('users', newUser);
    this.setCurrentUser(newUser);
    return { success: true, user: newUser };
  },

  // OTP Simulation
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  },

  // Protect Pages by Role
  requireAuth(allowedRoles = []) {
    const user = this.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role) && user.role !== 'admin') {
      alert(`Access Restricted. Required Role: ${allowedRoles.join(' or ')}`);
      window.location.href = 'dashboard.html';
      return null;
    }
    return user;
  }
};
