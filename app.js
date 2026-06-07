/**
 * Paytm InsureTech - VFQ Control Console
 * Production-Grade Core Application Script
 * Stateful, Responsive Router, and RBAC Permission Matrix Enforcer
 */

// 1. GLOBAL PLATFORM STATE OBJECT
const VFQ_STATE = {
  activeRole: 'Super Admin',
  activeView: 'dashboard',
  selectedInsurerId: null,
  selectedProductId: null,
  selectedUserId: null,
  selectedFraudId: null,
  selectedUserIds: [], // For bulk actions
  
  // Qatari Carriers Directory
  insurers: [
    {
      id: 'ins-qgic',
      name: 'Qatar General Insurance & Reinsurance (QGIR)',
      licence: 'QCB-LIC-2003-8823',
      integration: 'API',
      status: 'Active',
      apiStatus: 'Live',
      lastPing: '4s ago',
      products: ['prod-motor-comp', 'prod-property'],
      p50: '124', p95: '290',
      successRate: 99.8,
      slaBreaches: 0,
      commMotor: 12.0,
      commHealth: 14.5,
      settleFreq: 'Weekly',
      url: 'https://api.qgic.com.qa/v2/underwriting',
      auth: 'OAuth 2.0',
      timeout: 1500,
      retries: 3,
      fallback: 'Cache'
    },
    {
      id: 'ins-qic',
      name: 'Qatar Insurance Company (QIC)',
      licence: 'QCB-LIC-1964-0012',
      integration: 'API',
      status: 'Active',
      apiStatus: 'Live',
      lastPing: '2s ago',
      products: ['prod-motor-comp', 'prod-motor-tpl', 'prod-travel'],
      p50: '98', p95: '180',
      successRate: 99.9,
      slaBreaches: 0,
      commMotor: 11.5,
      commHealth: 15.0,
      settleFreq: 'Daily',
      url: 'https://gateway.qic.online/v1/insurtech',
      auth: 'mTLS',
      timeout: 1200,
      retries: 3,
      fallback: 'Reject'
    },
    {
      id: 'ins-alkhaleej',
      name: 'Al Khaleej Takaful Insurance',
      licence: 'QCB-LIC-1979-3011',
      integration: 'API',
      status: 'Active',
      apiStatus: 'Degraded',
      lastPing: '12s ago',
      products: ['prod-motor-comp', 'prod-motor-tpl'],
      p50: '450', p95: '1200',
      successRate: 94.2,
      slaBreaches: 4,
      commMotor: 13.0,
      commHealth: 14.0,
      settleFreq: 'Weekly',
      url: 'https://api.khaleejtakaful.qa/soap/service',
      auth: 'API Key',
      timeout: 2000,
      retries: 5,
      fallback: 'Manual'
    },
    {
      id: 'ins-seib',
      name: 'Seib Insurance & Reinsurance',
      licence: 'QCB-LIC-2009-4029',
      integration: 'API',
      status: 'Active',
      apiStatus: 'Live',
      lastPing: '8s ago',
      products: ['prod-motor-comp', 'prod-travel'],
      p50: '142', p95: '310',
      successRate: 99.4,
      slaBreaches: 0,
      commMotor: 12.5,
      commHealth: 16.0,
      settleFreq: 'Monthly',
      url: 'https://seib-portal.com/api/v1',
      auth: 'OAuth 2.0',
      timeout: 1500,
      retries: 3,
      fallback: 'Reject'
    },
    {
      id: 'ins-doha',
      name: 'Doha Insurance Group',
      licence: 'QCB-LIC-1999-5511',
      integration: 'SFTP',
      status: 'Active',
      apiStatus: 'Live',
      lastPing: 'Batch uploaded',
      products: ['prod-property'],
      p50: 'N/A', p95: 'N/A',
      successRate: 100,
      slaBreaches: 0,
      commMotor: 10.0,
      commHealth: 13.5,
      settleFreq: 'Monthly',
      url: 'sftp://sftp.dohainsurance.qa/outbox',
      auth: 'API Key',
      timeout: 5000,
      retries: 0,
      fallback: 'Manual'
    },
    {
      id: 'ins-beema',
      name: 'Daman Islamic Insurance (Beema)',
      licence: 'QCB-LIC-2009-7712',
      integration: 'API',
      status: 'Active',
      apiStatus: 'Live',
      lastPing: '10s ago',
      products: ['prod-motor-tpl', 'prod-travel'],
      p50: '180', p95: '350',
      successRate: 98.9,
      slaBreaches: 0,
      commMotor: 14.0,
      commHealth: 15.5,
      settleFreq: 'Weekly',
      url: 'https://beema-underwrite.qa/api',
      auth: 'API Key',
      timeout: 1500,
      retries: 3,
      fallback: 'Cache'
    },
    {
      id: 'ins-general',
      name: 'General Takaful Company',
      licence: 'QCB-LIC-2008-0912',
      integration: 'Manual',
      status: 'Active',
      apiStatus: 'Live',
      lastPing: 'Manual verification',
      products: ['prod-travel'],
      p50: 'N/A', p95: 'N/A',
      successRate: 100,
      slaBreaches: 0,
      commMotor: 15.0,
      commHealth: 17.0,
      settleFreq: 'Monthly',
      url: 'N/A',
      auth: 'API Key',
      timeout: 0,
      retries: 0,
      fallback: 'Reject'
    },
    {
      id: 'ins-qlm',
      name: 'QLM Life & Medical Insurance',
      licence: 'QCB-LIC-2018-9912',
      integration: 'API',
      status: 'Suspended',
      apiStatus: 'Down',
      lastPing: 'Connection refused',
      products: ['prod-travel'],
      p50: 'Timeout', p95: 'Timeout',
      successRate: 0.0,
      slaBreaches: 12,
      commMotor: 10.0,
      commHealth: 12.0,
      settleFreq: 'Weekly',
      url: 'https://api.qlm-online.com/v1',
      auth: 'mTLS',
      timeout: 1000,
      retries: 3,
      fallback: 'Reject'
    }
  ],

  // Products Catalogue
  products: [
    {
      id: 'prod-motor-comp',
      name: 'Motor Comprehensive Plus',
      type: 'Motor',
      carriers: ['ins-qic', 'ins-qgic', 'ins-seib', 'ins-alkhaleej'],
      minPremium: 1500,
      exclusions: 'Drivers age < 21, Vehicles > 12 years age',
      status: 'Live',
      idvMin: 45000,
      idvMax: 800000,
      aiScoring: true,
      lastModified: '2026-06-05'
    },
    {
      id: 'prod-motor-tpl',
      name: 'Third-Party Motor Liability',
      type: 'Motor',
      carriers: ['ins-qic', 'ins-beema', 'ins-alkhaleej'],
      minPremium: 600,
      exclusions: 'Vehicles > 20 years age',
      status: 'Live',
      idvMin: 0,
      idvMax: 100000,
      aiScoring: false,
      lastModified: '2026-06-01'
    },
    {
      id: 'prod-travel',
      name: 'Schengen & Global Travel Essential',
      type: 'Travel',
      carriers: ['ins-qic', 'ins-beema', 'ins-qlm', 'ins-general', 'ins-seib'],
      minPremium: 120,
      exclusions: 'Age > 80, Duration > 90 days',
      status: 'Live',
      idvMin: 100000,
      idvMax: 500000,
      aiScoring: false,
      lastModified: '2026-05-28'
    },
    {
      id: 'prod-property',
      name: 'Corporate Fixed Asset Property Protect',
      type: 'Property',
      carriers: ['ins-qgic', 'ins-doha'],
      minPremium: 5000,
      exclusions: 'Industrial factories, chemical storage facilities',
      status: 'Draft',
      idvMin: 500000,
      idvMax: 25000000,
      aiScoring: true,
      lastModified: '2026-06-06'
    }
  ],

  // Add-ons / Riders
  addons: [
    { id: 'add-zero-dep', name: 'Zero Depreciation Rider', type: 'Multiplier', target: 'Motor', val: 1.15, status: 'Active' },
    { id: 'add-roadside', name: 'Platinum Roadside Assistance & Towing', type: 'Flat', target: 'Motor', val: 180, status: 'Active' },
    { id: 'add-agency', name: 'Agency Repair Authorization', type: 'Multiplier', target: 'Motor', val: 1.10, status: 'Active' },
    { id: 'add-baggage', name: 'Lost Baggage Premium Upgrade', type: 'Flat', target: 'Travel', val: 50, status: 'Active' },
    { id: 'add-medical-exp', name: 'Extended Critical Health Cover', type: 'Flat', target: 'Travel', val: 150, status: 'Inactive' }
  ],

  // Users Directory
  users: [
    { id: 'usr-001', name: 'Sarah Jenkins', email: 'sjenkins@vodafone.qa', role: 'Product Admin', status: 'Active', dept: 'Digital Insurance', phone: '+974 5543 2819', twoFactor: true },
    { id: 'usr-002', name: 'Tariq Sajid', email: 'tsajid@vodafone.qa', role: 'Finance Admin', status: 'Active', dept: 'Settlement Ops', phone: '+974 6632 9912', twoFactor: true },
    { id: 'usr-003', name: 'Fatima Al-Thani', email: 'falthani@vodafone.qa', role: 'Compliance Admin', status: 'Active', dept: 'Risk & Legal', phone: '+974 3328 1198', twoFactor: true },
    { id: 'usr-004', name: 'Yusuf Mahmoud', email: 'ymahmoud@vodafone.qa', role: 'Claims Admin', status: 'Active', dept: 'Operations', phone: '+974 5590 3211', twoFactor: false },
    { id: 'usr-005', name: 'Bilal Qadri', email: 'bqadri@vodafone.qa', role: 'Ops Agent', status: 'Active', dept: 'Support Desk', phone: '+974 7721 0092', twoFactor: false },
    { id: 'usr-006', name: 'Platform Admin', email: 'admin.insurtech@vodafone.qa', role: 'Super Admin', status: 'Active', dept: 'IT Systems', phone: '+974 4401 2299', twoFactor: true }
  ],

  // Audit Logs (Immutable Log Engine)
  auditLogs: [
    { timestamp: '2026-06-07T18:42:10Z', user: 'Platform Admin', role: 'Super Admin', action: 'Create', module: 'Security', entity: 'usr-006', ip: '10.23.188.9', details: 'Initialized administrative security configurations. Session token generated successfully.' },
    { timestamp: '2026-06-07T18:50:33Z', user: 'Sarah Jenkins', role: 'Product Admin', action: 'Update', module: 'Products', entity: 'prod-motor-comp', ip: '10.23.189.2', details: 'Configured age underwriting exclusion threshold limits for Motor Comprehensive.' },
    { timestamp: '2026-06-07T19:02:15Z', user: 'Tariq Sajid', role: 'Finance Admin', action: 'Sync', module: 'Reconciliation', entity: 'ins-qic', ip: '10.23.190.12', details: 'Initiated manual bank ledger statement synchronization with Qatar National Bank.' },
    { timestamp: '2026-06-07T19:15:22Z', user: 'Fatima Al-Thani', role: 'Compliance Admin', action: 'Override', module: 'Insurers', entity: 'ins-qlm', ip: '10.23.185.7', details: 'Unmasked secure API connection details for insurer auditing. Security challenge bypassed.' },
    { timestamp: '2026-06-07T19:22:04Z', user: 'Yusuf Mahmoud', role: 'Claims Admin', action: 'Suspend', module: 'Fraud Queue', entity: 'case-9821', ip: '10.23.192.4', details: 'Suspended suspicious quote policy processing pending geographic blacklist match verification.' }
  ],

  // Reconciliation Invoices Ledger
  reconList: [
    { policyId: 'POL-QIC-90234', insurer: 'ins-qic', product: 'Motor Comprehensive Plus', premiumExpected: 2400, premiumCollected: 2400, collectedDate: '2026-06-07', commissionDue: 276, status: 'Settled' },
    { policyId: 'POL-QGIC-8812', insurer: 'ins-qgic', product: 'Motor Comprehensive Plus', premiumExpected: 1850, premiumCollected: 1850, collectedDate: '2026-06-07', commissionDue: 222, status: 'Settled' },
    { policyId: 'POL-SEIB-4491', insurer: 'ins-seib', product: 'Schengen Travel Essential', premiumExpected: 150, premiumCollected: 150, collectedDate: '2026-06-07', commissionDue: 18.75, status: 'Settled' },
    { policyId: 'POL-BEMA-1102', insurer: 'ins-beema', product: 'Third-Party Motor Liability', premiumExpected: 600, premiumCollected: 600, collectedDate: '2026-06-06', commissionDue: 84, status: 'Settled' },
    { policyId: 'POL-QIC-90255', insurer: 'ins-qic', product: 'Schengen Travel Essential', premiumExpected: 120, premiumCollected: 0, collectedDate: 'Awaiting cash', commissionDue: 13.80, status: 'Pending' },
    { policyId: 'POL-KHL-55910', insurer: 'ins-alkhaleej', product: 'Motor Comprehensive Plus', premiumExpected: 3200, premiumCollected: 2900, collectedDate: '2026-06-06', commissionDue: 377, status: 'Discrepancy' },
    { policyId: 'POL-QLM-00822', insurer: 'ins-qlm', product: 'Schengen Travel Essential', premiumExpected: 220, premiumCollected: 220, collectedDate: '2026-06-05', commissionDue: 26.40, status: 'Pending' }
  ],

  // Settlement cycles ledger
  settlements: [
    { insurerId: 'ins-qic', period: 'May 2026 (05/01 - 05/31)', gross: 145000, comm: 16965, net: 128035, state: 'Pending' },
    { insurerId: 'ins-qgic', period: 'May 2026 (05/01 - 05/31)', gross: 92000, comm: 11040, net: 80960, state: 'Settled' },
    { insurerId: 'ins-alkhaleej', period: 'May 2026 (05/01 - 05/31)', gross: 48000, comm: 6240, net: 41760, state: 'Pending' }
  ],

  // Risk Review Queue cases
  fraudQueue: [
    { id: 'CASE-902', policyId: 'POL-QUOTE-9021', name: 'Yousef Al-Khelaifi', phone: '+974 5532 1190', score: 92, reason: 'Credit Card BIN Geolocation mismatch', date: '2026-06-07 14:15', status: 'Pending Review', analyst: 'Unassigned', cardCountry: 'Bahrain', ipLoc: 'Doha, Qatar', details: 'Proposer submitted Quote application from a Qatar IP address, but payment checkout was attempted using a credit card issued by a retail bank in Manama, Bahrain. Risk score triggered high priority flag.' },
    { id: 'CASE-884', policyId: 'POL-QUOTE-7761', name: 'David Croft', phone: '+974 6612 0089', score: 68, reason: 'High-frequency transaction velocity', date: '2026-06-07 11:30', status: 'Under Review', analyst: 'Yusuf Mahmoud', cardCountry: 'United Kingdom', ipLoc: 'Al Wakrah, Qatar', details: ' Proposer attempted 4 quote checkouts for different vehicles within a 9-minute window. Velocity controls flagged session for potential robotic credit card scraping operations.' },
    { id: 'CASE-711', policyId: 'POL-QUOTE-4410', name: 'Hamad Al-Thani', phone: '+974 3302 9912', score: 32, reason: 'AML registry name similarity matching', date: '2026-06-06 09:20', status: 'Cleared', analyst: 'Yusuf Mahmoud', cardCountry: 'Qatar', ipLoc: 'Doha, Qatar', details: 'Triggered a low-priority flag due to proximity matching on AML PEP (Politically Exposed Person) watchlist indices. Verified as clean profile based on corporate verification records.' }
  ],

  // Fraud trigger rules
  fraudRules: [
    { id: 'rule-vel', name: 'Quote Transaction Velocity Check', desc: 'Flag session if user requests > 3 checkout attempts within a 10-minute window.', limit: '3 quotes / 10m', enabled: true },
    { id: 'rule-geo', name: 'Credit Card Issuing Country Mismatch', desc: 'Flag policy quote if card bank country differs from session IP location.', limit: 'Exact Match', enabled: true },
    { id: 'rule-aml', name: 'PEP & AML Watchlist Registry Scanning', desc: 'Cross-reference customer legal names against Qatari National AML database indices.', limit: 'Jaro-Winkler Score > 0.85', enabled: true },
    { id: 'rule-proxy', name: 'Proxy & Residential VPN Blocker', desc: 'Block quote pipeline if customer geolocates from a known commercial hosting subnet.', limit: 'Subnet blacklists', enabled: false }
  ],

  // RBAC Permission Grid State
  rolePermissions: {
    'Super Admin': {
      'dashboard': 'write',
      'products-catalogue': 'write',
      'add-on-config': 'write',
      'package-builder': 'write',
      'insurer-list': 'write',
      'insurer-onboarding': 'write',
      'user-list': 'write',
      'role-config': 'write',
      'audit-logs': 'write',
      'recon-dashboard': 'write',
      'settlements': 'write',
      'fraud-queue': 'write',
      'fraud-rules': 'write'
    },
    'Product Admin': {
      'dashboard': 'read',
      'products-catalogue': 'write',
      'add-on-config': 'write',
      'package-builder': 'write',
      'insurer-list': 'read',
      'insurer-onboarding': 'no-access',
      'user-list': 'no-access',
      'role-config': 'no-access',
      'audit-logs': 'read',
      'recon-dashboard': 'no-access',
      'settlements': 'no-access',
      'fraud-queue': 'read',
      'fraud-rules': 'read'
    },
    'Finance Admin': {
      'dashboard': 'read',
      'products-catalogue': 'no-access',
      'add-on-config': 'no-access',
      'package-builder': 'no-access',
      'insurer-list': 'read',
      'insurer-onboarding': 'no-access',
      'user-list': 'no-access',
      'role-config': 'no-access',
      'audit-logs': 'read',
      'recon-dashboard': 'write',
      'settlements': 'write',
      'fraud-queue': 'no-access',
      'fraud-rules': 'no-access'
    },
    'Compliance Admin': {
      'dashboard': 'read',
      'products-catalogue': 'read',
      'add-on-config': 'no-access',
      'package-builder': 'no-access',
      'insurer-list': 'read',
      'insurer-onboarding': 'no-access',
      'user-list': 'read',
      'role-config': 'read',
      'audit-logs': 'write',
      'recon-dashboard': 'read',
      'settlements': 'read',
      'fraud-queue': 'read',
      'fraud-rules': 'write'
    },
    'Claims Admin': {
      'dashboard': 'read',
      'products-catalogue': 'no-access',
      'add-on-config': 'no-access',
      'package-builder': 'no-access',
      'insurer-list': 'no-access',
      'insurer-onboarding': 'no-access',
      'user-list': 'no-access',
      'role-config': 'no-access',
      'audit-logs': 'read',
      'recon-dashboard': 'no-access',
      'settlements': 'no-access',
      'fraud-queue': 'write',
      'fraud-rules': 'read'
    },
    'Ops Agent': {
      'dashboard': 'read',
      'products-catalogue': 'read',
      'add-on-config': 'read',
      'package-builder': 'read',
      'insurer-list': 'read',
      'insurer-onboarding': 'no-access',
      'user-list': 'no-access',
      'role-config': 'no-access',
      'audit-logs': 'read',
      'recon-dashboard': 'read',
      'settlements': 'read',
      'fraud-queue': 'read',
      'fraud-rules': 'no-access'
    }
  }
};

