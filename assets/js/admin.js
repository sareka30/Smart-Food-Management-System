/* ==========================================================================
   AI-Based Food Waste Management System - Admin Management Panel
   ========================================================================== */

const AdminModule = {
  async init() {
    Auth.requireAuth(['admin']);
    await this.loadUsersTable();
    await this.loadSystemLogs();
  },

  async loadUsersTable() {
    const tableBody = document.getElementById('admin-users-tbody');
    if (!tableBody) return;

    const users = await dbManager.getStore('users');
    tableBody.innerHTML = users.map(u => `
      <tr>
        <td>
          <div class="flex items-center gap-2">
            <img src="${u.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" style="width:36px; height:36px; border-radius:50%; object-fit:cover;" />
            <div>
              <div style="font-weight:600;">${Utils.sanitizeHTML(u.name)}</div>
              <div style="font-size:0.75rem; color:var(--text-muted);">${u.email}</div>
            </div>
          </div>
        </td>
        <td><span class="badge badge-info">${u.role.toUpperCase()}</span></td>
        <td><span class="badge ${u.status === 'approved' ? 'badge-success' : 'badge-warning'}">${u.status}</span></td>
        <td>${u.points || 0} pts</td>
        <td>
          ${u.status === 'pending' ? `
            <button class="btn btn-sm btn-primary" onclick="AdminModule.updateUserStatus('${u.id}', 'approved')"><i class="fas fa-check"></i> Approve</button>
            <button class="btn btn-sm btn-danger" onclick="AdminModule.updateUserStatus('${u.id}', 'rejected')"><i class="fas fa-times"></i> Reject</button>
          ` : `
            <button class="btn btn-sm btn-secondary" onclick="AdminModule.deleteUser('${u.id}')"><i class="fas fa-trash"></i> Delete</button>
          `}
        </td>
      </tr>
    `).join('');
  },

  async updateUserStatus(userId, newStatus) {
    const users = await dbManager.getStore('users');
    const u = users.find(x => x.id === userId);
    if (!u) return;

    u.status = newStatus;
    await dbManager.saveItem('users', u);
    App.showToast(`User status updated to ${newStatus.toUpperCase()}`, 'success');
    this.loadUsersTable();
  },

  async deleteUser(userId) {
    if (!confirm('Are you sure you want to remove this user from the system?')) return;
    await dbManager.deleteItem('users', userId);
    App.showToast('User account removed.', 'info');
    this.loadUsersTable();
  },

  async loadSystemLogs() {
    const logsContainer = document.getElementById('admin-logs-container');
    if (!logsContainer) return;

    const mockLogs = [
      { time: 'Just now', action: 'AI Freshness Engine computed quality score 92% for donation #don_101' },
      { time: '12 mins ago', action: 'User Rahul Sharma claimed delivery task #del_804' },
      { time: '45 mins ago', action: 'New NGO Annadanam registered and auto-verified' },
      { time: '2 hours ago', action: 'Database backup synchronized to IndexedDB' }
    ];

    logsContainer.innerHTML = mockLogs.map(l => `
      <div style="font-size:0.85rem; padding:0.6rem 0; border-bottom:1px solid var(--border-color);" class="flex-between">
        <span><i class="fas fa-terminal" style="color:var(--accent-emerald); margin-right:0.5rem;"></i> ${l.action}</span>
        <span style="color:var(--text-muted);">${l.time}</span>
      </div>
    `).join('');
  }
};
