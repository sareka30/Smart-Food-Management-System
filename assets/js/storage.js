/* ==========================================================================
   AI-Based Food Waste Management System - Data Storage Layer
   IndexedDB Engine with LocalStorage Fallback & Dynamic Seeder
   ========================================================================== */

class StorageManager {
  constructor() {
    this.dbName = 'AIFoodWasteDB';
    this.dbVersion = 1;
    this.db = null;
    this.isIndexedDBSupported = 'indexedDB' in window;
    this.init();
  }

  async init() {
    if (this.isIndexedDBSupported) {
      try {
        this.db = await this.openIndexedDB();
        await this.seedInitialData();
      } catch (err) {
        console.warn('IndexedDB initialization failed, falling back to LocalStorage:', err);
        this.isIndexedDBSupported = false;
        this.seedLocalStorage();
      }
    } else {
      this.seedLocalStorage();
    }
  }

  openIndexedDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('users')) db.createObjectStore('users', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('donations')) db.createObjectStore('donations', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('requests')) db.createObjectStore('requests', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('deliveries')) db.createObjectStore('deliveries', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('logs')) db.createObjectStore('logs', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
      };

      request.onsuccess = (e) => resolve(e.target.result);
      request.onerror = (e) => reject(e.target.error);
    });
  }

  // Get data from Store
  async getStore(storeName) {
    if (this.isIndexedDBSupported && this.db) {
      return new Promise((resolve) => {
        const tx = this.db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve(this.getFromLocalStorage(storeName));
      });
    }
    return this.getFromLocalStorage(storeName);
  }

  // Save/Update item in Store
  async saveItem(storeName, item) {
    if (this.isIndexedDBSupported && this.db) {
      return new Promise((resolve) => {
        const tx = this.db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.put(item);
        tx.oncomplete = () => {
          this.syncLocalStorage(storeName);
          resolve(true);
        };
        tx.onerror = () => resolve(this.saveToLocalStorage(storeName, item));
      });
    }
    return this.saveToLocalStorage(storeName, item);
  }

  // Delete item from Store
  async deleteItem(storeName, id) {
    if (this.isIndexedDBSupported && this.db) {
      return new Promise((resolve) => {
        const tx = this.db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.delete(id);
        tx.oncomplete = () => {
          this.syncLocalStorage(storeName);
          resolve(true);
        };
      });
    }
    const list = this.getFromLocalStorage(storeName).filter(i => i.id !== id && i.key !== id);
    localStorage.setItem(`ai_food_${storeName}`, JSON.stringify(list));
    return true;
  }

  // LocalStorage Fallback Methods
  getFromLocalStorage(key) {
    const raw = localStorage.getItem(`ai_food_${key}`);
    return raw ? JSON.parse(raw) : [];
  }

  saveToLocalStorage(key, item) {
    const list = this.getFromLocalStorage(key);
    const idKey = item.id ? 'id' : 'key';
    const idx = list.findIndex(i => i[idKey] === item[idKey]);
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    localStorage.setItem(`ai_food_${key}`, JSON.stringify(list));
    return true;
  }

  async syncLocalStorage(storeName) {
    const data = await this.getStore(storeName);
    localStorage.setItem(`ai_food_${storeName}`, JSON.stringify(data));
  }

  // Seed Initial Demo Dataset
  async seedInitialData() {
    const users = await this.getStore('users');
    if (users.length === 0) {
      const demoUsers = [
        {
          id: 'user_admin',
          name: 'System Admin',
          email: 'admin@foodrescue.ai',
          role: 'admin',
          status: 'approved',
          photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          points: 1250,
          joined: '2026-01-01'
        },
        {
          id: 'user_donor_1',
          name: 'Grand Palace Hotel',
          email: 'donor@grandpalace.com',
          role: 'donor',
          status: 'approved',
          orgType: 'Hotel',
          address: '124 MG Road, City Center',
          lat: 13.0827,
          lng: 80.2707,
          photo: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=150',
          donationsCount: 48,
          points: 850
        },
        {
          id: 'user_ngo_1',
          name: 'Annadanam NGO',
          email: 'contact@annadanam.org',
          role: 'ngo',
          status: 'approved',
          capacity: 300,
          lat: 13.0878,
          lng: 80.2785,
          photo: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150',
          mealsServed: 4200
        },
        {
          id: 'user_volunteer_1',
          name: 'Rahul Sharma',
          email: 'rahul.v@foodrescue.ai',
          role: 'volunteer',
          status: 'approved',
          vehicle: 'Motorbike',
          lat: 13.0840,
          lng: 80.2740,
          photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
          points: 620,
          deliveriesCompleted: 34,
          badge: 'Gold Hero'
        }
      ];
      for (const u of demoUsers) await this.saveItem('users', u);
    }

    const donations = await this.getStore('donations');
    if (donations.length === 0) {
      const demoDonations = [
        {
          id: 'don_101',
          foodName: 'Paneer Butter Masala & Rotis',
          donorId: 'user_donor_1',
          donorName: 'Grand Palace Hotel',
          category: 'Cooked Meals',
          foodType: 'Veg',
          quantity: 45,
          weightKg: 18.5,
          cookingTime: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
          expiryTime: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
          pickupAddress: '124 MG Road, City Center',
          lat: 13.0827,
          lng: 80.2707,
          freshnessScore: 92,
          shelfLifeHours: 5,
          priority: 'High',
          status: 'Available',
          photo: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400',
          qrCode: 'DON_101_GRANDPALACE_92',
          allergens: ['Dairy', 'Gluten'],
          storageTemp: 'Hot (> 60°C)'
        },
        {
          id: 'don_102',
          foodName: 'Assorted Rice Bowls & Gravy',
          donorId: 'user_donor_1',
          donorName: 'Royal Caterers',
          category: 'Buffet Surplus',
          foodType: 'Veg',
          quantity: 80,
          weightKg: 32.0,
          cookingTime: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
          expiryTime: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
          pickupAddress: '45 Anna Salai',
          lat: 13.0604,
          lng: 80.2496,
          freshnessScore: 84,
          shelfLifeHours: 4,
          priority: 'Critical',
          status: 'In Transit',
          photo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
          qrCode: 'DON_102_ROYAL_84'
        }
      ];
      for (const d of demoDonations) await this.saveItem('donations', d);
    }
  }

  seedLocalStorage() {
    this.seedInitialData();
  }
}

const dbManager = new StorageManager();