// 2. SYSTEM TELEMETRY CHARTS
let dashboardChartInstance = null;

// 3. STARTUP INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
  initUIBindings();
  appNavigateTo('dashboard');
  createToast('Console Ready', 'Loaded VFQ Admin platform configuration schemas.', 'success');
});

// Bind UI actions to elements
function initUIBindings() {
  // Sidebar expand/collapse handler
  const sidebarToggle = document.getElementById('sidebar-toggle');
  sidebarToggle.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-collapsed');
    const icon = sidebarToggle.querySelector('i');
    if (document.body.classList.contains('sidebar-collapsed')) {
      icon.setAttribute('data-lucide', 'chevron-right');
    } else {
      icon.setAttribute('data-lucide', 'chevron-left');
    }
    refreshIcons();
  });

  // Sidebar navigation routers
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
    if (item.classList.contains('folder-trigger')) {
      item.addEventListener('click', (e) => {
        if (item.classList.contains('nav-restricted')) {
          createToast('Access Restricted', 'All modules under this category are restricted for this persona.', 'warning');
          return;
        }
        e.preventDefault();
        const submenuId = item.getAttribute('data-submenu');
        const submenu = document.getElementById(submenuId);
        item.classList.toggle('expanded');
        submenu.classList.toggle('open');
      });
    } else {
      item.addEventListener('click', () => {
        if (item.classList.contains('nav-restricted')) {
          createToast('Access Restricted', 'Your active persona does not have clearance to view this module.', 'warning');
          return;
        }
        const view = item.getAttribute('data-view');
        appNavigateTo(view);
      });
    }
  });

  // Submenu items routing
  document.querySelectorAll('.sub-menu a').forEach(subItem => {
    subItem.addEventListener('click', () => {
      if (subItem.classList.contains('nav-restricted')) {
        createToast('Access Restricted', 'Your active persona does not have clearance to view this module.', 'warning');
        return;
      }
      const view = subItem.getAttribute('data-view');
      appNavigateTo(view);
    });
  });

  // Header role selection listener
  document.getElementById('role-select').addEventListener('change', (e) => {
    appSwitchRole(e.target.value);
  });
}

// 4. CENTRAL ROUTER ENGINE
function appNavigateTo(viewId) {
  // Verify access privileges
  const permission = VFQ_STATE.rolePermissions[VFQ_STATE.activeRole][viewId] || 'no-access';
  
  // Clean active states in sidebar
  document.querySelectorAll('.sidebar-nav a').forEach(el => el.classList.remove('active'));
  
  // Identify sidebar trigger folder mapping
  let matchedNav = document.querySelector(`.sidebar-nav [data-view="${viewId}"]`);
  let parentMenu = null;
  
  if (matchedNav) {
    matchedNav.classList.add('active');
    parentMenu = matchedNav.closest('.sub-menu');
    if (parentMenu) {
      parentMenu.classList.add('open');
      const trigger = document.querySelector(`[data-submenu="${parentMenu.id}"]`);
      if (trigger) trigger.classList.add('expanded');
    }
  }

  // Handle access denied state
  if (permission === 'no-access') {
    hideAllViewWrappers();
    document.getElementById('view-access-denied').classList.add('active');
    updateBreadcrumbs(['Access Denied']);
    VFQ_STATE.activeView = viewId;
    refreshSidebarPermissions();
    refreshIcons();
    return;
  }

  // Normal view routing
  hideAllViewWrappers();
  const targetView = document.getElementById(`view-${viewId}`);
  if (targetView) {
    targetView.classList.add('active');
  }

  // Update Breadcrumbs
  let crumbs = [];
  if (parentMenu) {
    const parentTrigger = document.querySelector(`[data-submenu="${parentMenu.id}"]`);
    if (parentTrigger) {
      crumbs.push(parentTrigger.querySelector('.nav-item-text').textContent.trim());
    }
  }
  
  if (matchedNav) {
    crumbs.push(matchedNav.textContent.trim());
  } else {
    // Top-level nav item
    const topNav = document.querySelector(`.sidebar-nav [data-view="${viewId}"]`);
    if (topNav) {
      crumbs.push(topNav.querySelector('.nav-item-text').textContent.trim());
    } else {
      crumbs.push(viewId.replace('-', ' '));
    }
  }
  
  updateBreadcrumbs(crumbs);

  // Set active state variables
  VFQ_STATE.activeView = viewId;

  // Render submodules
  hydrateViewModule(viewId);
  refreshSidebarPermissions();
  refreshIcons();
}

function hideAllViewWrappers() {
  document.querySelectorAll('.view-wrapper').forEach(w => w.classList.remove('active'));
}

function updateBreadcrumbs(crumbs) {
  const container = document.getElementById('top-breadcrumbs');
  container.innerHTML = `
    <span class="breadcrumb-item" onclick="appNavigateTo('dashboard')">Home</span>
  `;
  
  crumbs.forEach(crumb => {
    const sep = document.createElement('span');
    sep.className = 'breadcrumb-separator';
    sep.textContent = '>';
    container.appendChild(sep);
    
    const item = document.createElement('span');
    item.className = 'breadcrumb-item active';
    item.textContent = crumb;
    container.appendChild(item);
  });
}

function appSwitchRole(newRole) {
  VFQ_STATE.activeRole = newRole;
  
  // Sync select dropdown in header
  document.getElementById('role-select').value = newRole;
  
  // Set avatar initials & name representation
  const avatar = document.getElementById('user-avatar-initials');
  const nameEl = document.getElementById('user-display-name');
  const roleEl = document.getElementById('user-display-role');
  
  roleEl.textContent = newRole;
  
  if (newRole === 'Super Admin') {
    avatar.textContent = 'SA';
    nameEl.textContent = 'Platform Admin';
  } else if (newRole === 'Product Admin') {
    avatar.textContent = 'SJ';
    nameEl.textContent = 'Sarah Jenkins';
  } else if (newRole === 'Finance Admin') {
    avatar.textContent = 'TS';
    nameEl.textContent = 'Tariq Sajid';
  } else if (newRole === 'Compliance Admin') {
    avatar.textContent = 'FA';
    nameEl.textContent = 'Fatima Al-Thani';
  } else if (newRole === 'Claims Admin') {
    avatar.textContent = 'YM';
    nameEl.textContent = 'Yusuf Mahmoud';
  } else {
    avatar.textContent = 'BQ';
    nameEl.textContent = 'Bilal Qadri';
  }

  createToast('Persona Switched', `Active authorizations updated for ${newRole}.`, 'info');
  logAuditEvent(nameEl.textContent, 'Override', 'Security', 'User Role Session', `Persona swapped to ${newRole}`);
  
  // Redirection Check: If new persona lacks permissions for current view, fallback to dashboard
  const currentViewPermission = VFQ_STATE.rolePermissions[newRole][VFQ_STATE.activeView] || 'no-access';
  if (currentViewPermission === 'no-access') {
    appNavigateTo('dashboard');
    createToast('Access Restricted', `Redirected to Dashboard from restricted view: ${VFQ_STATE.activeView}`, 'warning');
  } else {
    appNavigateTo(VFQ_STATE.activeView);
  }
}

// Enforce sidebar visual states based on RBAC matrix
function refreshSidebarPermissions() {
  const role = VFQ_STATE.activeRole;
  
  // Update main nav items
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
    const view = item.getAttribute('data-view');
    const submenuId = item.getAttribute('data-submenu');
    
    if (view) {
      const perm = VFQ_STATE.rolePermissions[role][view] || 'no-access';
      if (perm === 'no-access') {
        item.classList.add('nav-restricted');
        if (!item.querySelector('.lock-badge')) {
          const badge = document.createElement('span');
          badge.className = 'lock-badge';
          badge.innerHTML = '<i data-lucide="lock" style="width:10px; height:10px; opacity:0.6; margin-left: auto;"></i>';
          item.appendChild(badge);
        }
      } else {
        item.classList.remove('nav-restricted');
        const badge = item.querySelector('.lock-badge');
        if (badge) badge.remove();
      }
    } else if (submenuId) {
      const submenu = document.getElementById(submenuId);
      if (submenu) {
        const subitems = submenu.querySelectorAll('.sub-nav-item');
        let allRestricted = true;
        subitems.forEach(sub => {
          const subView = sub.getAttribute('data-view');
          const subPerm = VFQ_STATE.rolePermissions[role][subView] || 'no-access';
          if (subPerm !== 'no-access') {
            allRestricted = false;
          }
        });
        
        if (allRestricted) {
          item.classList.add('nav-restricted');
        } else {
          item.classList.remove('nav-restricted');
        }
      }
    }
  });

  // Update sub nav items
  document.querySelectorAll('.sub-menu .sub-nav-item').forEach(sub => {
    const view = sub.getAttribute('data-view');
    const perm = VFQ_STATE.rolePermissions[role][view] || 'no-access';
    if (perm === 'no-access') {
      sub.classList.add('nav-restricted');
      if (!sub.querySelector('.lock-badge')) {
        const badge = document.createElement('span');
        badge.className = 'lock-badge';
        badge.style.marginLeft = 'auto';
        badge.innerHTML = '<i data-lucide="lock" style="width:10px; height:10px; opacity:0.6;"></i>';
        sub.appendChild(badge);
      }
    } else {
      sub.classList.remove('nav-restricted');
      const badge = sub.querySelector('.lock-badge');
      if (badge) badge.remove();
    }
  });
}

// 5. HYDRATE DOM DATA VIEWS
function hydrateViewModule(viewId) {
  switch (viewId) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'products-catalogue':
      renderProductCatalogue();
      break;
    case 'add-on-config':
      renderAddonConfig();
      break;
    case 'package-builder':
      renderPackageBuilder();
      break;
    case 'insurer-list':
      renderInsurerLedger();
      break;
    case 'user-list':
      renderUserList();
      break;
    case 'role-config':
      renderRoleMatrix();
      break;
    case 'audit-logs':
      renderAuditLogs();
      break;
    case 'recon-dashboard':
      renderReconciliationTable();
      break;
    case 'settlements':
      renderSettlementsLedger();
      break;
    case 'fraud-queue':
      renderFraudQueue();
      break;
    case 'fraud-rules':
      renderFraudRules();
      break;
  }
}

// Helper to check if role has write permission on the current view
function hasWritePrivilege(viewId = VFQ_STATE.activeView) {
  return VFQ_STATE.rolePermissions[VFQ_STATE.activeRole][viewId] === 'write';
}

// ==========================================
// 6. MODULE: CONSOLE DASHBOARD
// ==========================================
function renderDashboard() {
  // Compute analytics
  const activeCount = VFQ_STATE.insurers.filter(i => i.status === 'Active' && i.apiStatus !== 'Down').length;
  const breachesCount = VFQ_STATE.insurers.reduce((acc, i) => acc + i.slaBreaches, 0);
  const pendingFraud = VFQ_STATE.fraudQueue.filter(f => f.status === 'Pending Review' || f.status === 'Under Review').length;
  const discrepancyCount = VFQ_STATE.reconList.filter(r => r.status === 'Discrepancy').length;

  // Dynamic KPI Grid
  const kpiContainer = document.getElementById('dashboard-kpi-row');
  kpiContainer.innerHTML = `
    <div class="metric-card">
      <div class="metric-card-lbl">Net Premiums Today</div>
      <div class="metric-card-val">QAR 18,370</div>
      <span class="metric-card-trend up"><i data-lucide="arrow-up-right"></i> +14.2% today</span>
    </div>
    <div class="metric-card">
      <div class="metric-card-lbl">Active Insurer Nodes</div>
      <div class="metric-card-val">${activeCount}/${VFQ_STATE.insurers.length}</div>
      <span class="metric-card-trend ${activeCount === VFQ_STATE.insurers.length ? 'up' : 'down'}">
        <i data-lucide="${activeCount === VFQ_STATE.insurers.length ? 'check-circle' : 'alert-circle'}"></i> 
        ${VFQ_STATE.insurers.filter(i => i.status === 'Suspended').length} Suspended
      </span>
    </div>
    <div class="metric-card">
      <div class="metric-card-lbl">SLA Breach Signals</div>
      <div class="metric-card-val" style="color:${breachesCount > 0 ? 'var(--danger)' : 'inherit'}">${breachesCount}</div>
      <span class="metric-card-trend down"><i data-lucide="activity"></i> Latency alarm trigger limit</span>
    </div>
    <div class="metric-card">
      <div class="metric-card-lbl">Manual Risk Interventions</div>
      <div class="metric-card-val">${pendingFraud} Cases</div>
      <span class="badge badge-pulse ${pendingFraud > 0 ? 'badge-danger' : 'badge-slate'}" style="font-size:0.6rem; margin-top:2px;">Needs Attention</span>
    </div>
    <div class="metric-card">
      <div class="metric-card-lbl">Reconcile Anomalies</div>
      <div class="metric-card-val" style="color:${discrepancyCount > 0 ? 'var(--danger)' : 'inherit'}">${discrepancyCount} Flags</div>
      <span class="metric-card-trend down"><i data-lucide="alert-triangle"></i> Cash collection discrepancies</span>
    </div>
  `;

  // Dynamic Insurer status grid
  const healthContainer = document.getElementById('dashboard-health-grid');
  healthContainer.innerHTML = '';
  VFQ_STATE.insurers.forEach(ins => {
    const card = document.createElement('div');
    card.className = 'health-status-card';
    card.onclick = () => {
      VFQ_STATE.selectedInsurerId = ins.id;
      appNavigateTo('insurer-list');
    };
    
    let stateDot = 'live';
    if (ins.apiStatus === 'Degraded') stateDot = 'degraded';
    if (ins.apiStatus === 'Down') stateDot = 'down';

    card.innerHTML = `
      <div class="health-status-name">${ins.name}</div>
      <div class="health-status-meta">
        <span class="badge badge-slate" style="font-size:0.55rem; padding:1px 4px;">${ins.integration}</span>
        <div style="display:flex; align-items:center; gap:4px;">
          <span class="health-latency">${ins.p50} ms</span>
          <div class="health-dot ${stateDot}"></div>
        </div>
      </div>
    `;
    healthContainer.appendChild(card);
  });

  // Hydrate activity log console
  const terminal = document.getElementById('dashboard-terminal-logs');
  terminal.innerHTML = '';
  VFQ_STATE.auditLogs.slice(-15).reverse().forEach(log => {
    const line = document.createElement('div');
    line.className = 'terminal-line';
    if (log.action === 'Suspend' || log.action === 'Delete') line.className += ' err';
    if (log.action === 'Override' || log.action === 'Update') line.className += ' warn';
    
    line.textContent = `[${log.timestamp.substring(11, 19)}] [${log.action}] [${log.module}] ${log.details} (actor: ${log.user})`;
    terminal.appendChild(line);
  });

  // Render Telemetry Chart
  renderDashboardTelemetryChart();
}

function renderDashboardTelemetryChart() {
  const ctx = document.getElementById('dashboard-chart');
  if (!ctx) return;

  if (dashboardChartInstance) {
    dashboardChartInstance.destroy();
  }

  dashboardChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Jun 01', 'Jun 02', 'Jun 03', 'Jun 04', 'Jun 05', 'Jun 06', 'Jun 07'],
      datasets: [
        {
          label: 'Total Policies Issued',
          data: [45, 52, 60, 48, 70, 85, 92],
          borderColor: '#00C2A8',
          backgroundColor: 'rgba(0, 194, 168, 0.05)',
          borderWidth: 2,
          tension: 0.3,
          fill: true
        },
        {
          label: 'Success API Queries (%)',
          data: [98.5, 99.1, 99.4, 98.0, 99.8, 97.4, 99.9],
          borderColor: '#3B82F6',
          borderWidth: 1.5,
          borderDash: [5, 5],
          tension: 0.1,
          yAxisID: 'yPercent'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: '#E2E8F0' },
          ticks: { font: { size: 9 } }
        },
        yPercent: {
          position: 'right',
          min: 90,
          max: 100,
          grid: { drawOnChartArea: false },
          ticks: { font: { size: 9 }, callback: (v) => v + '%' }
        },
        x: {
          grid: { color: '#E2E8F0' },
          ticks: { font: { size: 9 } }
        }
      },
      plugins: {
        legend: {
          labels: { font: { size: 10 } }
        }
      }
    }
  });
}

function triggerTelemetryPing() {
  createToast('API Heartbeat', 'Broadcasting SLA telemetry checks to carriers...', 'info');
  
  VFQ_STATE.insurers.forEach(ins => {
    if (ins.status === 'Active') {
      ins.p50 = (Math.floor(Math.random() * 80) + 80).toString();
      ins.successRate = parseFloat((98.5 + Math.random() * 1.5).toFixed(2));
      ins.lastPing = 'Just now';
    }
  });
  
  logAuditEvent(getCurrentUser(), 'Sync', 'Insurers', 'Carrier API Network', 'Fired automated heartbeat check to all active gateways');
  renderDashboard();
  createToast('Pings Complete', 'Carrier telemetry refreshed.', 'success');
}

function exportDashboardTelemetry() {
  createToast('Export Triggered', 'Reconciliation statistics generated successfully.', 'success');
}

// ==========================================
// 7. MODULE: PRODUCTS CATALOGUE
// ==========================================
function renderProductCatalogue() {
  const tableBody = document.getElementById('products-table-body');
  if (!tableBody) return;

  const searchVal = document.getElementById('search-product').value.toLowerCase();
  
  tableBody.innerHTML = '';
  
  const filtered = VFQ_STATE.products.filter(p => {
    return p.name.toLowerCase().includes(searchVal) || p.type.toLowerCase().includes(searchVal);
  });

  filtered.forEach(p => {
    const row = document.createElement('tr');
    if (VFQ_STATE.selectedProductId === p.id) {
      row.className = 'selected';
    }
    
    row.onclick = () => {
      VFQ_STATE.selectedProductId = p.id;
      renderProductCatalogue(); // refresh selected state
      openProductDetailPane(p.id);
    };

    let statusBadge = p.status === 'Live' ? 'badge-success' : 'badge-warning';

    row.innerHTML = `
      <td><strong>${p.name}</strong></td>
      <td>${p.type}</td>
      <td><span style="font-size:0.75rem;">Age ${p.exclusions.match(/\d+/g)?.join('-') || 'N/A'}</span></td>
      <td><span style="font-family:monospace;">${p.carriers.length} carriers active</span></td>
      <td>QAR ${p.minPremium.toLocaleString()} Base</td>
      <td><span class="badge ${statusBadge}">${p.status}</span></td>
      <td style="text-align:right;">
        <button class="btn btn-secondary btn-icon" onclick="event.stopPropagation(); openProductDrawer('${p.id}')">
          <i data-lucide="edit"></i>
        </button>
      </td>
    `;
    tableBody.appendChild(row);
  });

  // Handle privilege checks on creation button
  document.getElementById('btn-create-product').disabled = !hasWritePrivilege('products-catalogue');

  // Load selected details if open
  if (VFQ_STATE.selectedProductId) {
    openProductDetailPane(VFQ_STATE.selectedProductId);
  } else {
    document.getElementById('products-split-workspace').classList.remove('detail-open');
  }
}

function openProductDetailPane(prodId) {
  const prod = VFQ_STATE.products.find(p => p.id === prodId);
  const panel = document.getElementById('product-detail-panel');
  const workspace = document.getElementById('products-split-workspace');

  if (!prod || !panel) return;

  workspace.classList.add('detail-open');

  const carrierNames = prod.carriers.map(cid => {
    const ins = VFQ_STATE.insurers.find(i => i.id === cid);
    return ins ? ins.name : cid;
  }).join(', ');

  panel.innerHTML = `
    <div class="detail-panel-header">
      <span class="detail-panel-title">Underwriting Workspace: ${prod.name}</span>
      <button class="btn btn-secondary btn-icon" onclick="closeDetailPanel('products-split-workspace')" style="border:none;">
        <i data-lucide="x"></i>
      </button>
    </div>
    <div class="detail-panel-body">
      <div class="telemetry-row" style="margin-bottom:12px;">
        <div class="telemetry-item">
          <span class="telemetry-lbl">Regulatory Type</span>
          <div class="telemetry-val">${prod.type}</div>
        </div>
        <div class="telemetry-item">
          <span class="telemetry-lbl">Base Price</span>
          <div class="telemetry-val">QAR ${prod.minPremium.toLocaleString()}</div>
        </div>
      </div>

      <div class="form-group">
        <label>Exclusions Summary</label>
        <div style="background:#F8FAFC; border:1px solid var(--border); padding:8px; border-radius:var(--radius-md); font-size:0.75rem;">
          ${prod.exclusions}
        </div>
      </div>

      <div class="form-group">
        <label>Active Insurer Underwriters</label>
        <p style="font-size:0.75rem; color:var(--text-secondary);">${carrierNames}</p>
      </div>

      <div class="form-group" style="margin-top:10px;">
        <label>Dynamic API Request Scheme</label>
        <pre style="background:#090D16; color:#10B981; font-family:monospace; font-size:0.65rem; padding:8px; border-radius:var(--radius-md); max-height:150px; overflow-y:auto;">
{
  "productCode": "${prod.id}",
  "type": "${prod.type}",
  "parameters": {
    "limitMinimumVal": ${prod.idvMin},
    "limitMaximumVal": ${prod.idvMax},
    "aiTriggerAudit": ${prod.aiScoring}
  }
}
        </pre>
      </div>
    </div>
  `;
  refreshIcons();
}

function openProductDrawer(prodId) {
  const prod = prodId ? VFQ_STATE.products.find(p => p.id === prodId) : null;
  const drawer = document.getElementById('rightDrawer');
  const title = document.getElementById('drawerTitle');
  const content = document.getElementById('drawerContent');
  const submitBtn = document.getElementById('drawerSubmitBtn');

  title.textContent = prod ? `Modify Product: ${prod.name}` : 'Define Product Catalog';
  submitBtn.disabled = !hasWritePrivilege('products-catalogue');

  // Hydrate form fields
  let typeOpts = ['Motor', 'Travel', 'Property'].map(t => {
    return `<option value="${t}" ${prod && prod.type === t ? 'selected' : ''}>${t}</option>`;
  }).join('');

  let insurersCheckboxes = VFQ_STATE.insurers.map(ins => {
    const checked = prod && prod.carriers.includes(ins.id) ? 'checked' : '';
    return `
      <label style="display:flex; align-items:center; gap:6px; font-size:0.75rem; margin-bottom:4px;">
        <input type="checkbox" name="prod-carriers" value="${ins.id}" ${checked}> ${ins.name}
      </label>
    `;
  }).join('');

  content.innerHTML = `
    <div class="form-group">
      <label>Product Name *</label>
      <input type="text" id="prod-form-name" value="${prod ? prod.name : ''}" required>
    </div>
    <div class="form-group">
      <label>Product Regulatory Category</label>
      <select id="prod-form-type">${typeOpts}</select>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label>Min Premium (QAR) *</label>
        <input type="number" id="prod-form-premium" value="${prod ? prod.minPremium : '100'}" required>
      </div>
      <div class="form-group">
        <label>Exclusions Rule Summary</label>
        <input type="text" id="prod-form-exclusions" value="${prod ? prod.exclusions : 'Age < 18'}">
      </div>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label>IDV Floor Limit (QAR)</label>
        <input type="number" id="prod-form-idvmin" value="${prod ? prod.idvMin : '0'}">
      </div>
      <div class="form-group">
        <label>IDV Ceiling Limit (QAR)</label>
        <input type="number" id="prod-form-idvmax" value="${prod ? prod.idvMax : '100000'}">
      </div>
    </div>
    
    <div class="switch-group">
      <div class="switch-group-label">
        <span>Enable AI Risk Scoring Flag</span>
        <span>Passes transaction payloads to AML threat gates</span>
      </div>
      <label class="switch">
        <input type="checkbox" id="prod-form-aiscoring" ${prod && prod.aiScoring ? 'checked' : ''}>
        <span class="slider"></span>
      </label>
    </div>

    <div class="form-group" style="margin-top:12px;">
      <label>Underwriting Insurance Carriers</label>
      <div style="background:#F8FAFC; padding:8px; border:1px solid var(--border); border-radius:var(--radius-md); max-height:120px; overflow-y:auto;">
        ${insurersCheckboxes}
      </div>
    </div>
  `;

  submitBtn.onclick = () => {
    const name = document.getElementById('prod-form-name').value;
    const type = document.getElementById('prod-form-type').value;
    const premium = parseFloat(document.getElementById('prod-form-premium').value);
    const exclusions = document.getElementById('prod-form-exclusions').value;
    const idvMin = parseFloat(document.getElementById('prod-form-idvmin').value);
    const idvMax = parseFloat(document.getElementById('prod-form-idvmax').value);
    const aiScoring = document.getElementById('prod-form-aiscoring').checked;

    const carrierElements = document.getElementsByName('prod-carriers');
    let carriers = [];
    carrierElements.forEach(el => {
      if (el.checked) carriers.push(el.value);
    });

    if (!name || isNaN(premium)) {
      createToast('Verification Error', 'Product Name and Premium values are required.', 'warning');
      return;
    }

    if (prod) {
      // Modify
      prod.name = name;
      prod.type = type;
      prod.minPremium = premium;
      prod.exclusions = exclusions;
      prod.idvMin = idvMin;
      prod.idvMax = idvMax;
      prod.aiScoring = aiScoring;
      prod.carriers = carriers;
      prod.lastModified = new Date().toISOString().substring(0, 10);
      createToast('Catalogue Deployed', `Product ${name} updated successfully.`, 'success');
      logAuditEvent(getCurrentUser(), 'Update', 'Products', prod.id, `Modified product configurations: set min premium QAR ${premium}`);
    } else {
      // Create
      const newId = 'prod-' + type.toLowerCase() + '-' + Math.floor(Math.random() * 100);
      VFQ_STATE.products.push({
        id: newId, name, type, carriers, minPremium: premium, exclusions,
        idvMin, idvMax, aiScoring, lastModified: new Date().toISOString().substring(0,10), status: 'Draft'
      });
      createToast('Product Defined', `Product schema ${name} created.`, 'success');
      logAuditEvent(getCurrentUser(), 'Create', 'Products', newId, `Initialized new product configurations`);
    }

    closeAppDrawer();
    renderProductCatalogue();
  };

  openAppDrawer();
}

// ==========================================
// 8. MODULE: ADD-ON CONFIGURATION
// ==========================================
function renderAddonConfig() {
  const tableBody = document.getElementById('addons-table-body');
  if (!tableBody) return;
  tableBody.innerHTML = '';

  VFQ_STATE.addons.forEach(add => {
    const row = document.createElement('tr');
    
    let statusBadge = add.status === 'Active' ? 'badge-success' : 'badge-slate';
    let valString = add.type === 'Multiplier' ? `×${add.val} base` : `QAR ${add.val} Flat`;

    row.innerHTML = `
      <td><span style="font-family:monospace; font-weight:700;">${add.id}</span></td>
      <td><strong>${add.name}</strong></td>
      <td><span class="badge badge-info">${add.type}</span></td>
      <td><span class="badge badge-slate">${add.target} Policies</span></td>
      <td>${valString}</td>
      <td><span class="badge ${statusBadge}">${add.status}</span></td>
      <td style="text-align:right;">
        <div style="display:flex; justify-content:flex-end; gap:6px;">
          <button class="btn btn-secondary btn-icon" onclick="toggleAddonState('${add.id}')">
            <i data-lucide="${add.status === 'Active' ? 'toggle-right' : 'toggle-left'}"></i>
          </button>
          <button class="btn btn-secondary btn-icon" onclick="deleteAddon('${add.id}')" style="color:var(--danger)">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;
    tableBody.appendChild(row);
  });

  // Handle permissions
  document.getElementById('btn-create-addon').disabled = !hasWritePrivilege('add-on-config');
}

function toggleAddonState(id) {
  if (!hasWritePrivilege('add-on-config')) {
    createToast('Privilege Restriction', 'Write access denied.', 'warning');
    return;
  }
  const add = VFQ_STATE.addons.find(a => a.id === id);
  if (add) {
    add.status = add.status === 'Active' ? 'Inactive' : 'Active';
    createToast('Add-on Modified', `Status updated to ${add.status}.`, 'success');
    logAuditEvent(getCurrentUser(), 'Update', 'Products', add.id, `Toggled addon active lifecycle to ${add.status}`);
    renderAddonConfig();
  }
}

function deleteAddon(id) {
  if (!hasWritePrivilege('add-on-config')) {
    createToast('Privilege Restriction', 'Write access denied.', 'warning');
    return;
  }
  const index = VFQ_STATE.addons.findIndex(a => a.id === id);
  if (index !== -1) {
    const name = VFQ_STATE.addons[index].name;
    const confirmText = confirm(`Permanently remove addon ${name} from core pricing catalogue?`);
    if (!confirmText) return;
    
    VFQ_STATE.addons.splice(index, 1);
    createToast('Add-on Removed', 'Product schema configuration deleted.', 'danger');
    logAuditEvent(getCurrentUser(), 'Suspend', 'Products', id, `Removed addon coverages: ${name}`);
    renderAddonConfig();
  }
}

function openAddonDrawer() {
  const drawer = document.getElementById('rightDrawer');
  const title = document.getElementById('drawerTitle');
  const content = document.getElementById('drawerContent');
  const submitBtn = document.getElementById('drawerSubmitBtn');

  title.textContent = 'Create Rider Add-on';
  submitBtn.disabled = !hasWritePrivilege('add-on-config');

  content.innerHTML = `
    <div class="form-group">
      <label>Add-on Code Name *</label>
      <input type="text" id="add-form-id" placeholder="e.g. add-glass-cover" required>
    </div>
    <div class="form-group">
      <label>Legal Title Name *</label>
      <input type="text" id="add-form-name" placeholder="e.g. Windshield Glass Replacement" required>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label>Add-on Scope Category</label>
        <select id="add-form-target">
          <option value="Motor">Motor</option>
          <option value="Travel">Travel</option>
          <option value="Property">Property</option>
        </select>
      </div>
      <div class="form-group">
        <label>Calculation Policy</label>
        <select id="add-form-type">
          <option value="Flat">Flat Fee Addition</option>
          <option value="Multiplier">Percentage Multiplier</option>
        </select>
      </div>
    </div>
    <div class="form-group">
      <label>Pricing Value (e.g. 150 for Flat, 1.12 for 12% Multiplier) *</label>
      <input type="number" id="add-form-val" step="0.01" value="1.10" required>
    </div>
  `;

  submitBtn.onclick = () => {
    const id = document.getElementById('add-form-id').value.trim();
    const name = document.getElementById('add-form-name').value.trim();
    const target = document.getElementById('add-form-target').value;
    const type = document.getElementById('add-form-type').value;
    const val = parseFloat(document.getElementById('add-form-val').value);

    if (!id || !name || isNaN(val)) {
      createToast('Verification Error', 'All fields are required.', 'warning');
      return;
    }

    VFQ_STATE.addons.push({ id, name, type, target, val, status: 'Active' });
    createToast('Rider Provisioned', `Add-on ${name} registered.`, 'success');
    logAuditEvent(getCurrentUser(), 'Create', 'Products', id, `Registered new commercial add-on rider`);
    
    closeAppDrawer();
    renderAddonConfig();
  };

  openAppDrawer();
}

// ==========================================
// 9. MODULE: BUNDLE PACKAGE BUILDER PREVIEW
// ==========================================
function renderPackageBuilder() {
  refreshClientSimulator();
  document.getElementById('btn-save-bundles').disabled = !hasWritePrivilege('package-builder');
}

function refreshClientSimulator() {
  const container = document.getElementById('simulator-content');
  if (!container) return;

  const bundleDiscountActive = document.getElementById('rule-bundle-motor-travel').checked;
  const ageRuleActive = document.getElementById('rule-bundle-age-limit').checked;
  const multiplier = parseFloat(document.getElementById('bundle-multiplier').value) / 100;

  // Render client simulator checkboxes
  container.innerHTML = `
    <div style="font-size:0.7rem; font-weight:700; color:var(--text-secondary); margin-bottom:6px;">Select Products to Quote:</div>
    
    <div class="switch-group" style="padding:4px 8px; margin-bottom:6px;">
      <div class="switch-group-label">
        <span style="font-size:0.7rem;">Motor Comprehensive Plus</span>
        <span style="font-size:0.6rem;">QAR 2,400 / yr</span>
      </div>
      <input type="checkbox" id="sim-chk-motor" onchange="computeSimPrice()" checked>
    </div>

    <div class="switch-group" style="padding:4px 8px; margin-bottom:6px;">
      <div class="switch-group-label">
        <span style="font-size:0.7rem;">Schengen Travel Cover</span>
        <span style="font-size:0.6rem;">QAR 180 / trip</span>
      </div>
      <input type="checkbox" id="sim-chk-travel" onchange="computeSimPrice()" checked>
    </div>

    <div style="font-size:0.7rem; font-weight:700; color:var(--text-secondary); margin:8px 0 4px;">Rider Add-ons:</div>
    <div style="background:#F8FAFC; padding:6px; border:1px solid var(--border); border-radius:var(--radius-md);">
      <label style="display:flex; align-items:center; gap:6px; font-size:0.65rem; margin-bottom:4px;">
        <input type="checkbox" id="sim-chk-addon-road" onchange="computeSimPrice()" checked> Towing & Roadside (+QAR 180)
      </label>
      <label style="display:flex; align-items:center; gap:6px; font-size:0.65rem;">
        <input type="checkbox" id="sim-chk-addon-agency" onchange="computeSimPrice()"> Agency Repair Authorized (+10%)
      </label>
    </div>

    <div style="font-size:0.7rem; font-weight:700; color:var(--text-secondary); margin:8px 0 4px;">Driver Information:</div>
    <div class="form-grid" style="gap:6px;">
      <div class="form-group" style="margin-bottom:0;">
        <label style="font-size:0.55rem;">Vehicle Age</label>
        <input type="number" id="sim-input-vage" value="14" style="padding:2px 4px; font-size:0.65rem;" oninput="computeSimPrice()">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label style="font-size:0.55rem;">Driver Age</label>
        <input type="number" id="sim-input-dage" value="26" style="padding:2px 4px; font-size:0.65rem;" oninput="computeSimPrice()">
      </div>
    </div>
    
    <div id="sim-warning-box" style="display:none; background:var(--danger-light); color:var(--danger); border:1px solid #FECACA; padding:6px; border-radius:var(--radius-sm); font-size:0.6rem; margin-top:8px; line-height:1.2;">
      <!-- warnings -->
    </div>
  `;

  computeSimPrice();
}

function computeSimPrice() {
  const motorChecked = document.getElementById('sim-chk-motor').checked;
  const travelChecked = document.getElementById('sim-chk-travel').checked;
  const roadChecked = document.getElementById('sim-chk-addon-road').checked;
  const agencyChecked = document.getElementById('sim-chk-addon-agency').checked;
  
  const vAge = parseInt(document.getElementById('sim-input-vage').value) || 0;
  const dAge = parseInt(document.getElementById('sim-input-dage').value) || 0;

  const bundleDiscountActive = document.getElementById('rule-bundle-motor-travel').checked;
  const ageRuleActive = document.getElementById('rule-bundle-age-limit').checked;
  const multiplier = parseFloat(document.getElementById('bundle-multiplier').value) / 100;

  const warnBox = document.getElementById('sim-warning-box');
  const priceEl = document.getElementById('simulator-price');
  
  warnBox.style.display = 'none';

  // Exclusions Check
  if (ageRuleActive && motorChecked && travelChecked && vAge > 12) {
    warnBox.textContent = `❌ Exclusion Limit Triggered: Motor + Travel bundle blocked due to Vehicle Age exceeding SLA threshold (${vAge} years).`;
    warnBox.style.display = 'block';
    priceEl.textContent = 'Blocked';
    return;
  }

  let price = 0;
  if (motorChecked) price += 2400;
  if (travelChecked) price += 180;
  if (motorChecked && roadChecked) price += 180;
  
  if (motorChecked && agencyChecked) {
    price = price * 1.10; // add 10%
  }

  // Apply Bundle Discounts
  if (bundleDiscountActive && motorChecked && travelChecked) {
    price = price * multiplier; // Apply 10% discount default
  }

  priceEl.textContent = `QAR ${Math.round(price).toLocaleString()}`;
}

function triggerSimulatedPurchase() {
  const priceVal = document.getElementById('simulator-price').textContent;
  if (priceVal === 'Blocked' || priceVal === 'QAR 0') {
    createToast('Transaction Blocked', 'Verify inputs before simulation checkout.', 'danger');
    return;
  }

  const polId = 'POL-SIM-' + Math.floor(Math.random() * 9000 + 1000);
  const premium = parseInt(priceVal.replace(/[^0-9]/g, ''));

  // Append simulated policy to Reconciliation ledger
  VFQ_STATE.reconList.push({
    policyId: polId,
    insurer: 'ins-qic',
    product: 'Simulated Bundle',
    premiumExpected: premium,
    premiumCollected: premium,
    collectedDate: new Date().toISOString().substring(0, 10),
    commissionDue: Math.round(premium * 0.12),
    status: 'Settled'
  });

  createToast('Purchase Complete', `Generated mock contract ${polId} with QIC.`, 'success');
  logAuditEvent('Consumer Session', 'Create', 'Reconciliation', polId, `Simulated client checkout transaction. Contract value QAR ${premium}`);
  
  refreshClientSimulator();
}

function saveBundleRules() {
  createToast('Bundling Policy Saved', 'Exclusions and pricing multipliers deployed to VFQ core router.', 'success');
  logAuditEvent(getCurrentUser(), 'Update', 'Products', 'Bundle Policy Config', 'Updated multi-risk package exclusions and corporate discount thresholds');
}

// ==========================================
// 10. MODULE: INSURER MANAGEMENT LEDGER
// ==========================================
function renderInsurerLedger() {
  const tableBody = document.getElementById('insurers-table-body');
  if (!tableBody) return;

  const searchVal = document.getElementById('search-insurer').value.toLowerCase();
  const statusVal = document.getElementById('filter-insurer-status').value;

  tableBody.innerHTML = '';

  const filtered = VFQ_STATE.insurers.filter(ins => {
    const matchesSearch = ins.name.toLowerCase().includes(searchVal) || ins.id.toLowerCase().includes(searchVal);
    const matchesStatus = statusVal === 'All' || ins.status === statusVal;
    return matchesSearch && matchesStatus;
  });

  filtered.forEach(ins => {
    const row = document.createElement('tr');
    if (VFQ_STATE.selectedInsurerId === ins.id) {
      row.className = 'selected';
    }

    row.onclick = () => {
      VFQ_STATE.selectedInsurerId = ins.id;
      renderInsurerLedger();
      openInsurerDetailPane(ins.id);
    };

    let apiClass = 'badge-success';
    if (ins.apiStatus === 'Degraded') apiClass = 'badge-warning';
    if (ins.apiStatus === 'Down') apiClass = 'badge-danger';

    let stateClass = ins.status === 'Active' ? 'badge-success' : 'badge-slate';
    if (ins.status === 'Suspended') stateClass = 'badge-danger';

    row.innerHTML = `
      <td>
        <div style="font-weight:600;">${ins.name}</div>
        <div style="font-size:0.65rem; color:var(--text-muted); font-family:monospace;">${ins.id}</div>
      </td>
      <td>${ins.licence}</td>
      <td><span class="badge badge-slate">${ins.integration}</span></td>
      <td><span class="badge ${apiClass}">${ins.apiStatus}</span></td>
      <td>${ins.p50} ${ins.p50 !== 'N/A' && ins.p50 !== 'Timeout' ? 'ms' : ''}</td>
      <td>${ins.successRate}%</td>
      <td><span class="badge ${stateClass}">${ins.status}</span></td>
    `;
    tableBody.appendChild(row);
  });

  if (VFQ_STATE.selectedInsurerId) {
    openInsurerDetailPane(VFQ_STATE.selectedInsurerId);
  } else {
    document.getElementById('insurers-split-workspace').classList.remove('detail-open');
  }
}

function openInsurerDetailPane(insId) {
  const ins = VFQ_STATE.insurers.find(i => i.id === insId);
  const panel = document.getElementById('insurer-detail-panel');
  const workspace = document.getElementById('insurers-split-workspace');

  if (!ins || !panel) return;

  workspace.classList.add('detail-open');

  const userHasWrite = hasWritePrivilege('insurer-list');
  const isFinance = VFQ_STATE.activeRole === 'Finance Admin' || VFQ_STATE.activeRole === 'Super Admin';

  panel.innerHTML = `
    <div class="detail-panel-header">
      <span class="detail-panel-title">Carrier workspace: ${ins.name}</span>
      <button class="btn btn-secondary btn-icon" onclick="closeDetailPanel('insurers-split-workspace')" style="border:none;">
        <i data-lucide="x"></i>
      </button>
    </div>
    
    <div class="detail-panel-body">
      <div class="tab-row">
        <button class="tab-btn active" id="btn-tab-ins-profile" onclick="switchInsurerTab('ins-profile')">Profile</button>
        <button class="tab-btn" id="btn-tab-ins-api" onclick="switchInsurerTab('ins-api')">API settings</button>
        <button class="tab-btn" id="btn-tab-ins-commercial" onclick="switchInsurerTab('ins-commercial')">Commissions</button>
      </div>

      <!-- Tab Content: Profile -->
      <div class="tab-pane active" id="pane-ins-profile">
        <div class="form-group">
          <label>Regulatory License</label>
          <input type="text" value="${ins.licence}" disabled style="background:#F1F5F9; color:var(--text-secondary);">
        </div>
        <div class="form-group">
          <label>Integration Interface channel</label>
          <input type="text" value="${ins.integration} Gateway" disabled style="background:#F1F5F9; color:var(--text-secondary);">
        </div>
        <div class="form-group" style="margin-top:16px; border-top:1px solid var(--border); padding-top:12px;">
          <label>Operational Controls</label>
          <button class="btn ${ins.status === 'Active' ? 'btn-danger' : 'btn-primary'}" style="width:100%;" onclick="toggleCarrierSuspension('${ins.id}')" ${!userHasWrite ? 'disabled' : ''}>
            ${ins.status === 'Active' ? 'Suspend Underwriting Privileges' : 'Restore Carrier Active Status'}
          </button>
        </div>
      </div>

      <!-- Tab Content: API Settings -->
      <div class="tab-pane" id="pane-ins-api">
        <div class="form-group">
          <label>Gateway REST URL</label>
          <input type="text" id="ins-api-url" value="${ins.url}" ${!userHasWrite ? 'disabled' : ''}>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Auth Protocol</label>
            <select id="ins-api-auth" ${!userHasWrite ? 'disabled' : ''}>
              <option value="OAuth 2.0" ${ins.auth === 'OAuth 2.0' ? 'selected' : ''}>OAuth 2.0</option>
              <option value="API Key" ${ins.auth === 'API Key' ? 'selected' : ''}>API Key Header</option>
              <option value="mTLS" ${ins.auth === 'mTLS' ? 'selected' : ''}>mTLS Tunnel</option>
            </select>
          </div>
          <div class="form-group">
            <label>Timeout Cap (ms)</label>
            <input type="number" id="ins-api-timeout" value="${ins.timeout}" ${!userHasWrite ? 'disabled' : ''}>
          </div>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Retry Backoffs</label>
            <select id="ins-api-retries" ${!userHasWrite ? 'disabled' : ''}>
              <option value="0" ${ins.retries === 0 ? 'selected' : ''}>None</option>
              <option value="3" ${ins.retries === 3 ? 'selected' : ''}>3 times</option>
              <option value="5" ${ins.retries === 5 ? 'selected' : ''}>5 times</option>
            </select>
          </div>
          <div class="form-group">
            <label>SLA Fail Policy</label>
            <select id="ins-api-fallback" ${!userHasWrite ? 'disabled' : ''}>
              <option value="Reject" ${ins.fallback === 'Reject' ? 'selected' : ''}>Fail-Closed</option>
              <option value="Cache" ${ins.fallback === 'Cache' ? 'selected' : ''}>Fail-Open</option>
              <option value="Manual" ${ins.fallback === 'Manual' ? 'selected' : ''}>Force-Manual</option>
            </select>
          </div>
        </div>
        <button class="btn btn-primary" style="width:100%; margin-top:8px;" onclick="saveCarrierApiSettings('${ins.id}')" ${!userHasWrite ? 'disabled' : ''}>
          Save Gateway Details
        </button>
      </div>

      <!-- Tab Content: Commercials -->
      <div class="tab-pane" id="pane-ins-commercial">
        <div class="form-grid">
          <div class="form-group">
            <label>Motor Commission (%)</label>
            <input type="number" step="0.1" id="ins-comm-motor" value="${ins.commMotor}" ${!userHasWrite ? 'disabled' : ''}>
          </div>
          <div class="form-group">
            <label>Health Commission (%)</label>
            <input type="number" step="0.1" id="ins-comm-health" value="${ins.commHealth}" ${!userHasWrite ? 'disabled' : ''}>
          </div>
        </div>
        <div class="form-group">
          <label>Payout Frequency Cycle</label>
          <select id="ins-settle-freq" ${!userHasWrite ? 'disabled' : ''}>
            <option value="Daily" ${ins.settleFreq === 'Daily' ? 'selected' : ''}>Daily</option>
            <option value="Weekly" ${ins.settleFreq === 'Weekly' ? 'selected' : ''}>Weekly</option>
            <option value="Monthly" ${ins.settleFreq === 'Monthly' ? 'selected' : ''}>Monthly</option>
          </select>
        </div>
        <div class="form-group" style="position:relative;">
          <label>QIB Settlement Wire Account</label>
          <input type="password" id="ins-wire-bank" value="QA-QIB-00812903881" disabled style="background:#F1F5F9; color:var(--text-muted);">
          ${isFinance ? `
            <button class="btn btn-secondary" style="position:absolute; right:4px; top:18px; padding:3px 8px; font-size:0.65rem;" onclick="toggleRevealBankDetails(this, '${ins.id}')">Reveal Key</button>
          ` : ''}
        </div>
        <button class="btn btn-primary" style="width:100%; margin-top:8px;" onclick="saveCarrierCommercials('${ins.id}')" ${!userHasWrite ? 'disabled' : ''}>
          Save Commissions
        </button>
      </div>
    </div>
  `;
  refreshIcons();
}

function switchInsurerTab(tabKey) {
  document.querySelectorAll('.split-detail-panel .tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.split-detail-panel .tab-pane').forEach(pane => pane.classList.remove('active'));

  if (tabKey === 'ins-profile') document.getElementById('btn-tab-ins-profile').classList.add('active');
  if (tabKey === 'ins-api') document.getElementById('btn-tab-ins-api').classList.add('active');
  if (tabKey === 'ins-commercial') document.getElementById('btn-tab-ins-commercial').classList.add('active');

  document.getElementById(`pane-${tabKey}`).classList.add('active');
}

function toggleRevealBankDetails(btn, id) {
  const field = document.getElementById('ins-wire-bank');
  const ins = VFQ_STATE.insurers.find(i => i.id === id);

  if (field.type === 'password') {
    field.type = 'text';
    btn.textContent = 'Mask Key';
    logAuditEvent(getCurrentUser(), 'Override', 'Security', id, `Unmasked carrier bank remittance details`);
  } else {
    field.type = 'password';
    btn.textContent = 'Reveal Key';
  }
}

function toggleCarrierSuspension(id) {
  const ins = VFQ_STATE.insurers.find(i => i.id === id);
  if (!ins) return;

  const action = ins.status === 'Active' ? 'Suspend' : 'Reactivate';
  const statement = prompt(`Specify a valid reason statement for carrier suspension / reactivation:`);
  
  if (statement === null) return;
  if (statement.trim() === '') {
    createToast('Operational Halt', 'Reason statement is mandatory.', 'warning');
    return;
  }

  ins.status = ins.status === 'Active' ? 'Suspended' : 'Active';
  ins.apiStatus = ins.status === 'Active' ? 'Live' : 'Down';
  
  createToast(`Insurer ${ins.status}`, `Gateway state modified for ${ins.name}`, 'info');
  logAuditEvent(getCurrentUser(), 'Suspend', 'Insurers', ins.id, `Modified carrier operation state to ${ins.status}. Reason: ${statement}`);
  
  renderInsurerLedger();
}

function saveCarrierApiSettings(id) {
  const ins = VFQ_STATE.insurers.find(i => i.id === id);
  if (!ins) return;

  ins.url = document.getElementById('ins-api-url').value;
  ins.auth = document.getElementById('ins-api-auth').value;
  ins.timeout = parseInt(document.getElementById('ins-api-timeout').value);
  ins.retries = parseInt(document.getElementById('ins-api-retries').value);
  ins.fallback = document.getElementById('ins-api-fallback').value;

  createToast('API Gateway Updated', 'Insurer connection specifications written to VFQ gateway config.', 'success');
  logAuditEvent(getCurrentUser(), 'Update', 'Insurers', ins.id, 'Modified Carrier API routing specifications');
  renderInsurerLedger();
}

function saveCarrierCommercials(id) {
  const ins = VFQ_STATE.insurers.find(i => i.id === id);
  if (!ins) return;

  ins.commMotor = parseFloat(document.getElementById('ins-comm-motor').value);
  ins.commHealth = parseFloat(document.getElementById('ins-comm-health').value);
  ins.settleFreq = document.getElementById('ins-settle-freq').value;

  createToast('Commissions Saved', 'Carrier legal rates updated.', 'success');
  logAuditEvent(getCurrentUser(), 'Update', 'Insurers', ins.id, `Updated commissions: Motor ${ins.commMotor}%, Health ${ins.commHealth}%`);
  renderInsurerLedger();
}

function toggleOnboardApiSection(val) {
  const section = document.getElementById('onboard-api-section');
  if (val === 'API') {
    section.style.display = 'block';
  } else {
    section.style.display = 'none';
  }
}

function submitOnboardForm(e) {
  e.preventDefault();

  if (!hasWritePrivilege('insurer-onboarding')) {
    createToast('Access Denied', 'Write privileges required.', 'warning');
    return;
  }

  const name = document.getElementById('onboard-name').value.trim();
  const licence = document.getElementById('onboard-licence').value.trim();
  const integration = document.getElementById('onboard-integration').value;
  const sla = parseInt(document.getElementById('onboard-sla').value);
  
  const url = document.getElementById('onboard-url').value;
  const auth = document.getElementById('onboard-auth').value;
  const timeout = parseInt(document.getElementById('onboard-timeout').value);
  const retries = parseInt(document.getElementById('onboard-retries').value);
  const fallback = document.getElementById('onboard-fallback').value;

  const commMotor = parseFloat(document.getElementById('onboard-comm-motor').value);
  const commHealth = parseFloat(document.getElementById('onboard-comm-health').value);
  const settleFreq = document.getElementById('onboard-settle-freq').value;

  const newId = 'ins-' + name.toLowerCase().replace(/[^a-z]/g, '').substring(0, 4) + '-' + Math.floor(Math.random() * 90 + 10);

  VFQ_STATE.insurers.push({
    id: newId, name, licence, integration, status: 'Pending Onboarding', apiStatus: 'Degraded', lastPing: 'Unchecked',
    products: [], p50: sla.toString(), p95: (sla * 2).toString(), successRate: 100, slaBreaches: 0,
    commMotor, commHealth, settleFreq, url, auth, timeout, retries, fallback
  });

  createToast('Carrier Onboarded', `${name} registered as pending.`, 'success');
  logAuditEvent(getCurrentUser(), 'Create', 'Insurers', newId, `Onboarded carrier to VFQ platform directory`);

  appNavigateTo('insurer-list');
}

// ==========================================
// 11. MODULE: USER & ROLE MANAGEMENT
// ==========================================
function renderUserList() {
  const tableBody = document.getElementById('users-table-body');
  if (!tableBody) return;

  const searchVal = document.getElementById('search-user').value.toLowerCase();
  const roleVal = document.getElementById('filter-user-role').value;
  const statusVal = document.getElementById('filter-user-status').value;

  tableBody.innerHTML = '';
  VFQ_STATE.selectedUserIds = [];
  document.getElementById('checkbox-select-all').checked = false;
  document.getElementById('btn-bulk-deactivate').disabled = true;

  const userHasWrite = hasWritePrivilege('user-list');

  const filtered = VFQ_STATE.users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchVal) || u.email.toLowerCase().includes(searchVal);
    const matchesRole = roleVal === 'All' || u.role === roleVal;
    const matchesStatus = statusVal === 'All' || u.status === statusVal;
    return matchesSearch && matchesRole && matchesStatus;
  });

  filtered.forEach(u => {
    const row = document.createElement('tr');
    const isChecked = VFQ_STATE.selectedUserIds.includes(u.id);

    let stateBadge = u.status === 'Active' ? 'badge-success' : 'badge-danger';

    row.innerHTML = `
      <td style="text-align: center;" onclick="event.stopPropagation();">
        <input type="checkbox" class="user-row-checkbox" value="${u.id}" onchange="toggleSelectUser('${u.id}', this.checked)" ${!userHasWrite ? 'disabled' : ''}>
      </td>
      <td>
        <strong>${u.name}</strong>
        <div style="font-size:0.65rem; color:var(--text-muted);">${u.dept}</div>
      </td>
      <td>${u.email}</td>
      <td><span class="badge badge-slate">${u.role}</span></td>
      <td><span class="badge ${stateBadge}">${u.status}</span></td>
      <td><div style="font-size:0.7rem; color:var(--text-muted);">2m ago</div></td>
      <td style="text-align:right;">
        <button class="btn btn-secondary btn-icon" onclick="openUserDrawer('${u.id}')" ${!userHasWrite ? 'disabled' : ''}>
          <i data-lucide="edit"></i>
        </button>
      </td>
    `;
    tableBody.appendChild(row);
  });

  document.getElementById('btn-create-user').disabled = !userHasWrite;
  refreshIcons();
}

function toggleSelectUser(id, checked) {
  if (checked) {
    VFQ_STATE.selectedUserIds.push(id);
  } else {
    VFQ_STATE.selectedUserIds = VFQ_STATE.selectedUserIds.filter(uid => uid !== id);
  }
  document.getElementById('btn-bulk-deactivate').disabled = VFQ_STATE.selectedUserIds.length === 0;
}

function toggleSelectAllUsers(checked) {
  const checkboxes = document.querySelectorAll('.user-row-checkbox');
  VFQ_STATE.selectedUserIds = [];
  
  checkboxes.forEach(cb => {
    cb.checked = checked;
    if (checked) VFQ_STATE.selectedUserIds.push(cb.value);
  });

  document.getElementById('btn-bulk-deactivate').disabled = VFQ_STATE.selectedUserIds.length === 0;
}

function bulkDeactivateUsers() {
  if (VFQ_STATE.selectedUserIds.length === 0) return;
  const count = VFQ_STATE.selectedUserIds.length;
  const confirmText = confirm(`Deactivate credentials immediately for ${count} selected console operators?`);
  if (!confirmText) return;

  VFQ_STATE.selectedUserIds.forEach(uid => {
    const u = VFQ_STATE.users.find(user => user.id === uid);
    if (u) {
      u.status = 'Inactive';
      logAuditEvent(getCurrentUser(), 'Suspend', 'Users', u.id, `Force-deactivated console user lifecycle credentials`);
    }
  });

  createToast('Lifecycle Suspended', `${count} operator accounts deactivated.`, 'danger');
  renderUserList();
}

function openUserDrawer(userId) {
  const u = userId ? VFQ_STATE.users.find(user => user.id === userId) : null;
  const drawer = document.getElementById('rightDrawer');
  const title = document.getElementById('drawerTitle');
  const content = document.getElementById('drawerContent');
  const submitBtn = document.getElementById('drawerSubmitBtn');

  title.textContent = u ? `Modify operator: ${u.name}` : 'Invite Console Operator';
  submitBtn.disabled = !hasWritePrivilege('user-list');

  let rolesOpts = ['Super Admin', 'Product Admin', 'Finance Admin', 'Compliance Admin', 'Claims Admin', 'Ops Agent'].map(r => {
    return `<option value="${r}" ${u && u.role === r ? 'selected' : ''}>${r}</option>`;
  }).join('');

  content.innerHTML = `
    <div class="form-group">
      <label>Full Legal Name *</label>
      <input type="text" id="user-form-name" value="${u ? u.name : ''}" required>
    </div>
    <div class="form-group">
      <label>Corporate email address *</label>
      <input type="email" id="user-form-email" value="${u ? u.email : ''}" required placeholder="username@vodafone.qa">
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label>Operator Role</label>
        <select id="user-form-role">${rolesOpts}</select>
      </div>
      <div class="form-group">
        <label>Lifecycle State</label>
        <select id="user-form-status">
          <option value="Active" ${u && u.status === 'Active' ? 'selected' : ''}>Active</option>
          <option value="Inactive" ${u && u.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
        </select>
      </div>
    </div>
    <div class="form-grid">
      <div class="form-group">
        <label>Operational Dept</label>
        <input type="text" id="user-form-dept" value="${u ? u.dept : 'Operations'}">
      </div>
      <div class="form-group">
        <label>Contact Phone</label>
        <input type="text" id="user-form-phone" value="${u ? u.phone : '+974 '}">
      </div>
    </div>
    <div class="switch-group">
      <div class="switch-group-label">
        <span>Enforce Dual-Factor 2FA Challenge</span>
        <span>Require SMS token validation at session initialization</span>
      </div>
      <label class="switch">
        <input type="checkbox" id="user-form-2fa" ${u && u.twoFactor ? 'checked' : ''}>
        <span class="slider"></span>
      </label>
    </div>
  `;

  submitBtn.onclick = () => {
    const name = document.getElementById('user-form-name').value.trim();
    const email = document.getElementById('user-form-email').value.trim();
    const role = document.getElementById('user-form-role').value;
    const status = document.getElementById('user-form-status').value;
    const dept = document.getElementById('user-form-dept').value.trim();
    const phone = document.getElementById('user-form-phone').value.trim();
    const twoFactor = document.getElementById('user-form-2fa').checked;

    if (!name || !email) {
      createToast('Validation Mismatch', 'Full Name and Corporate Email fields are required.', 'warning');
      return;
    }

    if (u) {
      // Edit
      u.name = name;
      u.email = email;
      u.role = role;
      u.status = status;
      u.dept = dept;
      u.phone = phone;
      u.twoFactor = twoFactor;
      createToast('Profile Saved', `Modified settings for ${name}`, 'success');
      logAuditEvent(getCurrentUser(), 'Update', 'Users', u.id, `Modified Operator configurations. Assigned role: ${role}`);
    } else {
      // Invite
      const newId = 'usr-' + Math.floor(Math.random() * 900 + 100);
      VFQ_STATE.users.push({ id: newId, name, email, role, status, dept, phone, twoFactor });
      createToast('Invitation Issued', `${name} profile generated under status ${status}.`, 'success');
      logAuditEvent(getCurrentUser(), 'Create', 'Users', newId, `Provisioned new operator profile. Assigned role: ${role}`);
    }

    closeAppDrawer();
    renderUserList();
  };

  openAppDrawer();
}

// ==========================================
// 12. MODULE: RBAC MATRIX CONFIGURATION
// ==========================================
let activeConfigRoleSelection = 'Product Admin';
function renderRoleMatrix() {
  const tabs = document.getElementById('role-matrix-tabs');
  const tbody = document.getElementById('role-matrix-tbody');
  if (!tabs || !tbody) return;

  const userHasWrite = hasWritePrivilege('role-config');

  // Render tabs selector
  tabs.innerHTML = '';
  const roles = ['Super Admin', 'Product Admin', 'Finance Admin', 'Compliance Admin', 'Claims Admin', 'Ops Agent'];
  
  roles.forEach(r => {
    const btn = document.createElement('button');
    btn.className = `tab-btn ${r === activeConfigRoleSelection ? 'active' : ''}`;
    btn.textContent = r;
    btn.onclick = () => {
      activeConfigRoleSelection = r;
      renderRoleMatrix();
    };
    tabs.appendChild(btn);
  });

  document.getElementById('role-matrix-desc').innerHTML = `
    Configuring Authorization Matrix rules for VFQ Role: <strong>${activeConfigRoleSelection}</strong>
  `;

  // Render matrix rows
  tbody.innerHTML = '';
  const domainModules = [
    { key: 'dashboard', name: 'Console Health Dashboard' },
    { key: 'products-catalogue', name: 'Products Catalog Config' },
    { key: 'add-on-config', name: 'Commercial Add-ons Config' },
    { key: 'package-builder', name: 'Multi-risk Package Builder' },
    { key: 'insurer-list', name: 'Insurer partner registry details' },
    { key: 'insurer-onboarding', name: 'Onboard new carrier' },
    { key: 'user-list', name: 'User Operator Administration' },
    { key: 'role-config', name: 'RBAC Authorization rules' },
    { key: 'audit-logs', name: 'Immutable Audit Trail records' },
    { key: 'recon-dashboard', name: 'Finance reconciliation metrics' },
    { key: 'settlements', name: 'Insurer Payout wires' },
    { key: 'fraud-queue', name: 'Fraud Queue Manual intervention' },
    { key: 'fraud-rules', name: 'Threat Engine Threshold gates' }
  ];

  domainModules.forEach(mod => {
    const perm = VFQ_STATE.rolePermissions[activeConfigRoleSelection][mod.key] || 'no-access';
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td><strong>${mod.name}</strong> <span style="font-size:0.65rem; color:var(--text-muted); font-family:monospace;">(${mod.key})</span></td>
      <td style="text-align:center;">
        <input type="radio" name="rbac-rad-${mod.key}" value="no-access" ${perm === 'no-access' ? 'checked' : ''} ${!userHasWrite ? 'disabled' : ''}>
      </td>
      <td style="text-align:center;">
        <input type="radio" name="rbac-rad-${mod.key}" value="read" ${perm === 'read' ? 'checked' : ''} ${!userHasWrite ? 'disabled' : ''}>
      </td>
      <td style="text-align:center;">
        <input type="radio" name="rbac-rad-${mod.key}" value="write" ${perm === 'write' ? 'checked' : ''} ${!userHasWrite ? 'disabled' : ''}>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('btn-save-matrix').disabled = !userHasWrite;
}

function saveRoleMatrixPermissions() {
  const domainModules = ['dashboard', 'products-catalogue', 'add-on-config', 'package-builder', 'insurer-list', 'insurer-onboarding', 'user-list', 'role-config', 'audit-logs', 'recon-dashboard', 'settlements', 'fraud-queue', 'fraud-rules'];
  
  domainModules.forEach(m => {
    const radios = document.getElementsByName(`rbac-rad-${m}`);
    radios.forEach(rad => {
      if (rad.checked) {
        VFQ_STATE.rolePermissions[activeConfigRoleSelection][m] = rad.value;
      }
    });
  });

  createToast('RBAC Access Saved', `Deployed authorization matrix modifications for role: ${activeConfigRoleSelection}`, 'success');
  logAuditEvent(getCurrentUser(), 'Update', 'Security', 'RBAC Matrix', `Modified module permissions matrix parameters for ${activeConfigRoleSelection}`);

  // Re-verify current view access rules in case model changed
  appNavigateTo(VFQ_STATE.activeView);
}

// ==========================================
// 13. MODULE: COMPLIANCE AUDIT LOGS
// ==========================================
function renderAuditLogs() {
  const tableBody = document.getElementById('audit-logs-table-body');
  if (!tableBody) return;

  const timeVal = document.getElementById('filter-audit-time').value;
  const userVal = document.getElementById('filter-audit-user').value;
  const actionVal = document.getElementById('filter-audit-action').value;
  const moduleVal = document.getElementById('filter-audit-module').value;
  const searchVal = document.getElementById('search-audit-entity').value.toLowerCase();

  tableBody.innerHTML = '';

  // Hydrate operational actor filter options dynamically
  const userFilterDropdown = document.getElementById('filter-audit-user');
  const currentSelectedActor = userFilterDropdown.value;
  userFilterDropdown.innerHTML = '<option value="All">All Operational Actors</option>';
  const uniqueActors = [...new Set(VFQ_STATE.auditLogs.map(l => l.user))];
  uniqueActors.forEach(actor => {
    const opt = document.createElement('option');
    opt.value = actor;
    opt.textContent = actor;
    if (actor === currentSelectedActor) {
      opt.selected = true;
    }
    userFilterDropdown.appendChild(opt);
  });

  // Filter logs list
  const filtered = VFQ_STATE.auditLogs.filter(log => {
    const matchesUser = userVal === 'All' || log.user === userVal;
    const matchesAction = actionVal === 'All' || log.action === actionVal;
    const matchesModule = moduleVal === 'All' || log.module === moduleVal;
    const matchesSearch = log.entity.toLowerCase().includes(searchVal) || log.details.toLowerCase().includes(searchVal);
    
    let matchesTime = true;
    if (timeVal === 'Today') {
      matchesTime = log.timestamp.startsWith(new Date().toISOString().substring(0, 10));
    }
    
    return matchesUser && matchesAction && matchesModule && matchesSearch && matchesTime;
  });

  filtered.slice().reverse().forEach(log => {
    const tr = document.createElement('tr');
    
    let actionBadge = 'badge-slate';
    if (log.action === 'Create') actionBadge = 'badge-success';
    if (log.action === 'Suspend') actionBadge = 'badge-danger';
    if (log.action === 'Override' || log.action === 'Update') actionBadge = 'badge-warning';
    if (log.action === 'Sync') actionBadge = 'badge-info';

    tr.innerHTML = `
      <td><span style="font-size:0.7rem; font-family:monospace; color:var(--text-muted);">${log.timestamp}</span></td>
      <td>
        <strong>${log.user}</strong>
        <div style="font-size:0.65rem; color:var(--text-muted);">${log.role}</div>
      </td>
      <td><span class="badge ${actionBadge}">${log.action}</span></td>
      <td><span style="font-weight:600;">${log.module}</span></td>
      <td><span style="font-family:monospace; font-size:0.7rem;">${log.entity}</span></td>
      <td><span style="font-size:0.7rem; color:var(--text-muted); font-family:monospace;">${log.ip}</span></td>
      <td><div style="max-width:340px; font-size:0.75rem; line-height:1.3; color:var(--text-secondary);">${log.details}</div></td>
    `;
    tableBody.appendChild(tr);
  });
}

function exportAuditLogs(type) {
  createToast('Compliance Exported', `Generated audit logs report in ${type} layout format.`, 'success');
}

// ==========================================
// 14. MODULE: RECONCILIATION & SETTLEMENTS
// ==========================================
function renderReconciliationTable() {
  const tableBody = document.getElementById('recon-table-body');
  if (!tableBody) return;

  const insurerVal = document.getElementById('filter-recon-insurer').value;
  const statusVal = document.getElementById('filter-recon-status').value;

  tableBody.innerHTML = '';

  // Hydrate carrier filters dropdown options dynamically
  const carrierSelect = document.getElementById('filter-recon-insurer');
  const currentSelectedCarrier = carrierSelect.value;
  carrierSelect.innerHTML = '<option value="All">All Carrier Accounts</option>';
  VFQ_STATE.insurers.forEach(ins => {
    const opt = document.createElement('option');
    opt.value = ins.id;
    opt.textContent = ins.name;
    if (ins.id === currentSelectedCarrier) {
      opt.selected = true;
    }
    carrierSelect.appendChild(opt);
  });

  const userHasWrite = hasWritePrivilege('recon-dashboard');

  const filtered = VFQ_STATE.reconList.filter(rec => {
    const matchesInsurer = insurerVal === 'All' || rec.insurer === insurerVal;
    const matchesStatus = statusVal === 'All' || rec.status === statusVal;
    return matchesInsurer && matchesStatus;
  });

  filtered.forEach(rec => {
    const tr = document.createElement('tr');
    
    let statusClass = 'badge-success';
    if (rec.status === 'Pending') statusClass = 'badge-warning';
    if (rec.status === 'Discrepancy') statusClass = 'badge-danger';

    const insName = VFQ_STATE.insurers.find(i => i.id === rec.insurer)?.name || rec.insurer;

    tr.innerHTML = `
      <td><span style="font-family:monospace; font-weight:700;">${rec.policyId}</span></td>
      <td><span style="font-size:0.75rem;">${insName}</span></td>
      <td>${rec.product}</td>
      <td>QAR ${rec.premiumExpected.toLocaleString()}</td>
      <td style="color:${rec.status === 'Discrepancy' ? 'var(--danger)' : 'inherit'}; font-weight:700;">
        QAR ${rec.premiumCollected.toLocaleString()}
      </td>
      <td><span style="font-size:0.7rem; color:var(--text-muted);">${rec.collectedDate}</span></td>
      <td><span style="color:var(--accent); font-weight:600;">QAR ${rec.commissionDue}</span></td>
      <td><span class="badge ${statusClass}">${rec.status}</span></td>
      <td style="text-align:right;">
        ${rec.status !== 'Settled' ? `
          <button class="btn btn-secondary btn-icon" onclick="resolveReconciliationRow('${rec.policyId}')" ${!userHasWrite ? 'disabled' : ''} title="Mark Matched & Settled">
            <i data-lucide="check" style="color:var(--success)"></i>
          </button>
        ` : `
          <i data-lucide="check-circle-2" style="color:var(--success); width:14px; height:14px;"></i>
        `}
      </td>
    `;
    tableBody.appendChild(tr);
  });
  refreshIcons();
}

function resolveReconciliationRow(polId) {
  const rec = VFQ_STATE.reconList.find(r => r.policyId === polId);
  if (!rec) return;

  rec.status = 'Settled';
  rec.premiumCollected = rec.premiumExpected; // Adjust collection anomalies
  rec.collectedDate = new Date().toISOString().substring(0, 10);

  createToast('Policy Settled', 'Account reconciliation variance zeroed out.', 'success');
  logAuditEvent(getCurrentUser(), 'Update', 'Reconciliation', polId, `Matched collected value variance anomaly. Forced expected QAR ${rec.premiumExpected} balance`);
  
  renderReconciliationTable();
}

function renderSettlementsLedger() {
  const tableBody = document.getElementById('settlements-table-body');
  if (!tableBody) return;
  tableBody.innerHTML = '';

  const userHasWrite = hasWritePrivilege('settlements');

  VFQ_STATE.settlements.forEach(set => {
    const ins = VFQ_STATE.insurers.find(i => i.id === set.insurerId);
    let stateBadge = set.state === 'Settled' ? 'badge-success' : 'badge-warning';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${ins ? ins.name : set.insurerId}</strong></td>
      <td><span style="font-size:0.7rem; color:var(--text-muted);">${set.period}</span></td>
      <td>QAR ${set.gross.toLocaleString()}</td>
      <td style="color:var(--accent); font-weight:600;">-QAR ${set.comm.toLocaleString()}</td>
      <td><strong>QAR ${set.net.toLocaleString()}</strong></td>
      <td><span class="badge ${stateBadge}">${set.state}</span></td>
      <td style="text-align:right;">
        ${set.state === 'Pending' ? `
          <div style="display:flex; justify-content:flex-end; gap:6px;">
            <button class="btn btn-secondary" style="font-size:0.7rem; padding:4px 8px;" onclick="uploadSettlementReceipt('${set.insurerId}')" ${!userHasWrite ? 'disabled' : ''}>Upload Receipt</button>
            <button class="btn btn-primary" style="font-size:0.7rem; padding:4px 8px; background:var(--bg-sidebar);" onclick="clearWireSettlement('${set.insurerId}')" ${!userHasWrite ? 'disabled' : ''}>Clear ACH Wire</button>
          </div>
        ` : `
          <span style="font-size:0.7rem; font-weight:700; color:var(--text-muted);">Cleared</span>
        `}
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function uploadSettlementReceipt(insurerId) {
  const uploader = document.createElement('input');
  uploader.type = 'file';
  uploader.accept = '.pdf, image/*';
  uploader.onchange = () => {
    if (uploader.files.length > 0) {
      createToast('Receipt Uploaded', `Document ${uploader.files[0].name} attached to cycle records.`, 'success');
      logAuditEvent(getCurrentUser(), 'Create', 'Reconciliation', insurerId, `Uploaded electronic settlement receipt: ${uploader.files[0].name}`);
    }
  };
  uploader.click();
}

function clearWireSettlement(insurerId) {
  const set = VFQ_STATE.settlements.find(s => s.insurerId === insurerId);
  const insName = VFQ_STATE.insurers.find(i => i.id === insurerId)?.name || insurerId;

  if (!set) return;

  const confirmWire = confirm(`Dispatch electronic bank wire transfer of QAR ${set.net.toLocaleString()} to settlement vault of ${insName}?`);
  if (!confirmWire) return;

  set.state = 'Settled';
  createToast('Remittance Released', `Instructed QIB wire gateway clearance.`, 'success');
  logAuditEvent(getCurrentUser(), 'Update', 'Reconciliation', insurerId, `Released electronic wire transfer remittance net clearing of QAR ${set.net}`);
  
  renderSettlementsLedger();
}

function exportReconLedger() {
  createToast('Report Generated', 'Reconciliation ledger sheet downloaded.', 'success');
}

// ==========================================
// 15. MODULE: FRAUD REVIEW QUEUE
// ==========================================
function renderFraudQueue() {
  const tableBody = document.getElementById('fraud-table-body');
  if (!tableBody) return;

  const statusVal = document.getElementById('filter-fraud-status').value;
  const scoreVal = document.getElementById('filter-fraud-score').value;

  tableBody.innerHTML = '';

  const filtered = VFQ_STATE.fraudQueue.filter(f => {
    const matchesStatus = statusVal === 'All' || f.status === statusVal;
    
    let matchesScore = true;
    if (scoreVal === 'Critical') matchesScore = f.score >= 85;
    if (scoreVal === 'Warning') matchesScore = f.score >= 50 && f.score < 85;
    if (scoreVal === 'Low') matchesScore = f.score < 50;

    return matchesStatus && matchesScore;
  });

  filtered.forEach(f => {
    const row = document.createElement('tr');
    if (VFQ_STATE.selectedFraudId === f.id) {
      row.className = 'selected';
    }

    row.onclick = () => {
      VFQ_STATE.selectedFraudId = f.id;
      renderFraudQueue();
      openFraudDetailPane(f.id);
    };

    let scoreColor = 'var(--success)';
    if (f.score >= 50 && f.score < 85) scoreColor = 'var(--warning)';
    if (f.score >= 85) scoreColor = 'var(--danger)';

    let stateClass = 'badge-success';
    if (f.status === 'Pending Review') stateClass = 'badge-danger';
    if (f.status === 'Under Review') stateClass = 'badge-warning';
    if (f.status === 'Escalated') stateClass = 'badge-pulse badge-danger';

    row.innerHTML = `
      <td><span style="font-family:monospace; font-weight:700;">${f.id}</span></td>
      <td>
        <strong>${f.name}</strong>
        <div style="font-size:0.65rem; color:var(--text-muted);">${f.phone}</div>
      </td>
      <td><span style="font-size:0.9rem; font-weight:800; color:${scoreColor}; font-family:var(--font-display);">${f.score}</span></td>
      <td><span style="font-weight:600;">${f.reason}</span></td>
      <td><span style="font-size:0.7rem; color:var(--text-muted);">${f.date}</span></td>
      <td><span class="badge ${stateClass}">${f.status}</span></td>
      <td><span style="font-size:0.75rem;">${f.analyst}</span></td>
    `;
    tableBody.appendChild(row);
  });

  if (VFQ_STATE.selectedFraudId) {
    openFraudDetailPane(VFQ_STATE.selectedFraudId);
  } else {
    document.getElementById('fraud-split-workspace').classList.remove('detail-open');
  }
}

function openFraudDetailPane(caseId) {
  const f = VFQ_STATE.fraudQueue.find(caseItem => caseItem.id === caseId);
  const panel = document.getElementById('fraud-detail-panel');
  const workspace = document.getElementById('fraud-split-workspace');

  if (!f || !panel) return;

  workspace.classList.add('detail-open');

  const userHasWrite = hasWritePrivilege('fraud-queue');

  let scoreColor = 'var(--success)';
  if (f.score >= 50 && f.score < 85) scoreColor = 'var(--warning)';
  if (f.score >= 85) scoreColor = 'var(--danger)';

  panel.innerHTML = `
    <div class="detail-panel-header">
      <span class="detail-panel-title">Inspection: ${f.id}</span>
      <button class="btn btn-secondary btn-icon" onclick="closeDetailPanel('fraud-split-workspace')" style="border:none;">
        <i data-lucide="x"></i>
      </button>
    </div>
    
    <div class="detail-panel-body">
      <div class="telemetry-row" style="margin-bottom:12px;">
        <div class="telemetry-item">
          <span class="telemetry-lbl">Risk Score Assessment</span>
          <div class="telemetry-val" style="color:${scoreColor}; font-size:1.1rem;">${f.score}/100</div>
        </div>
        <div class="telemetry-item">
          <span class="telemetry-lbl">Case Status</span>
          <div class="telemetry-val">${f.status}</div>
        </div>
      </div>

      <div class="form-group">
        <label>Proposer Profile Details</label>
        <div style="background:#F8FAFC; border:1px solid var(--border); padding:8px; border-radius:var(--radius-md); font-size:0.75rem;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span style="color:var(--text-muted);">Name:</span><strong>${f.name}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span style="color:var(--text-muted);">IP Location:</span><strong>${f.ipLoc}</strong>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span style="color:var(--text-muted);">Card Origin:</span><strong>${f.cardCountry}</strong>
          </div>
        </div>
      </div>

      <div class="form-group">
        <label>Risk Engine Warning Analysis</label>
        <div style="background:var(--danger-light); color:#7F1D1D; border:1px solid #FECACA; padding:8px; border-radius:var(--radius-md); font-size:0.75rem; line-height:1.3;">
          <strong>${f.reason}</strong>
          <p style="margin-top:4px; font-size:0.7rem; color:#991B1B;">${f.details}</p>
        </div>
      </div>

      <div class="form-group" style="margin-top:16px; border-top:1px solid var(--border); padding-top:12px; display:flex; flex-direction:column; gap:6px;">
        <label>Intervention Actions</label>
        <button class="btn btn-primary" onclick="resolveFraudCase('${f.id}', 'Cleared')" ${!userHasWrite || f.status === 'Cleared' ? 'disabled' : ''}>
          <i data-lucide="shield-check"></i> Clear Alert & Issue Contract
        </button>
        <button class="btn btn-secondary" onclick="resolveFraudCase('${f.id}', 'Under Review')" ${!userHasWrite || f.status === 'Under Review' || f.status === 'Cleared' ? 'disabled' : ''}>
          <i data-lucide="eye"></i> Assign under Investigation
        </button>
        <button class="btn btn-danger" onclick="resolveFraudCase('${f.id}', 'Block Customer')" ${!userHasWrite ? 'disabled' : ''}>
          <i data-lucide="slash"></i> Blacklist card BIN & customer
        </button>
      </div>
    </div>
  `;
  refreshIcons();
}

function resolveFraudCase(caseId, action) {
  const f = VFQ_STATE.fraudQueue.find(caseItem => caseItem.id === caseId);
  if (!f) return;

  const reviewer = getCurrentUser();

  if (action === 'Block Customer') {
    const confirmBlock = confirm(`Block checkout card BIN and name ${f.name} on regulatory blacklists?`);
    if (!confirmBlock) return;
    
    f.status = 'Escalated';
    f.analyst = reviewer;
    createToast('Client Blocked', 'Customer BIN blacklisted.', 'danger');
    logAuditEvent(reviewer, 'Suspend', 'Fraud Queue', f.id, `Blacklisted transaction details. Case escalated to compliance desk.`);
  } else {
    f.status = action;
    f.analyst = reviewer;
    createToast('Case Action Saved', `Threat status set to ${action}.`, 'success');
    logAuditEvent(reviewer, 'Update', 'Fraud Queue', f.id, `Manual analyst override: marked case state as ${action}`);
  }

  renderFraudQueue();
}

// ==========================================
// 16. MODULE: FRAUD THREAT GATE RULES
// ==========================================
function renderFraudRules() {
  const container = document.getElementById('fraud-rules-container');
  if (!container) return;

  container.innerHTML = '';

  const userHasWrite = hasWritePrivilege('fraud-rules');

  VFQ_STATE.fraudRules.forEach(rule => {
    const card = document.createElement('div');
    card.className = 'switch-group';
    card.style.alignItems = 'start';
    card.style.padding = '10px';

    card.innerHTML = `
      <div class="switch-group-label" style="max-width: 80%;">
        <span style="font-size:0.75rem; font-weight:700;">${rule.name}</span>
        <span style="font-size:0.7rem; color:var(--text-secondary); margin:2px 0 4px;">${rule.desc}</span>
        <div style="font-size:0.65rem; color:var(--text-muted); font-family:monospace; background:#F1F5F9; display:inline-block; padding:1px 4px; border-radius:3px;">
          Parameter Threshold: ${rule.limit}
        </div>
      </div>
      <label class="switch">
        <input type="checkbox" id="gate-rule-${rule.id}" ${rule.enabled ? 'checked' : ''} ${!userHasWrite ? 'disabled' : ''}>
        <span class="slider"></span>
      </label>
    `;
    container.appendChild(card);
  });
}

function saveThreatRules() {
  VFQ_STATE.fraudRules.forEach(rule => {
    const cb = document.getElementById(`gate-rule-${rule.id}`);
    if (cb) {
      rule.enabled = cb.checked;
    }
  });

  createToast('Threat Rules Deployed', 'Rules updated across real-time transaction nodes.', 'success');
  logAuditEvent(getCurrentUser(), 'Update', 'Fraud Queue', 'Security Gate Rules', 'Redefined automated underwriting blacklist gate parameters');
}

// ==========================================
// 17. SYSTEM UTILITIES & OVERLAYS
// ==========================================
function closeDetailPanel(workspaceId) {
  document.getElementById(workspaceId).classList.remove('detail-open');
  
  if (workspaceId === 'products-split-workspace') VFQ_STATE.selectedProductId = null;
  if (workspaceId === 'insurers-split-workspace') VFQ_STATE.selectedInsurerId = null;
  if (workspaceId === 'fraud-split-workspace') VFQ_STATE.selectedFraudId = null;

  // Refresh lists to clear selected highlights
  hydrateViewModule(VFQ_STATE.activeView);
}

function openAppDrawer() {
  document.getElementById('rightDrawer').classList.add('active');
  document.getElementById('drawerOverlay').classList.add('active');
  refreshIcons();
}

function closeAppDrawer() {
  document.getElementById('rightDrawer').classList.remove('active');
  document.getElementById('drawerOverlay').classList.remove('active');
}

function createToast(title, desc, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  let iconName = 'check-circle';
  if (type === 'danger') iconName = 'alert-triangle';
  if (type === 'warning') iconName = 'alert-circle';
  if (type === 'info') iconName = 'info';

  toast.innerHTML = `
    <i data-lucide="${iconName}"></i>
    <div class="toast-content">
      <span class="toast-title">${title}</span>
      <span class="toast-desc">${desc}</span>
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()"><i data-lucide="x"></i></button>
  `;
  container.appendChild(toast);
  refreshIcons();

  // Self destruct toast after 4s
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

function logAuditEvent(actor, action, module, entity, details) {
  const log = {
    timestamp: new Date().toISOString(),
    user: actor,
    role: VFQ_STATE.activeRole,
    action: action,
    module: module,
    entity: entity,
    ip: '10.23.' + Math.floor(Math.random() * 200 + 10) + '.' + Math.floor(Math.random() * 250),
    details: details
  };
  
  VFQ_STATE.auditLogs.push(log);
}

function getCurrentUser() {
  const nameEl = document.getElementById('user-display-name');
  return nameEl ? nameEl.textContent : 'Platform Admin';
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}
