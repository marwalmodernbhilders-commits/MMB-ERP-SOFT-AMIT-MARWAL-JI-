window.va = window.va || function () {
  (window.vaq = window.vaq || []).push(arguments);
};

const $ = id => document.getElementById(id);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const recordKinds = [
  'Clients', 'Projects', 'Sites', 'Payments', 'Expenses', 'Invoices',
  'Quotations', 'Tasks', 'Site Visits', 'Materials', 'Employees',
  'Labour', 'Contractors', 'Suppliers', 'Purchases', 'Daily Progress',
  'Drawings'
];
const selectableRecordKinds = recordKinds.filter(kind => !['Clients', 'Sites'].includes(kind));

const navGroups = [
  {
    label: 'Workspace',
    items: [
      ['Dashboard', 'Dashboard', 'layout-dashboard'],
      ['Projects', 'Projects', 'folder-kanban']
    ]
  },
  {
    label: 'Finance',
    items: [
      ['Payments', 'Payments', 'wallet'],
      ['Expenses', 'Expenses', 'receipt'],
      ['Invoices', 'Invoices', 'file-text'],
      ['Quotations', 'Quotations', 'file-chart-column']
    ]
  },
  {
    label: 'Operations',
    items: [
      ['Tasks', 'Tasks', 'list-checks'],
      ['Site Visits', 'Site Visits', 'map-pin'],
      ['Materials', 'Materials', 'package'],
      ['Employees', 'Employees', 'user-round'],
      ['Labour', 'Labour', 'hard-hat'],
      ['Contractors', 'Contractors', 'users-round'],
      ['Suppliers', 'Suppliers', 'truck'],
      ['Purchases', 'Purchases', 'shopping-cart'],
      ['Daily Progress', 'Daily Progress', 'clipboard-check'],
      ['Drawings', 'Drawings', 'drawing']
    ]
  },
  {
    label: 'Insights',
    items: [
      ['Reports & analytics', 'Reports', 'chart'],
      ['Business assistant', 'Assistant', 'sparkles'],
      ['Notifications', 'Notifications', 'bell']
    ]
  },
  {
    label: 'System',
    items: [
      ['Settings', 'Settings', 'settings']
    ]
  }
];

const pageLabels = {
  Dashboard: 'Dashboard',
  Reports: 'Reports & analytics',
  Assistant: 'Business assistant',
  Notifications: 'Notifications',
  Settings: 'Settings'
};

const moduleDescriptions = {
  Clients: 'Build a clear view of the people and organizations behind every project.',
  Projects: 'Track commitments, delivery status and contract value across the portfolio.',
  Sites: 'Keep site locations and project relationships easy to find.',
  Payments: 'Monitor collections and cash movement from the business record.',
  Expenses: 'Review outgoing spend and keep operational costs visible.',
  Invoices: 'Track invoice status and outstanding receivables.',
  Quotations: 'Manage commercial proposals before they become active work.',
  Tasks: 'Turn site and office work into a visible operating rhythm.',
  'Site Visits': 'Keep inspections, meetings and field activity on schedule.',
  Materials: 'Centralize material records and procurement context.',
  Employees: 'Keep the internal team directory connected to the workspace.',
  Labour: 'Organize labour records and workforce activity.',
  Contractors: 'Maintain a working view of delivery partners.',
  Suppliers: 'Keep suppliers and purchasing relationships organized.',
  Purchases: 'Track purchase activity alongside project context.',
  'Daily Progress': 'Capture daily progress notes and delivery updates.',
  Drawings: 'Organize drawings and architecture-related records.'
};

const baseModuleDefinition = {
  icon: 'folder-kanban',
  action: 'Create record',
  statuses: ['Pending', 'Active', 'Completed', 'On Hold', 'Cancelled'],
  fields: ['name', 'date', 'status', 'notes'],
  relatedKinds: []
};

const moduleDefinitions = Object.fromEntries(recordKinds.map(kind => [kind, { ...baseModuleDefinition }]));

Object.assign(moduleDefinitions, {
  Clients: {
    icon: 'users', action: 'Add client', statuses: ['Active', 'Prospect', 'Inactive'],
    fields: ['name', 'date', 'status', 'notes'],
    relatedKinds: ['Projects', 'Quotations', 'Invoices', 'Payments']
  },
  Projects: {
    icon: 'folder-kanban', action: 'Add project', statuses: ['Planning', 'Active', 'On Hold', 'Completed', 'Cancelled'],
    fields: ['name', 'clientName', 'date', 'status', 'amount', 'notes'],
    relatedKinds: ['Tasks', 'Site Visits', 'Materials', 'Expenses', 'Invoices', 'Payments', 'Daily Progress', 'Drawings']
  },
  Sites: {
    icon: 'map-pin', action: 'Add site', statuses: ['Planning', 'Active', 'On Hold', 'Completed', 'Closed'],
    fields: ['name', 'project', 'date', 'status', 'notes'],
    relatedKinds: ['Projects', 'Site Visits', 'Tasks', 'Materials', 'Daily Progress', 'Drawings']
  },
  Payments: {
    icon: 'wallet', action: 'Record payment', statuses: ['Pending', 'Posted', 'Paid', 'Reconciled', 'Cancelled'],
    fields: ['name', 'project', 'invoice', 'amount', 'date', 'status', 'ref', 'notes'],
    relatedKinds: ['Projects', 'Invoices', 'Expenses']
  },
  Expenses: {
    icon: 'receipt', action: 'Record expense', statuses: ['Pending', 'Approved', 'Paid', 'Cancelled'],
    fields: ['name', 'project', 'amount', 'date', 'status', 'ref', 'notes'],
    relatedKinds: ['Projects', 'Purchases', 'Payments']
  },
  Invoices: {
    icon: 'file-text', action: 'Create invoice', statuses: ['Draft', 'Pending', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled'],
    fields: ['name', 'project', 'amount', 'date', 'due_date', 'status', 'ref', 'notes'],
    relatedKinds: ['Projects', 'Payments', 'Quotations']
  },
  Quotations: {
    icon: 'file-chart-column', action: 'Create quotation', statuses: ['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'],
    fields: ['name', 'project', 'amount', 'date', 'status', 'ref', 'notes'],
    relatedKinds: ['Projects', 'Invoices']
  },
  Tasks: {
    icon: 'list-checks', action: 'Add task', statuses: ['Backlog', 'Pending', 'In Progress', 'Completed', 'Blocked', 'Cancelled'],
    fields: ['name', 'project', 'date', 'status', 'notes'],
    relatedKinds: ['Projects', 'Site Visits', 'Daily Progress']
  },
  'Site Visits': {
    icon: 'map-pin', action: 'Schedule visit', statuses: ['Scheduled', 'Completed', 'Rescheduled', 'Cancelled'],
    fields: ['name', 'project', 'date', 'status', 'notes'],
    relatedKinds: ['Projects', 'Tasks']
  },
  Materials: {
    icon: 'package', action: 'Add material', statuses: ['Requested', 'Ordered', 'Received', 'Used', 'Returned'],
    fields: ['name', 'project', 'amount', 'date', 'status', 'notes'],
    relatedKinds: ['Projects', 'Suppliers', 'Purchases']
  },
  Employees: {
    icon: 'user-round', action: 'Add employee', statuses: ['Active', 'On Leave', 'Inactive'],
    fields: ['name', 'date', 'status', 'notes'],
    relatedKinds: ['Tasks', 'Daily Progress']
  },
  Labour: {
    icon: 'hard-hat', action: 'Add labour record', statuses: ['Active', 'Inactive', 'Completed'],
    fields: ['name', 'project', 'amount', 'date', 'status', 'notes'],
    relatedKinds: ['Projects', 'Daily Progress']
  },
  Contractors: {
    icon: 'users-round', action: 'Add contractor', statuses: ['Active', 'On Hold', 'Inactive'],
    fields: ['name', 'project', 'amount', 'date', 'status', 'notes'],
    relatedKinds: ['Projects', 'Purchases', 'Payments']
  },
  Suppliers: {
    icon: 'truck', action: 'Add supplier', statuses: ['Active', 'Inactive', 'Blocked'],
    fields: ['name', 'date', 'status', 'notes'],
    relatedKinds: ['Materials', 'Purchases']
  },
  Purchases: {
    icon: 'shopping-cart', action: 'Create purchase', statuses: ['Draft', 'Ordered', 'Received', 'Cancelled'],
    fields: ['name', 'project', 'amount', 'date', 'status', 'ref', 'notes'],
    relatedKinds: ['Projects', 'Suppliers', 'Materials', 'Expenses']
  },
  'Daily Progress': {
    icon: 'clipboard-check', action: 'Add daily update', statuses: ['Draft', 'Submitted', 'Approved', 'Needs Review'],
    fields: ['name', 'project', 'date', 'status', 'notes'],
    relatedKinds: ['Projects', 'Tasks', 'Materials', 'Drawings']
  },
  Drawings: {
    icon: 'drawing', action: 'Add drawing', statuses: ['Draft', 'In Review', 'Approved', 'Archived'],
    fields: ['name', 'project', 'date', 'status', 'ref', 'notes', 'drawingImages'],
    relatedKinds: ['Projects', 'Daily Progress']
  }
});

const iconPaths = {
  'panel-left': '<rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M9 4v16"></path>',
  'chevron-down': '<path d="m6 9 6 6 6-6"></path>',
  'chevron-right': '<path d="m9 18 6-6-6-6"></path>',
  'chevron-left': '<path d="m15 18-6-6 6-6"></path>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"></path>',
  search: '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"></path>',
  plus: '<path d="M12 5v14M5 12h14"></path>',
  sun: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"></path>',
  moon: '<path d="M20.5 14.4A8.5 8.5 0 0 1 9.6 3.5 8.5 8.5 0 1 0 20.5 14.4Z"></path>',
  settings: '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"></path><path d="m19.4 15 .1.1a2 2 0 0 1-2.8 2.8l-.1-.1a2 2 0 0 0-3.4 1.4v.2a2 2 0 0 1-4 0v-.2a2 2 0 0 0-3.4-1.4l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1A2 2 0 0 0 3.6 12a2 2 0 0 0-1.4-3.4h-.2a2 2 0 0 1 0-4h.2A2 2 0 0 0 3.6 1.2l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1A2 2 0 0 0 9.8 0h.2a2 2 0 0 1 4 0h.2a2 2 0 0 0 3.4 1.4l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1A2 2 0 0 0 21 7.6v.2a2 2 0 0 1 0 4h-.2a2 2 0 0 0-1.4 3.2Z" transform="translate(-.5 4) scale(.7)"></path>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"></path>',
  x: '<path d="m6 6 12 12M18 6 6 18"></path>',
  check: '<path d="m5 12 4 4L19 6"></path>',
  'trash-2': '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"></path>',
  'life-buoy': '<circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="3"></circle><path d="m5.6 5.6 4.3 4.3M14.1 14.1l4.3 4.3M18.4 5.6l-4.3 4.3M9.9 14.1l-4.3 4.3"></path>',
  'layout-dashboard': '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>',
  'users-round': '<path d="M18 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>',
  'folder-kanban': '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"></path><path d="M8 11v5M12 11v3M16 11v6"></path>',
  'map-pin': '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2.5"></circle>',
  wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v10a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V6"></path><path d="M16 14h.01"></path>',
  receipt: '<path d="M4 2v20l3-2 3 2 3-2 3 2 4-2V2l-4 2-3-2-3 2-3-2Z"></path><path d="M8 9h8M8 13h6"></path>',
  'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"></path><path d="M14 2v6h6M8 13h8M8 17h6"></path>',
  'file-chart-column': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"></path><path d="M14 2v6h6M8 17v-3M12 17v-6M16 17v-2"></path>',
  'list-checks': '<path d="m3 6 2 2 4-4M3 12l2 2 4-4M3 18l2 2 4-4M13 7h8M13 13h8M13 19h8"></path>',
  package: '<path d="m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="M3.3 7 12 12l8.7-5M12 22V12"></path>',
  'user-round': '<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>',
  'hard-hat': '<path d="M2 18h20M4 18a8 8 0 0 1 16 0M6 13V9a6 6 0 0 1 12 0v4M12 3v3"></path>',
  truck: '<path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"></path><circle cx="7" cy="19" r="2"></circle><circle cx="18" cy="19" r="2"></circle>',
  'shopping-cart': '<circle cx="9" cy="20" r="1"></circle><circle cx="19" cy="20" r="1"></circle><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6"></path>',
  'clipboard-check': '<rect x="5" y="4" width="14" height="17" rx="2"></rect><path d="M9 4V2h6v2M8 13l2 2 5-5"></path>',
  drawing: '<path d="M4 19 19 4M6 5h13v13M4 19h13V6"></path><path d="m4 4 3 3M14 14l5 5"></path>',
  chart: '<path d="M4 19V5M4 19h17"></path><path d="m7 15 3-4 3 2 5-7"></path>',
  sparkles: '<path d="m12 3-1.1 3.4L7.5 8l3.4 1.1L12 12.5l1.1-3.4L16.5 8l-3.4-1.1ZM19 13l-.7 2.3-2.3.7 2.3.7.7 2.3.7-2.3 2.3-.7-2.3-.7ZM5 14l-.6 1.9-1.9.6 1.9.6.6 1.9.6-1.9 1.9-.6-1.9-.6Z"></path>',
  activity: '<path d="M3 12h4l2-8 4 16 2-8h6"></path>',
  clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
  'alert-triangle': '<path d="m10.3 3.3-8 14A2 2 0 0 0 4 20h16a2 2 0 0 0 1.7-2.7l-8-14a2 2 0 0 0-3.4 0Z"></path><path d="M12 9v4M12 17h.01"></path>',
  info: '<circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"></path><circle cx="12" cy="12" r="2.5"></circle>',
  pencil: '<path d="m4 16-.8 4.8L8 20l11-11-4-4Z"></path><path d="m13.5 6.5 4 4"></path>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"></path>',
  filter: '<path d="M4 5h16M7 12h10M10 19h4"></path>',
  columns: '<rect x="4" y="4" width="6" height="16" rx="1"></rect><rect x="14" y="4" width="6" height="16" rx="1"></rect>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.7-4L3 10M4 4v6h6M4 13a8 8 0 0 0 14.7 4L21 14M20 20v-6h-6"></path>',
  target: '<circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1"></circle>',
  bot: '<rect x="4" y="7" width="16" height="12" rx="3"></rect><path d="M12 3v4M8 12h.01M16 12h.01M8 16h8"></path>',
  brain: '<path d="M9.5 4.5a3 3 0 0 0-5.3 2A3.5 3.5 0 0 0 5 13a3 3 0 0 0 4.5 3M14.5 4.5a3 3 0 0 1 5.3 2A3.5 3.5 0 0 1 19 13a3 3 0 0 1-4.5 3M9 5v14M15 5v14M9 9h6M9 14h6"></path>',
  'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"></path>',
  'arrow-down-right': '<path d="m7 7 10 10M17 7v10H7"></path>',
  grip: '<circle cx="9" cy="5" r="1"></circle><circle cx="15" cy="5" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="19" r="1"></circle><circle cx="15" cy="19" r="1"></circle>',
  'circle-check': '<circle cx="12" cy="12" r="9"></circle><path d="m8 12 2.5 2.5L16 9"></path>',
  'building-2': '<path d="M4 21V5l8-3 8 3v16M4 10h16M8 7h1M15 7h1M8 14h1M15 14h1M8 18h1M15 18h1"></path>'
  ,calendar: '<rect x="3" y="4" width="18" height="17" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path>'
};

const state = {
  all: [],
  current: 'Dashboard',
  query: '',
  tableQuery: '',
  status: '',
  from: '',
  to: '',
  sort: savedOrder('records:Dashboard').length ? 'manual' : 'id',
  direction: 'desc',
  page: 1,
  pageSize: 8,
  chartRange: localStorage.getItem('chartRange') || '6m',
  detailId: null,
  reportFrom: '',
  reportTo: '',
  reportClientKey: '',
  columns: loadColumns(),
  commandIndex: 0
};

let dataRequestSequence = 0;

const moneyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

const compactFormatter = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 1
});

function loadColumns() {
  try {
    const saved = JSON.parse(localStorage.getItem('recordColumns') || 'null');
    if (Array.isArray(saved) && saved.includes('name')) return saved;
  } catch {}
  return ['ref', 'kind', 'name', 'amount', 'date', 'status', 'actions'];
}

function savedOrder(key) {
  try {
    const saved = JSON.parse(localStorage.getItem('itemOrder:' + key) || '[]');
    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
}

function storeOrder(key, ids) {
  localStorage.setItem('itemOrder:' + key, JSON.stringify(ids));
}

function stableSortableId(item, index) {
  return item.dataset.sortId ||
    item.querySelector('.panel-heading h2')?.textContent.trim() ||
    item.querySelector('.settings-card h2')?.textContent.trim() ||
    item.querySelector('.insight-card h3')?.textContent.trim() ||
    item.querySelector('.action-copy strong')?.textContent.trim() ||
    item.dataset.metricKind ||
    item.dataset.connectedKind ||
    item.dataset.portfolioStatus ||
    item.dataset.expenseId ||
    item.querySelector('.notification-item strong')?.textContent.trim() ||
    item.querySelector('.metric-card-head > span')?.textContent.trim() ||
    item.querySelector('.summary-tile > span:not(.summary-tile-icon)')?.textContent.trim() ||
    item.querySelector('.connection-copy strong')?.textContent.trim() ||
    item.textContent.trim().slice(0, 60) ||
    'item-' + index;
}

function moveSortableItem(item, target, clientX, clientY) {
  if (!item || !target || item === target || item.parentElement !== target.parentElement) return;
  const bounds = target.getBoundingClientRect();
  const layout = getComputedStyle(target.parentElement);
  const horizontal = item.tagName !== 'TR' && (
    (layout.display === 'flex' && layout.flexDirection === 'row') ||
    (layout.display === 'grid' && layout.gridTemplateColumns.split(' ').length > 1)
  );
  const placeAfter = horizontal
    ? clientX > bounds.left + bounds.width / 2
    : clientY > bounds.top + bounds.height / 2;
  target.parentElement.insertBefore(item, placeAfter ? target.nextSibling : target);
}

function persistSortableOrder(list) {
  const visibleIds = Array.from(list.children).map(item => item.dataset.sortId).filter(Boolean);
  const visibleSet = new Set(visibleIds);
  const sourceIds = (list.dataset.sortSource || '').split(',').filter(Boolean);
  let nextVisible = 0;
  const order = sourceIds.length
    ? sourceIds.map(id => visibleSet.has(id) ? visibleIds[nextVisible++] : id).concat(visibleIds.slice(nextVisible))
    : visibleIds;
  storeOrder(list.dataset.sortList, order);
  if (list.dataset.sortList.startsWith('records:')) {
    state.sort = 'manual';
    const sortControl = $('appView').querySelector('[data-table-sort]');
    if (sortControl) sortControl.value = 'manual';
  }
}

function enableReordering(root, scope = state.current) {
  if (!root) return;
  const selectors = [
    '.kpi-grid', '.module-summary', '.dashboard-grid', '.dashboard-grid-wide',
    '.connection-grid', '.insight-grid', '.action-list', '.portfolio-list',
    '.activity-list', '.notification-list', '.settings-grid', '.insight-list',
    '#recordsTableSlot tbody', '.ledger-table tbody'
  ];
  selectors.forEach(selector => {
    $$(selector, root).forEach((list, listIndex) => {
      const children = Array.from(list.children).filter(item =>
        !item.matches('.empty-state, .drawing-image-empty, .drawing-image-error')
      );
      if (children.length < 2) return;
      const isRecordTable = selector === '#recordsTableSlot tbody';
      const kind = isRecordTable ? 'records:' + scope : 'cards:' + scope + ':' + selector + ':' + listIndex;
      list.dataset.sortList = kind;
      if (isRecordTable && !list.dataset.sortSource) {
        const recordRows = scope === 'Dashboard'
          ? state.all.filter(row => selectableRecordKinds.includes(row.kind))
          : recordKindRows(scope);
        const baseIds = recordRows.slice().sort((left, right) => right.id - left.id).map(row => String(row.id));
        const existingOrder = savedOrder(kind);
        list.dataset.sortSource = [...existingOrder.filter(id => baseIds.includes(id)), ...baseIds.filter(id => !existingOrder.includes(id))].join(',');
      }

      children.forEach((item, index) => {
        item.dataset.sortId = isRecordTable
          ? item.dataset.sortId || item.querySelector('[data-view-id]')?.dataset.viewId || item.querySelector('[data-edit-id]')?.dataset.editId || item.querySelector('[data-delete-id]')?.dataset.deleteId || ''
          : stableSortableId(item, index);
        if (!item.dataset.sortId) return;
        item.dataset.sortableItem = 'true';
        item.draggable = false;
        if (!item.querySelector('[data-drag-handle]')) {
          if (item.tagName === 'TR') {
            const firstCell = item.querySelector('td');
            if (firstCell) {
              const handle = document.createElement('button');
              handle.className = 'drag-handle table-drag-handle';
              handle.type = 'button';
              handle.dataset.dragHandle = 'true';
              handle.setAttribute('aria-label', 'Drag to reorder record');
              handle.title = 'Drag to reorder';
              handle.innerHTML = icon('grip');
              firstCell.prepend(handle);
            }
          } else {
            const handle = document.createElement('span');
            handle.className = 'drag-handle';
            handle.dataset.dragHandle = 'true';
            handle.setAttribute('aria-hidden', 'true');
            handle.innerHTML = icon('grip');
            const slot = item.matches('.metric-card')
              ? item.querySelector('.metric-card-head')
              : item.querySelector('.panel-header') || item;
            slot.append(handle);
          }
        }
      });

      const order = savedOrder(kind);
      if (order.length && (!isRecordTable || state.sort === 'manual')) {
        children.sort((left, right) => {
          const a = order.indexOf(left.dataset.sortId);
          const b = order.indexOf(right.dataset.sortId);
          return (a < 0 ? Number.MAX_SAFE_INTEGER : a) - (b < 0 ? Number.MAX_SAFE_INTEGER : b);
        }).forEach(item => list.append(item));
      }
    });
  });
}

let activePointerSort = null;
let suppressSortedClickUntil = 0;

function finishSortableMove(list) {
  if (!list) return;
  persistSortableOrder(list);
  suppressSortedClickUntil = Date.now() + 500;
  if (list.dataset.sortList.startsWith('records:') && $('recordsTableSlot')) {
    renderRecordsTable($('recordsTableSlot'), state.current);
    renderDetail();
  }
}

function initializeReordering() {
  document.addEventListener('pointerdown', event => {
    const handle = event.target.closest('[data-drag-handle]');
    const item = handle?.closest('[data-sortable-item]');
    if (!item) return;
    activePointerSort = {
      item,
      list: item.parentElement,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false
    };
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  document.addEventListener('pointermove', event => {
    if (!activePointerSort || activePointerSort.pointerId !== event.pointerId) return;
    if (!activePointerSort.moved && Math.hypot(event.clientX - activePointerSort.startX, event.clientY - activePointerSort.startY) < 6) return;
    activePointerSort.moved = true;
    if (event.clientY < 48) window.scrollBy(0, -18);
    else if (event.clientY > window.innerHeight - 48) window.scrollBy(0, 18);
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-sortable-item]');
    event.preventDefault();
    activePointerSort.item.classList.add('is-dragging');
    if (target && target.parentElement === activePointerSort.list) {
      moveSortableItem(activePointerSort.item, target, event.clientX, event.clientY);
    }
  });
  const endPointerSort = event => {
    if (!activePointerSort || activePointerSort.pointerId !== event.pointerId) return;
    const { item, list, moved } = activePointerSort;
    item.classList.remove('is-dragging');
    activePointerSort = null;
    if (moved) finishSortableMove(list);
  };
  document.addEventListener('pointerup', endPointerSort);
  document.addEventListener('pointercancel', endPointerSort);
  document.addEventListener('keydown', event => {
    const handle = event.target.closest('[data-drag-handle]');
    if (!handle || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const item = handle.closest('[data-sortable-item]');
    const adjacent = event.key === 'ArrowUp' ? item?.previousElementSibling : item?.nextElementSibling;
    if (!item || !adjacent) return;
    event.preventDefault();
    item.parentElement.insertBefore(item, event.key === 'ArrowUp' ? adjacent : adjacent.nextSibling);
    finishSortableMove(item.parentElement);
    item.querySelector('[data-drag-handle]')?.focus();
  });
  document.addEventListener('click', event => {
    if (Date.now() >= suppressSortedClickUntil) return;
    if (!event.target.closest('[data-sortable-item]')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));
}

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    (iconPaths[name] || '<circle cx="12" cy="12" r="8"></circle>') + '</svg>';
}

function mountIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(node => {
    node.innerHTML = icon(node.dataset.icon);
  });
}

function money(paise) {
  return moneyFormatter.format((Number(paise) || 0) / 100);
}

function compactMoney(paise) {
  const value = (Number(paise) || 0) / 100;
  if (Math.abs(value) < 100000) return money(value * 100);
  return '₹' + compactFormatter.format(value);
}

function todayISO() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Calcutta' });
}

function dateFromISO(value) {
  return value ? new Date(value + 'T12:00:00') : null;
}

function isoFromDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Calcutta' });
}

function dateLabel(value, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  const date = dateFromISO(value);
  return date ? new Intl.DateTimeFormat('en-IN', options).format(date) : '—';
}

function monthLabel(value) {
  const date = value instanceof Date ? value : dateFromISO(value);
  return date ? new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date) : '';
}

function sumRows(rows) {
  return rows.reduce((total, row) => total + (Number(row.amount) || 0), 0);
}

function recordKindRows(kind) {
  return state.all.filter(row => row.kind === kind);
}

function statusClass(status) {
  return String(status || 'Pending').toLowerCase().replaceAll(' ', '-');
}

function singular(kind) {
  if (kind === 'Daily Progress') return 'daily update';
  if (kind === 'Site Visits') return 'site visit';
  if (kind === 'Invoices') return 'invoice';
  if (kind === 'Quotations') return 'quotation';
  return kind.endsWith('s') ? kind.slice(0, -1).toLowerCase() : kind.toLowerCase();
}

function getRecord(id) {
  return state.all.find(row => Number(row.id) === Number(id));
}

function projectClientName(row) {
  return row?.kind === 'Projects' ? getRecord(row.client)?.name || '' : '';
}

function moduleDefinition(kind) {
  return moduleDefinitions[kind] || baseModuleDefinition;
}

function relationFields(row) {
  return [row?.client, row?.project, row?.site, row?.invoice].filter(Boolean).map(Number);
}

function recordsShareConnection(left, right) {
  if (!left || !right || left.id === right.id) return false;
  const leftRefs = relationFields(left);
  const rightRefs = relationFields(right);
  return leftRefs.some(value => value === Number(right.id) || rightRefs.includes(value)) ||
    rightRefs.some(value => value === Number(left.id));
}

function relatedRecords(row) {
  return state.all
    .filter(other => selectableRecordKinds.includes(other.kind) && recordsShareConnection(row, other))
    .sort((left, right) => (right.date || '').localeCompare(left.date || '') || right.id - left.id);
}

function relationshipLabels(row) {
  return [
    ['client', 'Client'],
    ['project', 'Project'],
    ['site', 'Site'],
    ['invoice', 'Invoice']
  ].filter(([field]) => row?.[field]).map(([field, label]) => {
    const linked = getRecord(row[field]);
    return linked ? label + ': ' + linked.name : '';
  }).filter(Boolean);
}

function linkedCount(sourceKind, targetKind) {
  const sources = recordKindRows(sourceKind);
  return recordKindRows(targetKind).filter(target => sources.some(source => recordsShareConnection(source, target))).length;
}

function linkedAmount(kind, statusFilter = () => true) {
  return sumRows(recordKindRows(kind).filter(statusFilter));
}

function summaryTile(label, value, iconName, tone = 'blue', detail = '') {
  return { label, value: String(value), icon: iconName, tone, detail };
}

function moduleSummaryTiles(kind, rows) {
  const today = todayISO();
  const nextWeek = new Date(dateFromISO(today));
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekISO = isoFromDate(nextWeek);
  const overdueTasks = recordKindRows('Tasks').filter(row => row.date < today && !['Completed', 'Cancelled'].includes(row.status));
  const byStatus = status => rows.filter(row => row.status === status).length;

  switch (kind) {
    case 'Clients':
      return [
        summaryTile('Total clients', rows.length, 'users', 'blue', 'Workspace directory'),
        summaryTile('Active accounts', byStatus('Active'), 'circle-check', 'green', 'Relationship health'),
        summaryTile('Linked projects', linkedCount('Clients', 'Projects'), 'folder-kanban', 'gold', 'Auto-connected'),
        summaryTile('Open invoices', compactMoney(linkedAmount('Invoices', row => row.status !== 'Paid')), 'file-text', 'amber', 'Outstanding value')
      ];
    case 'Projects':
      return [
        summaryTile('Total projects', rows.length, 'folder-kanban', 'blue', 'Portfolio'),
        summaryTile('Active projects', byStatus('Active'), 'activity', 'green', 'In delivery'),
        summaryTile('Contract value', compactMoney(sumRows(rows)), 'building-2', 'gold', 'Recorded commitments'),
        summaryTile('Open tasks', linkedCount('Projects', 'Tasks'), 'list-checks', 'purple', 'Connected work items')
      ];
    case 'Sites':
      return [
        summaryTile('Total sites', rows.length, 'map-pin', 'blue', 'Locations'),
        summaryTile('Active sites', byStatus('Active'), 'activity', 'green', 'Currently operating'),
        summaryTile('Site visits', linkedCount('Sites', 'Site Visits'), 'calendar', 'gold', 'Auto-connected'),
        summaryTile('Materials', linkedCount('Sites', 'Materials'), 'package', 'purple', 'Tracked on sites')
      ];
    case 'Payments':
      return [
        summaryTile('Payment records', rows.length, 'wallet', 'blue', 'Collections ledger'),
        summaryTile('Posted value', compactMoney(linkedAmount('Payments', row => ['Posted', 'Paid', 'Reconciled'].includes(row.status))), 'circle-check', 'green', 'Confirmed cash'),
        summaryTile('Pending entries', byStatus('Pending'), 'clock', 'amber', 'Needs reconciliation'),
        summaryTile('Linked invoices', linkedCount('Payments', 'Invoices'), 'file-text', 'purple', 'Shared project context')
      ];
    case 'Expenses':
      return [
        summaryTile('Expense records', rows.length, 'receipt', 'blue', 'Cost ledger'),
        summaryTile('Recorded spend', compactMoney(sumRows(rows)), 'arrow-down-right', 'red', 'Total outgoing'),
        summaryTile('Pending review', byStatus('Pending'), 'clock', 'amber', 'Needs approval'),
        summaryTile('Linked projects', linkedCount('Expenses', 'Projects'), 'folder-kanban', 'purple', 'Auto-connected')
      ];
    case 'Invoices':
      return [
        summaryTile('Invoice records', rows.length, 'file-text', 'blue', 'Receivables'),
        summaryTile('Outstanding', compactMoney(sumRows(rows.filter(row => row.status !== 'Paid'))), 'alert-triangle', 'amber', 'Unpaid value'),
        summaryTile('Paid value', compactMoney(sumRows(rows.filter(row => row.status === 'Paid'))), 'circle-check', 'green', 'Collected'),
        summaryTile('Overdue', byStatus('Overdue'), 'clock', 'red', 'Requires follow-up')
      ];
    case 'Quotations':
      return [
        summaryTile('Quotation records', rows.length, 'file-chart-column', 'blue', 'Commercial pipeline'),
        summaryTile('Pipeline value', compactMoney(sumRows(rows.filter(row => !['Rejected', 'Expired'].includes(row.status)))), 'chart', 'gold', 'Open opportunities'),
        summaryTile('Accepted', byStatus('Accepted'), 'circle-check', 'green', 'Ready for conversion'),
        summaryTile('Awaiting response', byStatus('Sent'), 'clock', 'amber', 'Client follow-up')
      ];
    case 'Tasks':
      return [
        summaryTile('Total tasks', rows.length, 'list-checks', 'blue', 'Work queue'),
        summaryTile('Open tasks', rows.filter(row => !['Completed', 'Cancelled'].includes(row.status)).length, 'activity', 'amber', 'Needs action'),
        summaryTile('Overdue', overdueTasks.length, 'alert-triangle', 'red', 'Past due date'),
        summaryTile('Completed', byStatus('Completed'), 'circle-check', 'green', 'Closed work')
      ];
    case 'Site Visits':
      return [
        summaryTile('Scheduled visits', rows.filter(row => !['Completed', 'Cancelled'].includes(row.status)).length, 'calendar', 'blue', 'Upcoming field work'),
        summaryTile('Today', rows.filter(row => row.date === today).length, 'map-pin', 'gold', 'On today\'s route'),
        summaryTile('Next 7 days', rows.filter(row => row.date >= today && row.date <= nextWeekISO).length, 'clock', 'amber', 'Plan ahead'),
        summaryTile('Completed', byStatus('Completed'), 'circle-check', 'green', 'Visit history')
      ];
    case 'Materials':
      return [
        summaryTile('Material records', rows.length, 'package', 'blue', 'Material register'),
        summaryTile('Received', byStatus('Received'), 'circle-check', 'green', 'Available on site'),
        summaryTile('Ordered', byStatus('Ordered'), 'truck', 'amber', 'In transit'),
        summaryTile('Linked projects', linkedCount('Materials', 'Projects'), 'folder-kanban', 'purple', 'Auto-connected')
      ];
    case 'Employees':
      return [
        summaryTile('Team members', rows.length, 'user-round', 'blue', 'People directory'),
        summaryTile('Active', byStatus('Active'), 'circle-check', 'green', 'Available workforce'),
        summaryTile('On leave', byStatus('On Leave'), 'clock', 'amber', 'Temporarily away'),
        summaryTile('Linked tasks', linkedCount('Employees', 'Tasks'), 'list-checks', 'purple', 'Assigned work')
      ];
    case 'Labour':
      return [
        summaryTile('Labour records', rows.length, 'hard-hat', 'blue', 'Workforce ledger'),
        summaryTile('Active workforce', byStatus('Active'), 'activity', 'green', 'On current work'),
        summaryTile('Recorded value', compactMoney(sumRows(rows)), 'wallet', 'gold', 'Labour cost'),
        summaryTile('Linked sites', linkedCount('Labour', 'Sites'), 'map-pin', 'purple', 'Field allocation')
      ];
    case 'Contractors':
      return [
        summaryTile('Contractors', rows.length, 'users-round', 'blue', 'Partner directory'),
        summaryTile('Active partners', byStatus('Active'), 'circle-check', 'green', 'Currently engaged'),
        summaryTile('On hold', byStatus('On Hold'), 'clock', 'amber', 'Needs review'),
        summaryTile('Linked value', compactMoney(sumRows(rows)), 'wallet', 'gold', 'Recorded commitments')
      ];
    case 'Suppliers':
      return [
        summaryTile('Suppliers', rows.length, 'truck', 'blue', 'Vendor directory'),
        summaryTile('Active suppliers', byStatus('Active'), 'circle-check', 'green', 'Available vendors'),
        summaryTile('Purchases', linkedCount('Suppliers', 'Purchases'), 'shopping-cart', 'gold', 'Connected procurement'),
        summaryTile('Material records', linkedCount('Suppliers', 'Materials'), 'package', 'purple', 'Supply context')
      ];
    case 'Purchases':
      return [
        summaryTile('Purchase records', rows.length, 'shopping-cart', 'blue', 'Procurement ledger'),
        summaryTile('Purchase value', compactMoney(sumRows(rows)), 'wallet', 'gold', 'Recorded commitments'),
        summaryTile('Ordered', byStatus('Ordered'), 'clock', 'amber', 'Awaiting delivery'),
        summaryTile('Received', byStatus('Received'), 'circle-check', 'green', 'Completed receipts')
      ];
    case 'Daily Progress':
      return [
        summaryTile('Daily updates', rows.length, 'clipboard-check', 'blue', 'Field reporting'),
        summaryTile('Submitted', byStatus('Submitted'), 'clock', 'amber', 'Awaiting review'),
        summaryTile('Approved', byStatus('Approved'), 'circle-check', 'green', 'Accepted updates'),
        summaryTile('Linked projects', linkedCount('Daily Progress', 'Projects'), 'folder-kanban', 'purple', 'Auto-connected')
      ];
    case 'Drawings':
      return [
        summaryTile('Drawing records', rows.length, 'drawing', 'blue', 'Design register'),
        summaryTile('Approved', byStatus('Approved'), 'circle-check', 'green', 'Ready for use'),
        summaryTile('In review', byStatus('In Review'), 'clock', 'amber', 'Awaiting sign-off'),
        summaryTile('Linked projects', linkedCount('Drawings', 'Projects'), 'folder-kanban', 'purple', 'Auto-connected')
      ];
    default:
      return [
        summaryTile('Total records', rows.length, moduleDefinition(kind).icon, 'blue', 'Workspace records'),
        summaryTile('Recorded value', compactMoney(sumRows(rows)), 'wallet', 'gold', 'Actual amounts'),
        summaryTile('Pending status', byStatus('Pending'), 'clock', 'amber', 'Needs attention'),
        summaryTile('Linked records', moduleDefinition(kind).relatedKinds.reduce((total, linkedKind) => total + linkedCount(kind, linkedKind), 0), 'activity', 'purple', 'CRM connections')
      ];
  }
}

function moduleConnectionsMarkup(kind) {
  const definition = moduleDefinition(kind);
  const related = definition.relatedKinds || [];
  if (!related.length) return '';
  return '<section class="panel connected-panel">' +
    '<div class="panel-header"><div class="panel-heading"><span class="eyebrow">CONNECTED CRM</span><h2>One entry, connected everywhere</h2><p>Select a related workspace to see connected project context there.</p></div><span class="connection-badge">' + icon('activity') + 'Live links</span></div>' +
    '<div class="connection-grid">' + related.map(relatedKind => {
      const count = linkedCount(kind, relatedKind);
      const definition = moduleDefinition(relatedKind);
      return '<button class="connection-card" type="button" data-connected-kind="' + esc(relatedKind) + '">' +
        '<span class="connection-icon">' + icon(definition.icon) + '</span>' +
        '<span class="connection-copy"><strong>' + esc(relatedKind) + '</strong><small>' + count + ' linked record' + (count === 1 ? '' : 's') + '</small></span>' +
        '<span class="connection-count">' + count + '</span>' +
      '</button>';
    }).join('') + '</div></section>';
}

async function request(path, options = {}) {
  const response = await fetch('/api/' + path, {
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw Error(payload.error || 'The workspace request failed');
  return payload;
}

async function loadData() {
  const requestSequence = ++dataRequestSequence;
  const focusedFilter = [
    '[data-table-search]',
    '[data-table-status]',
    '[data-date-from]',
    '[data-date-to]',
    '[data-table-sort]'
  ].find(selector => document.activeElement?.matches(selector));
  const selectionStart = document.activeElement?.selectionStart;
  const selectionEnd = document.activeElement?.selectionEnd;
  try {
    const records = await request('records');
    if (requestSequence !== dataRequestSequence) return;
    state.all = records;
    updateNotificationBadge();
    render();
    if (focusedFilter) {
      const filter = document.querySelector(focusedFilter);
      filter?.focus({ preventScroll: true });
      if (selectionStart != null && typeof filter?.setSelectionRange === 'function') {
        filter.setSelectionRange(selectionStart, selectionEnd);
      }
    }
  } catch (error) {
    if (requestSequence !== dataRequestSequence) return;
    renderError(error.message);
  }
}

function renderError(message) {
  $('appView').innerHTML = '<section class="panel empty-state">' +
    '<span class="empty-icon">' + icon('alert-triangle') + '</span>' +
    '<strong>Workspace data could not be loaded</strong>' +
    '<p>' + esc(message) + '</p>' +
    '<button class="button button-primary" id="retryLoad">' + icon('refresh') + 'Retry connection</button>' +
    '</section>';
  $('retryLoad').onclick = loadData;
}

function renderNav() {
  $('nav').innerHTML = navGroups.map(group =>
    '<div class="nav-group">' +
      '<p class="nav-label">' + esc(group.label) + '</p>' +
      group.items.map(item =>
        '<button class="nav-item" type="button" data-view="' + esc(item[1]) + '">' +
          '<span data-icon="' + item[2] + '"></span><span>' + esc(item[0]) + '</span>' +
        '</button>'
      ).join('') +
    '</div>'
  ).join('');
  mountIcons($('nav'));
  $$('[data-view]', $('nav')).forEach(button => {
    button.addEventListener('click', () => navigate(button.dataset.view));
  });
}

function updateActiveNav() {
  $$('[data-view]', $('nav')).forEach(button => {
    button.classList.toggle('active', button.dataset.view === state.current);
  });
  $('breadcrumbCurrent').textContent = pageLabels[state.current] || state.current;
}

function navigate(view, options = {}) {
  state.current = view;
  state.page = 1;
  state.tableQuery = '';
  state.status = '';
  state.from = '';
  state.to = '';
  const recordView = view === 'Dashboard' ? 'Dashboard' : selectableRecordKinds.includes(view) ? view : '';
  state.sort = recordView && savedOrder('records:' + recordView).length ? 'manual' : 'id';
  state.direction = 'desc';
  state.detailId = options.detailId || null;
  if (options.query !== undefined) state.query = options.query;
  $('search').value = state.query;
  toggleMobileMenu(false);
  closeFloatingPanels();
  render();
}

function render() {
  updateActiveNav();
  if (state.current === 'Dashboard') return renderDashboard();
  if (selectableRecordKinds.includes(state.current)) return renderModule(state.current);
  if (state.current === 'Reports') return renderReports();
  if (state.current === 'Assistant') return renderAssistant();
  if (state.current === 'Notifications') return renderNotificationsPage();
  if (state.current === 'Settings') return renderSettings();
  renderDashboard();
}

function pageIntro(kicker, title, description, actions = '') {
  return '<div class="page-intro">' +
    '<div class="intro-copy"><span class="eyebrow">' + esc(kicker) + '</span>' +
    '<h1>' + esc(title) + '</h1>' +
    '<p>' + esc(description) + '</p></div>' +
    '<div class="intro-actions">' + actions + '</div>' +
    '</div>';
}

function buttonMarkup(label, id, kind = 'button-ghost', iconName = '') {
  return '<button class="button ' + kind + '" type="button" id="' + esc(id) + '">' +
    (iconName ? icon(iconName) : '') + esc(label) + '</button>';
}

function periodRange(range = '30d') {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date(end);
  if (range === '7d') start.setDate(start.getDate() - 6);
  else if (range === '30d') start.setDate(start.getDate() - 29);
  else if (range === '3m') {
    start.setDate(1);
    start.setMonth(start.getMonth() - 2);
  } else if (range === '6m') {
    start.setDate(1);
    start.setMonth(start.getMonth() - 5);
  } else {
    const month = start.getMonth();
    start.setMonth(month >= 3 ? 3 : -9);
    start.setDate(1);
  }
  return { start, end };
}

function rowsInPeriod(rows, range) {
  const bounds = periodRange(range);
  const start = isoFromDate(bounds.start);
  const end = isoFromDate(bounds.end);
  return rows.filter(row => row.date >= start && row.date <= end);
}

function trendMeta(calculator) {
  const currentBounds = periodRange('30d');
  const currentRows = state.all.filter(row => {
    const date = row.date;
    return date >= isoFromDate(currentBounds.start) && date <= isoFromDate(currentBounds.end);
  });
  const duration = Math.max(1, Math.round((currentBounds.end - currentBounds.start) / 86400000));
  const previousEnd = new Date(currentBounds.start);
  previousEnd.setDate(previousEnd.getDate() - 1);
  const previousStart = new Date(previousEnd);
  previousStart.setDate(previousStart.getDate() - duration);
  const previousRows = state.all.filter(row => {
    const date = row.date;
    return date >= isoFromDate(previousStart) && date <= isoFromDate(previousEnd);
  });
  const currentValue = calculator(currentRows);
  const previousValue = calculator(previousRows);
  if (!previousValue) {
    return { label: currentValue ? 'New activity' : 'No prior data', className: 'neutral', icon: 'activity' };
  }
  const percent = Math.round(((currentValue - previousValue) / Math.abs(previousValue)) * 100);
  const positive = percent >= 0;
  return {
    label: (positive ? '+' : '') + percent + '% vs prior',
    className: positive ? 'positive' : 'negative',
    icon: positive ? 'arrow-up-right' : 'arrow-down-right'
  };
}

function metricCard(spec) {
  const trend = trendMeta(spec.calculate);
  return '<button class="metric-card ' + spec.tone + ' clickable" type="button" data-metric-kind="' + esc(spec.kind) + '">' +
    '<span class="metric-card-head"><span>' + esc(spec.label) + '</span><span class="metric-icon">' + icon(spec.icon) + '</span></span>' +
    '<strong class="metric-card-value">' + esc(spec.format(spec.calculate(state.all))) + '</strong>' +
    '<span class="metric-card-footer"><span>' + esc(spec.footer) + '</span><span class="trend ' + trend.className + '">' + icon(trend.icon) + esc(trend.label) + '</span></span>' +
    '</button>';
}

function dashboardMetrics() {
  return [
    {
      label: 'Active projects',
      kind: 'Projects',
      icon: 'folder-kanban',
      tone: 'blue',
      footer: 'Portfolio status',
      calculate: rows => rows.filter(row => row.kind === 'Projects' && row.status === 'Active').length,
      format: value => String(value)
    },
    {
      label: 'Total contract value',
      kind: 'Projects',
      icon: 'building-2',
      tone: 'gold',
      footer: 'Project records',
      calculate: rows => sumRows(rows.filter(row => row.kind === 'Projects')),
      format: value => compactMoney(value)
    },
    {
      label: 'Total collections',
      kind: 'Payments',
      icon: 'wallet',
      tone: 'green',
      footer: 'Payment records',
      calculate: rows => sumRows(rows.filter(row => row.kind === 'Payments')),
      format: value => compactMoney(value)
    },
    {
      label: 'Total expenses',
      kind: 'Expenses',
      icon: 'receipt',
      tone: 'red',
      footer: 'Expense records',
      calculate: rows => sumRows(rows.filter(row => row.kind === 'Expenses')),
      format: value => compactMoney(value)
    },
    {
      label: 'Net cash movement',
      kind: 'Payments',
      icon: 'activity',
      tone: 'purple',
      footer: 'Collections less expenses',
      calculate: rows => sumRows(rows.filter(row => row.kind === 'Payments')) - sumRows(rows.filter(row => row.kind === 'Expenses')),
      format: value => compactMoney(value)
    },
    {
      label: 'Outstanding invoices',
      kind: 'Invoices',
      icon: 'file-text',
      tone: 'amber',
      footer: 'Unpaid invoice value',
      calculate: rows => sumRows(rows.filter(row => row.kind === 'Invoices' && row.status !== 'Paid')),
      format: value => compactMoney(value)
    }
  ];
}

function chartBuckets(range) {
  const bounds = periodRange(range);
  const buckets = [];
  if (range === '7d') {
    for (let index = 0; index < 7; index += 1) {
      const start = new Date(bounds.start);
      start.setDate(start.getDate() + index);
      const end = new Date(start);
      buckets.push({ start, end, label: start.toLocaleDateString('en-IN', { weekday: 'short' }) });
    }
    return buckets;
  }

  if (range === '30d') {
    for (let index = 0; index < 6; index += 1) {
      const start = new Date(bounds.start);
      start.setDate(start.getDate() + index * 5);
      const end = new Date(start);
      end.setDate(end.getDate() + 4);
      if (end > bounds.end) end.setTime(bounds.end.getTime());
      if (index === 5) end.setTime(bounds.end.getTime());
      buckets.push({ start, end, label: start.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) });
    }
    return buckets;
  }

  const months = range === '3m' ? 3 : range === 'fy' ? 12 : 6;
  for (let index = 0; index < months; index += 1) {
    const start = new Date(bounds.start);
    start.setMonth(start.getMonth() + index);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    end.setDate(0);
    if (end > bounds.end) end.setTime(bounds.end.getTime());
    buckets.push({ start, end, label: monthLabel(start) });
  }
  return buckets;
}

function bucketValues(kind, range) {
  return chartBuckets(range).map(bucket => {
    const from = isoFromDate(bucket.start);
    const to = isoFromDate(bucket.end);
    return state.all.filter(row => row.kind === kind && row.date >= from && row.date <= to)
      .reduce((total, row) => total + (Number(row.amount) || 0), 0);
  });
}

function linePath(values, width, height, padding, max) {
  const usableWidth = width - padding.left - padding.right;
  const usableHeight = height - padding.top - padding.bottom;
  const step = values.length > 1 ? usableWidth / (values.length - 1) : usableWidth;
  return values.map((value, index) => {
    const x = padding.left + step * index;
    const y = padding.top + usableHeight - (value / max) * usableHeight;
    return (index ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }).join(' ');
}

function pointsMarkup(values, colorClass, width, height, padding, max, labels) {
  const usableWidth = width - padding.left - padding.right;
  const usableHeight = height - padding.top - padding.bottom;
  const step = values.length > 1 ? usableWidth / (values.length - 1) : usableWidth;
  return values.map((value, index) => {
    const x = padding.left + step * index;
    const y = padding.top + usableHeight - (value / max) * usableHeight;
    return '<circle class="chart-point ' + colorClass + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.5" fill="' + (colorClass === 'collections' ? 'var(--green)' : 'var(--gold-dark)') + '">' +
      '<title>' + esc(labels[index] + ': ' + money(value)) + '</title></circle>';
  }).join('');
}

function renderCashChart(target, range = state.chartRange) {
  const buckets = chartBuckets(range);
  const collections = bucketValues('Payments', range);
  const expenses = bucketValues('Expenses', range);
  const hasData = Math.max(...collections, ...expenses) > 0;
  const maxValue = Math.max(1, ...collections, ...expenses);
  const width = 760;
  const height = 240;
  const padding = { left: 38, right: 12, top: 15, bottom: 30 };
  const grid = [0, 1, 2, 3, 4].map(index => {
    const y = padding.top + ((height - padding.top - padding.bottom) / 4) * index;
    const value = hasData ? maxValue - (maxValue / 4) * index : 0;
    return '<line class="chart-grid-line" x1="' + padding.left + '" y1="' + y + '" x2="' + (width - padding.right) + '" y2="' + y + '"></line>' +
      '<text x="0" y="' + (y + 4) + '">' + esc(compactMoney(value)) + '</text>';
  }).join('');
  const labels = buckets.map(bucket => bucket.label);
  const xLabels = labels.map((label, index) => {
    const step = (width - padding.left - padding.right) / Math.max(1, labels.length - 1);
    const x = padding.left + step * index;
    return '<text text-anchor="middle" x="' + x + '" y="' + (height - 8) + '">' + esc(label) + '</text>';
  }).join('');
  const collectionPath = linePath(collections, width, height, padding, maxValue);
  const expensePath = linePath(expenses, width, height, padding, maxValue);
  target.innerHTML = '<svg class="chart-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Collections and expenses chart">' +
    grid +
    '<path class="chart-line-collections" d="' + collectionPath + '"></path>' +
    '<path class="chart-line-expenses" d="' + expensePath + '"></path>' +
    pointsMarkup(collections, 'collections', width, height, padding, maxValue, labels) +
    pointsMarkup(expenses, 'expenses', width, height, padding, maxValue, labels) +
    xLabels +
    '</svg>' +
    (Math.max(...collections, ...expenses) === 0 ? '<div class="chart-empty-note">No posted cash movement for this period.</div>' : '') +
    '<div class="chart-legend"><span class="legend-item"><span class="legend-dot collections"></span>Collections</span><span class="legend-item"><span class="legend-dot expenses"></span>Expenses</span></div>';
}

function chartToolbar() {
  return '<div class="chart-toolbar">' +
    [['7d', '7D'], ['30d', '30D'], ['3m', '3M'], ['6m', '6M'], ['fy', 'FY']].map(item =>
      '<button class="chart-range ' + (state.chartRange === item[0] ? 'active' : '') + '" type="button" data-chart-range="' + item[0] + '">' + item[1] + '</button>'
    ).join('') +
    '</div>';
}

function actionItems() {
  const today = todayISO();
  const nextWeek = new Date(dateFromISO(today));
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekISO = isoFromDate(nextWeek);
  const overdue = state.all.filter(row => row.kind === 'Tasks' && row.date < today && !['Completed', 'Cancelled'].includes(row.status));
  const visits = state.all.filter(row => row.kind === 'Site Visits' && row.date === today);
  const unpaid = state.all.filter(row => row.kind === 'Invoices' && row.status !== 'Paid');
  const approvals = state.all.filter(row => ['Invoices', 'Quotations'].includes(row.kind) && row.status === 'Pending');
  const delayed = state.all.filter(row => row.kind === 'Projects' && row.status === 'On Hold');
  const upcoming = state.all.filter(row =>
    ['Tasks', 'Site Visits'].includes(row.kind) &&
    row.date > today && row.date <= nextWeekISO &&
    !['Completed', 'Cancelled'].includes(row.status)
  );
  return [
    ['Overdue tasks', 'Tasks', overdue.length, 'alert-triangle', 'red', overdue.length ? 'Needs attention today' : 'No overdue tasks'],
    ["Today's site visits", 'Site Visits', visits.length, 'map-pin', 'blue', visits.length ? 'Scheduled for today' : 'No visits scheduled'],
    ['Unpaid invoices', 'Invoices', unpaid.length, 'file-text', 'amber', unpaid.length ? money(sumRows(unpaid)) + ' outstanding' : 'All invoices paid'],
    ['Pending approvals', 'Quotations', approvals.length, 'clock', 'purple', approvals.length ? 'Commercial review needed' : 'No approvals waiting'],
    ['Delayed projects', 'Projects', delayed.length, 'alert-triangle', 'red', delayed.length ? 'Marked On Hold' : 'No projects on hold'],
    ['Upcoming deadlines', 'Tasks', upcoming.length, 'calendar', 'green', upcoming.length ? 'Next 7 days' : 'No upcoming deadlines'],
    ['Materials tracking', 'Materials', null, 'package', 'blue', 'Stock quantities are not tracked']
  ];
}

function renderActionCenter(target) {
  target.innerHTML = actionItems().map(item => {
    const count = item[2] === null ? '—' : item[2];
    const empty = item[2] === 0 || item[2] === null ? ' empty' : '';
    return '<button class="action-item' + empty + '" type="button" data-action-kind="' + esc(item[1]) + '">' +
      '<span class="action-icon ' + item[4] + '">' + icon(item[3]) + '</span>' +
      '<span class="action-copy"><strong>' + esc(item[0]) + '</strong><small>' + esc(item[5]) + '</small></span>' +
      '<span class="action-count">' + esc(count) + '</span>' +
      '</button>';
  }).join('');
}

function renderPortfolio(target) {
  const projects = recordKindRows('Projects');
  if (!projects.length) {
    target.innerHTML = emptyStateMarkup('No project records yet', 'Create a project to see portfolio status and contract value here.', 'folder-kanban', 'Create project', 'Projects');
    return;
  }
  const statuses = ['Active', 'Pending', 'Completed', 'On Hold', 'Cancelled'];
  target.innerHTML = '<div class="portfolio-list">' + statuses.map(status => {
    const rows = projects.filter(row => row.status === status);
    const percent = Math.round((rows.length / projects.length) * 100);
    const color = status === 'Completed' ? 'green' : status === 'On Hold' ? 'red' : 'blue';
    return '<button class="portfolio-row" type="button" data-portfolio-status="' + esc(status) + '">' +
      '<span class="portfolio-name"><strong>' + esc(status) + '</strong><small>' + rows.length + ' of ' + projects.length + ' projects</small></span>' +
      '<progress class="progress-track progress-' + color + '" max="100" value="' + percent + '" aria-label="' + esc(status + ' projects') + '">' + percent + '%</progress>' +
      '<span class="portfolio-value">' + percent + '%</span>' +
      '</button>';
  }).join('') + '</div>';
  $$('[data-portfolio-status]', target).forEach(button => {
    button.addEventListener('click', () => navigate('Projects', { query: button.dataset.portfolioStatus }));
  });
}

function renderActivity(target, rows = state.all.filter(row => selectableRecordKinds.includes(row.kind)).sort((a, b) => b.id - a.id).slice(0, 6)) {
  if (!rows.length) {
    target.innerHTML = emptyStateMarkup('No record activity', 'New records will appear here as the workspace grows.', 'activity');
    return;
  }
  target.innerHTML = '<div class="activity-list">' + rows.map(row =>
    '<div class="activity-row">' +
      '<span class="activity-icon">' + icon(row.kind === 'Payments' ? 'wallet' : row.kind === 'Projects' ? 'folder-kanban' : 'activity') + '</span>' +
      '<span class="activity-copy"><strong>' + esc(row.name) + '</strong><small>' + esc(row.kind) + ' · ' + esc(dateLabel(row.date)) + '</small></span>' +
      '<span class="activity-amount">' + money(row.amount) + '</span>' +
    '</div>'
  ).join('') + '</div>';
}

function emptyStateMarkup(title, message, iconName = 'inbox', actionLabel = '', actionKind = '') {
  return '<div class="empty-state"><span class="empty-icon">' + icon(iconName) + '</span><strong>' + esc(title) + '</strong><p>' + esc(message) + '</p>' +
    (actionLabel ? '<button class="button button-primary button-sm" type="button" data-empty-action="' + esc(actionKind) + '">' + icon('plus') + esc(actionLabel) + '</button>' : '') +
    '</div>';
}

function tablePanelMarkup(kind, dashboard = false) {
  const hasFilters = !dashboard;
  const statusOptions = ['All statuses', ...(moduleDefinitions[kind]?.statuses || baseModuleDefinition.statuses)];
  const columnOptions = [
    ['ref', 'Reference'], ['kind', 'Type'], ['name', 'Name'], ['context', 'Connected context'], ['amount', 'Amount'],
    ['date', 'Date'], ['due_date', 'Due date'], ['status', 'Status'], ['actions', 'Actions']
  ];
  return '<section class="panel table-panel">' +
    '<div class="table-toolbar">' +
      '<div class="table-toolbar-left"><div><h2 class="table-title">' + (dashboard ? 'Latest business records' : esc(kind)) + '</h2><span class="record-count" id="tableRecordCount"></span><span class="drag-help">Drag the grip to set a saved custom order.</span></div></div>' +
      '<div class="table-toolbar-right">' +
        '<label class="table-search"><span data-icon="search"></span><input data-table-search type="search" value="' + esc(state.tableQuery) + '" placeholder="' + (dashboard ? 'Filter workspace...' : 'Search ' + esc(kind.toLowerCase()) + '...') + '" aria-label="Filter records"></label>' +
        (hasFilters ? '<select class="filter-control" data-table-status aria-label="Filter by status">' + statusOptions.map((status, index) => {
          const value = index ? status : '';
          return '<option value="' + esc(value) + '"' + (value === state.status ? ' selected' : '') + '>' + esc(status) + '</option>';
        }).join('') + '</select>' +
          '<input class="filter-control" data-date-from type="date" value="' + esc(state.from) + '" aria-label="From date" title="From date">' +
          '<input class="filter-control" data-date-to type="date" value="' + esc(state.to) + '" aria-label="To date" title="To date">' : '') +
        '<select class="select-control" data-table-sort aria-label="Sort records">' +
         [['id', 'Newest'], ['date', 'Date'], ['name', 'Name'], ['amount', 'Amount'], ['status', 'Status'], ['manual', 'Custom order']].map(([value, label]) =>
            '<option value="' + value + '"' + (value === state.sort ? ' selected' : '') + '>' + label + '</option>'
          ).join('') +
        '</select>' +
        '<button class="button button-ghost button-sm" data-sort-direction type="button" title="Toggle sort direction">' + icon('arrow-down-right') + '</button>' +
        '<details class="column-details"><summary>' + icon('columns') + 'Columns</summary><div class="column-menu">' + columnOptions.map(option =>
          '<label><input type="checkbox" data-column="' + option[0] + '"' + (state.columns.includes(option[0]) ? ' checked' : '') + '><span>' + option[1] + '</span></label>'
        ).join('') + '</div></details>' +
        '<button class="button button-ghost button-sm" data-export="csv" type="button">' + icon('download') + 'CSV</button>' +
        '<button class="button button-ghost button-sm" data-export="excel" type="button">Excel</button>' +
      '</div>' +
    '</div>' +
    '<div id="recordsTableSlot"></div>' +
    '<div id="detailSlot"></div>' +
  '</section>';
}

function filteredRows(kind) {
  const query = (state.query + ' ' + state.tableQuery).trim().toLowerCase();
  let rows = kind === 'Dashboard'
    ? state.all.filter(row => selectableRecordKinds.includes(row.kind))
    : recordKindRows(kind).slice();
  if (state.status) rows = rows.filter(row => row.status === state.status);
  if (state.from) rows = rows.filter(row => row.date >= state.from);
  if (state.to) rows = rows.filter(row => row.date <= state.to);
  if (query) {
    if (query === 'pending payments') rows = rows.filter(row => row.kind === 'Invoices' && row.status !== 'Paid');
    else if (query === "today's tasks") rows = rows.filter(row => row.kind === 'Tasks' && row.date === todayISO());
    else rows = rows.filter(row =>
      (Object.values(row).join(' ') + ' ' + projectClientName(row)).toLowerCase().includes(query) ||
      String(row.amount / 100).includes(query)
    );
  }
  if (state.sort === 'manual') {
    const order = savedOrder('records:' + kind);
    rows.sort((left, right) => {
      const a = order.indexOf(String(left.id));
      const b = order.indexOf(String(right.id));
      return (a < 0 ? Number.MAX_SAFE_INTEGER : a) - (b < 0 ? Number.MAX_SAFE_INTEGER : b) ||
        right.id - left.id;
    });
  } else {
    const direction = state.direction === 'asc' ? 1 : -1;
    rows.sort((left, right) => {
      const a = left[state.sort] ?? '';
      const b = right[state.sort] ?? '';
      return (a > b ? 1 : a < b ? -1 : 0) * direction;
    });
  }
  return rows;
}

function columnHeader(key, label) {
  return '<th scope="col">' + esc(label) + '</th>';
}

function recordCells(row, columns) {
  return columns.map(key => {
    if (key === 'ref') return '<td><span class="ref-code">' + esc(row.ref || row.id) + '</span></td>';
    if (key === 'kind') return '<td><span class="status-badge">' + esc(row.kind) + '</span></td>';
    if (key === 'name') {
      const subtitle = row.kind === 'Projects'
        ? ['Client Name: ' + (projectClientName(row) || 'Not assigned'), row.notes].filter(Boolean).join(' · ')
        : row.notes || relationshipLabels(row).join(' · ') || 'No notes added';
      return '<td><span class="record-main"><strong>' + esc(row.name) + '</strong><small>' + esc(subtitle) + '</small></span></td>';
    }
    if (key === 'context') return '<td><span class="record-context">' + esc(relationshipLabels(row).join(' · ') || 'Standalone record') + '</span></td>';
    if (key === 'amount') return '<td class="amount-cell">' + esc(money(row.amount)) + '</td>';
    if (key === 'date') return '<td class="date-cell">' + esc(dateLabel(row.date)) + '</td>';
    if (key === 'due_date') return '<td class="date-cell">' + esc(row.due_date ? dateLabel(row.due_date) : '—') + '</td>';
    if (key === 'status') return '<td><span class="status-badge ' + statusClass(row.status) + '">' + esc(row.status) + '</span></td>';
    if (key === 'actions') {
      const canEdit = !['Payments', 'Expenses', 'Purchases'].includes(row.kind);
      return '<td><span class="row-actions">' +
        '<button class="row-action" type="button" data-view-id="' + row.id + '" title="View record" aria-label="View record">' + icon('eye') + '</button>' +
        (canEdit ? '<button class="row-action" type="button" data-edit-id="' + row.id + '" title="Edit record" aria-label="Edit record">' + icon('pencil') + '</button>' : '') +
        '<button class="row-action danger" type="button" data-delete-id="' + row.id + '" title="Delete record" aria-label="Delete record">' + icon('trash-2') + '</button>' +
        '</span></td>';
    }
    return '';
  }).join('');
}

function renderRecordsTable(target, kind) {
  const allRows = filteredRows(kind);
  const totalPages = Math.max(1, Math.ceil(allRows.length / state.pageSize));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page - 1) * state.pageSize;
  const rows = allRows.slice(start, start + state.pageSize);
  const columns = state.columns;
  const recordOrder = savedOrder('records:' + kind);
  const baseRows = (kind === 'Dashboard'
    ? state.all.filter(row => selectableRecordKinds.includes(row.kind))
    : recordKindRows(kind)
  ).slice().sort((left, right) => right.id - left.id);
  const sourceIds = [...recordOrder.filter(id => baseRows.some(row => String(row.id) === id)),
    ...baseRows.map(row => String(row.id)).filter(id => !recordOrder.includes(id))];
  const labels = { ref: 'Reference', kind: 'Type', name: 'Record', context: 'Connected context', amount: 'Amount', date: 'Date', due_date: 'Due date', status: 'Status', actions: 'Actions' };
  const tableCount = $('tableRecordCount');
  if (tableCount) tableCount.textContent = allRows.length + ' record' + (allRows.length === 1 ? '' : 's');

  if (!allRows.length) {
    target.innerHTML = emptyStateMarkup(
      state.query || state.tableQuery || state.status || state.from || state.to ? 'No matching records' : 'No records yet',
      state.query || state.tableQuery || state.status || state.from || state.to ? 'Try changing your filters or search terms.' : 'Create the first record for this module to start building the workspace.',
      kind === 'Dashboard' ? 'activity' : 'folder-kanban',
      kind === 'Dashboard' ? 'New record' : 'Create ' + singular(kind),
      kind === 'Dashboard' ? '' : kind
    );
  } else {
    target.innerHTML = '<div class="table-wrap"><table class="data-table"><thead><tr>' +
      columns.map(key => columnHeader(key, labels[key])).join('') +
      '</tr></thead><tbody data-sort-source="' + esc(sourceIds.join(',')) + '">' +
      rows.map(row => '<tr data-sort-id="' + row.id + '">' + recordCells(row, columns) + '</tr>').join('') +
      '</tbody></table></div>' +
      '<div class="table-footer"><p>Showing ' + (start + 1) + '–' + Math.min(start + rows.length, allRows.length) + ' of ' + allRows.length + '</p>' +
      '<div class="pagination">' +
        '<button class="page-button" data-page="' + (state.page - 1) + '" type="button" ' + (state.page === 1 ? 'disabled' : '') + '>' + icon('chevron-left') + '</button>' +
        Array.from({ length: totalPages }, (_, index) => index + 1).slice(Math.max(0, state.page - 3), Math.min(totalPages, state.page + 2)).map(page =>
          '<button class="page-button ' + (page === state.page ? 'active' : '') + '" data-page="' + page + '" type="button">' + page + '</button>'
        ).join('') +
        '<button class="page-button" data-page="' + (state.page + 1) + '" type="button" ' + (state.page === totalPages ? 'disabled' : '') + '>' + icon('chevron-right') + '</button>' +
      '</div></div>';
  }

  mountIcons(target);
  $$('[data-view-id]', target).forEach(button => {
    button.addEventListener('click', () => {
      const row = getRecord(button.dataset.viewId);
      if (state.current === 'Dashboard' && row) navigate(row.kind, { detailId: row.id });
      else {
        state.detailId = button.dataset.viewId;
        renderDetail();
      }
    });
  });
  $$('[data-edit-id]', target).forEach(button => {
    button.addEventListener('click', () => openEditor(getRecord(button.dataset.editId)));
  });
  $$('[data-delete-id]', target).forEach(button => {
    button.addEventListener('click', () => deleteRecord(getRecord(button.dataset.deleteId)));
  });
  $$('[data-page]', target).forEach(button => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      state.page = Number(button.dataset.page);
      renderRecordsTable(target, kind);
      renderDetail();
    });
  });
  $$('[data-empty-action]', target).forEach(button => {
    button.addEventListener('click', () => {
      if (button.dataset.emptyAction) openEditor(null, button.dataset.emptyAction);
      else openEditor();
    });
  });
  enableReordering($('appView'), kind);
}

function renderDetail() {
  const target = $('detailSlot');
  if (!target) return;
  const row = getRecord(state.detailId);
  if (!row) {
    target.innerHTML = '';
    return;
  }
  const linked = relatedRecords(row);
  const context = relationshipLabels(row);
  const projectClient = projectClientName(row);
  target.innerHTML = '<section class="detail-drawer">' +
    '<div class="detail-heading"><div><span class="eyebrow">' + esc(row.kind) + '</span><h2>' + esc(row.name) + '</h2>' +
      (row.kind === 'Projects' ? '<p class="detail-project-client">Client Name: ' + esc(projectClient || 'Not assigned') + '</p>' : '') +
      '<div class="detail-meta"><span>' + esc(row.ref || row.id) + '</span><span>·</span><span>' + esc(dateLabel(row.date)) + '</span><span class="status-badge ' + statusClass(row.status) + '">' + esc(row.status) + '</span></div></div>' +
    '<button class="icon-button" type="button" data-close-detail aria-label="Close details">' + icon('x') + '</button></div>' +
    '<div class="detail-notes">' + esc(row.notes || 'No notes added for this record.') + '</div>' +
    '<div class="detail-context"><span class="eyebrow">CRM CONTEXT</span><div class="context-pills">' +
      (context.length ? context.map(item => '<span class="context-pill">' + esc(item) + '</span>').join('') : '<span class="context-muted">Choose a client, project or site to connect this record across the ERP.</span>') +
    '</div></div>' +
    (row.kind === 'Drawings' ? '<section class="drawing-image-section"><div class="drawing-image-heading"><strong>Reference images</strong><small>Up to 1 MB per image</small></div><div id="drawingImageGallery" class="drawing-image-gallery"><span class="muted">Loading images…</span></div></section>' : '') +
    (linked.length ? '<div><span class="eyebrow">CONNECTED RECORDS · ' + linked.length + '</span><div class="activity-list">' + linked.slice(0, 8).map(item =>
      '<button class="activity-row activity-button" type="button" data-related-id="' + item.id + '"><span class="activity-icon">' + icon(moduleDefinition(item.kind).icon) + '</span><span class="activity-copy"><strong>' + esc(item.name) + '</strong><small>' + esc(item.kind) + ' · ' + esc(dateLabel(item.date)) + '</small></span><span class="activity-amount">' + money(item.amount) + '</span></button>'
    ).join('') + '</div></div>' : '<div class="detail-empty">No connected records yet. Add a client, project or site relationship and this panel will update automatically.</div>') +
    '</section>';
  mountIcons(target);
  const close = target.querySelector('[data-close-detail]');
  if (close) close.onclick = () => { state.detailId = null; renderDetail(); };
  if (row.kind === 'Drawings') loadDrawingImages(row.id);
  $$('[data-related-id]', target).forEach(button => {
    button.onclick = () => {
      const linkedRecord = getRecord(button.dataset.relatedId);
      if (linkedRecord) navigate(linkedRecord.kind, { detailId: linkedRecord.id });
    };
  });
}

async function loadDrawingImages(recordId) {
  try {
    const images = await request('records/' + recordId + '/images');
    if (Number(state.detailId) !== Number(recordId)) return;
    const gallery = $('drawingImageGallery');
    if (!gallery) return;
    gallery.innerHTML = images.length
      ? images.map(image =>
        '<article class="drawing-image-card"><a href="/api/drawing-images/' + image.id + '" target="_blank" rel="noopener"><img src="/api/drawing-images/' + image.id + '" alt="Reference image: ' + esc(image.fileName) + '" loading="lazy"></a>' +
        '<div><span><strong>' + esc(image.fileName) + '</strong><small>' + Math.max(1, Math.ceil(image.bytes / 1024)) + ' KB</small></span><button class="row-action danger" type="button" data-delete-image="' + image.id + '" aria-label="Delete ' + esc(image.fileName) + '" title="Delete image">' + icon('trash-2') + '</button></div></article>'
      ).join('')
      : '<p class="drawing-image-empty">No reference images uploaded.</p>';
    mountIcons(gallery);
    $$('[data-delete-image]', gallery).forEach(button => {
      button.onclick = async () => {
        const accepted = await askConfirm('Delete this image?', 'This removes the reference image from this drawing.');
        if (!accepted) return;
        try {
          await request('records/' + recordId + '/images/' + button.dataset.deleteImage, { method: 'DELETE' });
          await loadDrawingImages(recordId);
        } catch (error) {
          showToast('Image deletion failed', error.message, true);
        }
      };
    });
  } catch (error) {
    if (Number(state.detailId) !== Number(recordId)) return;
    const gallery = $('drawingImageGallery');
    if (gallery) gallery.innerHTML = '<p class="drawing-image-error">Images could not be loaded: ' + esc(error.message) + '</p>';
  }
}

function bindTableControls(kind, options = {}) {
  const root = $('appView');
  const search = root.querySelector('[data-table-search]');
  const status = root.querySelector('[data-table-status]');
  const from = root.querySelector('[data-date-from]');
  const to = root.querySelector('[data-date-to]');
  const sort = root.querySelector('[data-table-sort]');
  const direction = root.querySelector('[data-sort-direction]');
  const slot = $('recordsTableSlot');

  if (search) {
    search.value = state.tableQuery;
    search.oninput = event => {
      state.tableQuery = event.target.value;
      state.page = 1;
      renderRecordsTable(slot, kind);
      renderDetail();
    };
  }
  if (status) {
    status.value = state.status;
    status.onchange = event => {
      state.status = event.target.value;
      state.page = 1;
      renderRecordsTable(slot, kind);
      renderDetail();
    };
  }
  if (from) {
    from.value = state.from;
    from.onchange = event => {
      state.from = event.target.value;
      state.page = 1;
      renderRecordsTable(slot, kind);
      renderDetail();
    };
  }
  if (to) {
    to.value = state.to;
    to.onchange = event => {
      state.to = event.target.value;
      state.page = 1;
      renderRecordsTable(slot, kind);
      renderDetail();
    };
  }
  if (sort) {
    sort.value = state.sort;
    sort.onchange = event => {
      state.sort = event.target.value;
      state.page = 1;
      renderRecordsTable(slot, kind);
    };
  }
  if (direction) {
    direction.title = state.direction === 'asc' ? 'Ascending sort' : 'Descending sort';
    direction.innerHTML = icon(state.direction === 'asc' ? 'arrow-up-right' : 'arrow-down-right');
    mountIcons(direction);
    direction.onclick = () => {
      state.direction = state.direction === 'asc' ? 'desc' : 'asc';
      renderRecordsTable(slot, kind);
    };
  }

  $$('[data-column]', root).forEach(input => {
    input.onchange = () => {
      const selected = $$('[data-column]:checked', root).map(item => item.dataset.column);
      if (!selected.includes('name')) selected.push('name');
      state.columns = selected;
      localStorage.setItem('recordColumns', JSON.stringify(selected));
      renderRecordsTable(slot, kind);
    };
  });

  $$('[data-export]', root).forEach(button => {
    button.onclick = () => exportRecords(kind, button.dataset.export);
  });
}

function renderDashboard() {
  const metrics = dashboardMetrics();
  $('appView').innerHTML =
    pageIntro(
      'BUSINESS COMMAND CENTER',
      'Your operations, in one view',
      'A live operating picture for projects, cash movement and the work that needs attention today.',
      '<span class="date-context">' + icon('calendar') + esc(new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'Asia/Calcutta' }).format(new Date())) + '</span>' +
      buttonMarkup('New record', 'dashboardNew', 'button-primary', 'plus') +
      buttonMarkup('Export view', 'dashboardExport', 'button-ghost', 'download')
    ) +
    '<div class="kpi-grid">' + metrics.map(metricCard).join('') + '</div>' +
    '<div class="dashboard-grid">' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Cash movement</h2><p>Collections vs expenses from posted records</p></div><div class="panel-actions">' + chartToolbar() + '</div></div><div class="panel-body"><div id="cashChart" class="chart-wrap"></div></div></section>' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Action center</h2><p>Items that may need a decision</p></div><div class="panel-actions"><button class="button button-ghost button-sm" id="openNotifications" type="button">View all</button></div></div><div class="panel-body"><div id="actionCenter" class="action-list"></div></div></section>' +
    '</div>' +
    '<div class="dashboard-grid dashboard-grid-wide">' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Project portfolio</h2><p>Live distribution by record status</p></div><div class="panel-actions"><button class="button button-ghost button-sm" id="viewProjects" type="button">Open projects</button></div></div><div class="panel-body" id="portfolioPanel"></div></section>' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Recent activity</h2><p>Most recently created or updated records</p></div></div><div class="panel-body" id="activityPanel"></div></section>' +
    '</div>' +
    tablePanelMarkup('Dashboard', true);

  mountIcons($('appView'));
  renderCashChart($('cashChart'));
  renderActionCenter($('actionCenter'));
  renderPortfolio($('portfolioPanel'));
  renderActivity($('activityPanel'));
  renderRecordsTable($('recordsTableSlot'), 'Dashboard');
  bindTableControls('Dashboard');
  bindDashboardActions();
}

function bindDashboardActions() {
  $('dashboardNew').onclick = () => openEditor();
  $('dashboardExport').onclick = () => exportRecords('Dashboard', 'csv');
  $('viewProjects').onclick = () => navigate('Projects');
  $('openNotifications').onclick = () => navigate('Notifications');
  $$('[data-metric-kind]').forEach(button => {
    button.onclick = () => navigate(button.dataset.metricKind);
  });
  $$('[data-action-kind]').forEach(button => {
    button.onclick = () => navigate(button.dataset.actionKind);
  });
  $$('[data-chart-range]').forEach(button => {
    button.onclick = () => {
      state.chartRange = button.dataset.chartRange;
      localStorage.setItem('chartRange', state.chartRange);
      renderDashboard();
    };
  });
}

function renderModule(kind) {
  const rows = recordKindRows(kind);
  const definition = moduleDefinition(kind);
  const summary = moduleSummaryTiles(kind, rows);
  const actions = buttonMarkup(definition.action, 'moduleNew', 'button-primary', 'plus');
  $('appView').innerHTML =
    '<div class="module-header">' + pageIntro('MODULE WORKSPACE', kind, moduleDescriptions[kind] || 'Keep this area connected to the wider business workspace.', actions) + '</div>' +
    '<div class="module-summary">' + summary.map(item =>
      '<div class="summary-tile ' + esc(item.tone) + '"><span class="summary-tile-icon">' + icon(item.icon) + '</span><span>' + esc(item.label) + '</span><strong>' + esc(item.value) + '</strong><small>' + esc(item.detail) + '</small></div>'
    ).join('') + '</div>' +
    moduleConnectionsMarkup(kind) + /*
      '<div class="summary-tile"><span>Latest activity</span><strong>' + esc(latest ? dateLabel(latest.date, { day: '2-digit', month: 'short' }) : '—') + '</strong></div>' +
    '</div>' +
    */ tablePanelMarkup(kind);

  mountIcons($('appView'));
  renderRecordsTable($('recordsTableSlot'), kind);
  bindTableControls(kind);
  $('moduleNew').onclick = () => openEditor(null, kind);
  $$('[data-connected-kind]', $('appView')).forEach(button => {
    button.onclick = () => navigate(button.dataset.connectedKind);
  });
  renderDetail();
}

function renderReports() {
  $('appView').innerHTML =
    pageIntro('INSIGHTS STUDIO', 'Reports & analytics', 'Review live cash movement, project performance, client contracts, received payments and invoice due dates.', buttonMarkup('Export report', 'exportReport', 'button-primary', 'download')) +
    '<div class="dashboard-grid">' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Cash movement</h2><p>Collections vs expenses over time</p></div><div class="panel-actions">' + chartToolbar() + '</div></div><div class="panel-body"><div id="reportCashChart" class="chart-wrap"></div></div></section>' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Outstanding payments</h2><p>Unpaid invoice value by age</p></div></div><div class="panel-body" id="invoiceAging"></div></section>' +
    '</div>' +
    '<div class="dashboard-grid dashboard-grid-wide">' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Expense breakdown</h2><p>Top expense records by value</p></div></div><div class="panel-body" id="expenseBreakdown"></div></section>' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Project portfolio</h2><p>Current project status distribution</p></div></div><div class="panel-body" id="reportPortfolio"></div></section>' +
    '</div>';
  $('appView').insertAdjacentHTML('beforeend',
    '<section class="panel client-ledger-panel"><div class="panel-header"><div class="panel-heading"><span class="eyebrow">CLIENT ACCOUNTS</span><h2>Contract and collection summary</h2><p>Lifetime contract values and confirmed payments grouped by client.</p></div><button class="button button-ghost button-sm" id="exportClientLedger" type="button">' + icon('download') + 'Export client summary</button></div>' +
      '<div class="ledger-filters"><label>Activity from<input id="reportFrom" type="date" value="' + esc(state.reportFrom) + '"></label><label>Activity to<input id="reportTo" type="date" value="' + esc(state.reportTo) + '"></label><span>Filters history by transaction date and due schedule by invoice due date.</span></div>' +
      '<div class="panel-body" id="clientLedgerTable"></div></section>' +
    '<div class="dashboard-grid dashboard-grid-wide">' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Invoice due schedule</h2><p>Open invoice balances by due date. Payments linked to an invoice reduce its balance.</p></div></div><div class="panel-body" id="invoiceDueSchedule"></div></section>' +
      '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2 id="clientHistoryTitle">Client history</h2><p id="clientHistorySubtitle">Select a client in the summary to review connected records.</p></div></div><div class="panel-body" id="clientHistoryTable"></div></section>' +
    '</div>');

  mountIcons($('appView'));
  renderCashChart($('reportCashChart'));
  renderInvoiceAging($('invoiceAging'));
  renderExpenseBreakdown($('expenseBreakdown'));
  renderPortfolio($('reportPortfolio'));
  renderClientFinancialReport();
  enableReordering($('appView'), 'Reports');
  $('exportReport').onclick = () => exportRecords('Dashboard', 'excel');
  $('exportClientLedger').onclick = exportClientLedger;
  $('reportFrom').onchange = event => {
    state.reportFrom = event.target.value;
    renderClientFinancialReport();
  };
  $('reportTo').onchange = event => {
    state.reportTo = event.target.value;
    renderClientFinancialReport();
  };
  $$('[data-chart-range]').forEach(button => {
    button.onclick = () => {
      state.chartRange = button.dataset.chartRange;
      localStorage.setItem('chartRange', state.chartRange);
      renderReports();
    };
  });
}

function renderExpenseBreakdown(target) {
  const rows = recordKindRows('Expenses').slice().sort((a, b) => b.amount - a.amount).slice(0, 6);
  if (!rows.length) {
    target.innerHTML = emptyStateMarkup('No expense records yet', 'Expense records will appear here with actual amounts.', 'receipt', 'Create expense', 'Expenses');
    mountIcons(target);
    $$('[data-empty-action]', target).forEach(button => button.onclick = () => openEditor(null, 'Expenses'));
    return;
  }
  const max = Math.max(1, ...rows.map(row => row.amount));
  target.innerHTML = '<div class="portfolio-list">' + rows.map(row =>
    '<button class="portfolio-row" type="button" data-expense-id="' + row.id + '">' +
      '<span class="portfolio-name"><strong>' + esc(row.name) + '</strong><small>' + esc(dateLabel(row.date)) + '</small></span>' +
      '<progress class="progress-track progress-red" max="100" value="' + Math.round((row.amount / max) * 100) + '" aria-label="' + esc(row.name + ' expense amount') + '"></progress>' +
      '<span class="portfolio-value">' + esc(money(row.amount)) + '</span>' +
    '</button>'
  ).join('') + '</div>';
  $$('[data-expense-id]', target).forEach(button => button.onclick = () => navigate('Expenses', { detailId: button.dataset.expenseId }));
}

function renderInvoiceAging(target) {
  const payments = recordKindRows('Payments');
  const invoices = recordKindRows('Invoices')
    .map(invoice => ({ invoice, balance: invoiceBalance(invoice, payments) }))
    .filter(item => item.balance > 0);
  if (!invoices.length) {
    target.innerHTML = emptyStateMarkup('No outstanding invoices', 'Paid invoices are not included in this view.', 'circle-check');
    return;
  }
  const today = todayISO();
  const buckets = [
    ['Not yet due', 0, 'green'],
    ['Up to 30 days overdue', 0, 'amber'],
    ['31+ days overdue', 0, 'red'],
    ['Due date not set', 0, 'muted']
  ];
  invoices.forEach(({ invoice, balance }) => {
    if (!invoice.due_date) {
      buckets[3][1] += balance;
      return;
    }
    const daysUntilDue = Math.floor((dateFromISO(invoice.due_date) - dateFromISO(today)) / 86400000);
    const index = daysUntilDue >= 0 ? 0 : daysUntilDue >= -30 ? 1 : 2;
    buckets[index][1] += balance;
  });
  const max = Math.max(1, ...buckets.map(bucket => bucket[1]));
  target.innerHTML = '<div class="portfolio-list">' + buckets.map(bucket =>
    '<div class="portfolio-row"><span class="portfolio-name"><strong>' + bucket[0] + '</strong><small>Outstanding invoice balance</small></span><progress class="progress-track progress-' + bucket[2] + '" max="100" value="' + Math.round((bucket[1] / max) * 100) + '" aria-label="' + esc(bucket[0] + ' balance') + '"></progress><span class="portfolio-value">' + money(bucket[1]) + '</span></div>'
  ).join('') + '</div>';
}

function reportClientGroups() {
  const groups = new Map();
  recordKindRows('Clients').forEach(client => {
    const key = client.name.trim().replace(/\s+/g, ' ').toLowerCase();
    if (!groups.has(key)) groups.set(key, { key, name: client.name.trim(), clientIds: new Set() });
    groups.get(key).clientIds.add(Number(client.id));
  });

  return Array.from(groups.values()).map(group => {
    group.projects = recordKindRows('Projects').filter(project => group.clientIds.has(Number(project.client)));
    group.projectIds = new Set(group.projects.map(project => Number(project.id)));
    group.records = state.all.filter(row => row.kind !== 'Clients' && (
      group.clientIds.has(Number(row.client)) ||
      group.projectIds.has(Number(row.project))
    ));
    group.payments = group.records.filter(row => row.kind === 'Payments');
    group.receivedPayments = group.payments.filter(row => ['Posted', 'Paid', 'Reconciled'].includes(row.status));
    group.invoices = group.records.filter(row => row.kind === 'Invoices');
    group.contractValue = sumRows(group.projects.filter(project => project.status !== 'Cancelled'));
    group.received = sumRows(group.receivedPayments);
    group.contractDue = Math.max(0, group.contractValue - group.received);
    group.invoiceDue = group.invoices.reduce((total, invoice) => total + invoiceBalance(invoice, group.payments), 0);
    group.unallocatedReceipts = sumRows(group.receivedPayments.filter(payment => !payment.invoice));
    return group;
  }).sort((left, right) => left.name.localeCompare(right.name));
}

function invoiceBalance(invoice, payments) {
  if (['Draft', 'Paid', 'Cancelled'].includes(invoice.status)) return 0;
  const received = sumRows(payments.filter(payment =>
    Number(payment.invoice) === Number(invoice.id) &&
    ['Posted', 'Paid', 'Reconciled'].includes(payment.status)
  ));
  return Math.max(0, Number(invoice.amount || 0) - received);
}

function reportDateMatches(value) {
  if (!value) return !state.reportFrom && !state.reportTo;
  return (!state.reportFrom || value >= state.reportFrom) &&
    (!state.reportTo || value <= state.reportTo);
}

function renderClientFinancialReport() {
  const groups = reportClientGroups();
  if (!groups.some(group => group.key === state.reportClientKey)) {
    state.reportClientKey = groups[0]?.key || '';
  }

  const ledger = $('clientLedgerTable');
  if (!ledger) return;
  if (!groups.length) {
    ledger.innerHTML = emptyStateMarkup('No client-linked projects yet', 'Add a Client Name to a project to build a client-wise contract and payment history.', 'users');
    $('invoiceDueSchedule').innerHTML = emptyStateMarkup('No invoice due dates yet', 'Invoices with due dates will appear here.', 'calendar');
    $('clientHistoryTable').innerHTML = emptyStateMarkup('No client history yet', 'Select a client to see its date-wise project and financial activity.', 'activity');
    return;
  }

  ledger.innerHTML = '<div class="ledger-note">Received totals include Posted, Paid and Reconciled payments. Link a payment to its invoice to calculate invoice-level balances; unlinked receipts still count against the contract balance.</div>' +
    '<div class="table-wrap"><table class="data-table ledger-table"><thead><tr><th>Client</th><th>Projects</th><th>Contract value</th><th>Received</th><th>Contract due</th><th>Invoice due</th><th>Unallocated</th></tr></thead><tbody>' +
      groups.map(group =>
        '<tr class="' + (group.key === state.reportClientKey ? 'ledger-selected' : '') + '" data-sort-id="' + esc(group.key) + '">' +
          '<td><button class="ledger-client-button" data-report-client="' + esc(group.key) + '" type="button">' + esc(group.name) + '</button></td>' +
          '<td>' + group.projects.length + '</td><td>' + money(group.contractValue) + '</td><td>' + money(group.received) + '</td>' +
          '<td class="ledger-balance">' + money(group.contractDue) + '</td><td>' + money(group.invoiceDue) + '</td><td>' + money(group.unallocatedReceipts) + '</td>' +
        '</tr>'
      ).join('') +
    '</tbody></table></div>';

  const invoiceRows = groups.flatMap(group => group.invoices
    .map(invoice => ({ group, invoice, balance: invoiceBalance(invoice, group.payments) }))
    .filter(item => item.balance > 0 && item.invoice.due_date && reportDateMatches(item.invoice.due_date))
  ).sort((left, right) =>
    left.invoice.due_date.localeCompare(right.invoice.due_date) ||
    left.group.name.localeCompare(right.group.name)
  );
  const undatedInvoiceCount = groups.reduce((count, group) =>
    count + group.invoices.filter(invoice => invoiceBalance(invoice, group.payments) > 0 && !invoice.due_date).length, 0
  );
  const schedule = $('invoiceDueSchedule');
  schedule.innerHTML = (undatedInvoiceCount
    ? '<div class="ledger-note">' + undatedInvoiceCount + ' outstanding invoice' + (undatedInvoiceCount === 1 ? ' has' : 's have') + ' no due date and is not included in this dated schedule.</div>'
    : '') + (invoiceRows.length
    ? '<div class="table-wrap"><table class="data-table ledger-table"><thead><tr><th>Due date</th><th>Client</th><th>Invoice</th><th>Project</th><th>Amount due</th></tr></thead><tbody>' +
      invoiceRows.map(item => {
        const overdue = item.invoice.due_date && item.invoice.due_date < todayISO();
        return '<tr data-sort-id="' + item.invoice.id + '"><td><span class="status-badge ' + (overdue ? 'overdue' : item.invoice.due_date ? 'active' : 'pending') + '">' +
          dateLabel(item.invoice.due_date) + '</span></td><td>' + esc(item.group.name) +
          '</td><td>' + esc(item.invoice.name) + '</td><td>' + esc(getRecord(item.invoice.project)?.name || '—') +
          '</td><td class="ledger-balance">' + money(item.balance) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>'
    : '<div class="empty-state compact-empty"><strong>No dated invoices in this range</strong><p>Adjust the dates or review invoice statuses.</p></div>');

  const selected = groups.find(group => group.key === state.reportClientKey);
  $('clientHistoryTitle').textContent = selected.name + ' — complete history';
  $('clientHistorySubtitle').textContent = selected.projects.length + ' linked project' + (selected.projects.length === 1 ? '' : 's') + '; transactions shown by activity date.';
  const history = selected.records.filter(row => reportDateMatches(row.date))
    .sort((left, right) => left.date.localeCompare(right.date) || left.id - right.id);
  $('clientHistoryTable').innerHTML = history.length
    ? '<div class="table-wrap"><table class="data-table ledger-table"><thead><tr><th>Date</th><th>Type</th><th>Record</th><th>Project</th><th>Due date</th><th>Amount</th><th>Status</th></tr></thead><tbody>' +
      history.map(row =>
        '<tr data-sort-id="' + row.id + '"><td>' + dateLabel(row.date) + '</td><td>' + esc(row.kind) + '</td><td><strong>' + esc(row.name) + '</strong>' +
        (row.ref ? '<small class="ledger-ref">' + esc(row.ref) + '</small>' : '') + '</td><td>' +
        esc(row.kind === 'Projects' ? row.name : getRecord(row.project)?.name || '—') + '</td><td>' +
        (row.kind === 'Invoices' ? (row.due_date ? dateLabel(row.due_date) : 'Not set') : '—') +
        '</td><td>' + money(row.amount) + '</td><td><span class="status-badge ' + statusClass(row.status) + '">' + esc(row.status) + '</span></td></tr>'
      ).join('') +
      '</tbody></table></div>'
    : emptyStateMarkup('No records in this date range', 'Adjust the activity dates to see this client’s history.', 'activity');

  $$('[data-report-client]', ledger).forEach(button => {
    button.onclick = () => {
      state.reportClientKey = button.dataset.reportClient;
      renderClientFinancialReport();
    };
  });
  enableReordering($('appView'), 'Reports');
}

function exportClientLedger() {
  const groups = reportClientGroups();
  if (!groups.length) {
    showToast('Nothing to export', 'Add a client-linked project first.', true);
    return;
  }
  const columns = ['Client', 'Projects', 'Contract value', 'Received', 'Contract due', 'Invoice due', 'Unallocated receipts'];
  const rows = groups.map(group => [
    group.name,
    group.projects.length,
    (group.contractValue / 100).toFixed(2),
    (group.received / 100).toFixed(2),
    (group.contractDue / 100).toFixed(2),
    (group.invoiceDue / 100).toFixed(2),
    (group.unallocatedReceipts / 100).toFixed(2)
  ]);
  const csv = value => '"' + String(value ?? '').replace(/^[\s]*[=+@-]/, "'$&").replaceAll('"', '""') + '"';
  const blob = new Blob(['\ufeff' + [columns, ...rows].map(row => row.map(csv).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'client-financial-summary.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function buildInsights() {
  const overdue = actionItems()[0][2] || 0;
  const unpaid = recordKindRows('Invoices').filter(row => row.status !== 'Paid');
  const projects = recordKindRows('Projects');
  const completed = projects.filter(row => row.status === 'Completed').length;
  const expenses = recordKindRows('Expenses');
  const collections = recordKindRows('Payments');
  const recommendations = [];
  if (overdue) recommendations.push('Review ' + overdue + ' overdue task' + (overdue === 1 ? '' : 's') + ' and assign a next action.');
  if (unpaid.length) recommendations.push('Follow up on ' + unpaid.length + ' unpaid invoice' + (unpaid.length === 1 ? '' : 's') + ' worth ' + money(sumRows(unpaid)) + '.');
  if (projects.length && completed === projects.length) recommendations.push('All project records are marked completed. Confirm whether the portfolio needs new work.');
  if (!recommendations.length) recommendations.push(state.all.length ? 'No urgent data-backed recommendation is available right now.' : 'Create a few records to unlock business observations.');

  return {
    summary: state.all.length ? state.all.length + ' records are currently available across ' + new Set(state.all.map(row => row.kind)).size + ' modules.' : 'The workspace is ready for its first business records.',
    projectHealth: projects.length ? completed + ' of ' + projects.length + ' project records are marked Completed.' : 'No project records are available yet.',
    finance: collections.length || expenses.length ? money(sumRows(collections)) + ' collected and ' + money(sumRows(expenses)) + ' recorded as expenses.' : 'No payment or expense records are available yet.',
    recommendations
  };
}

function renderAssistant() {
  const insights = buildInsights();
  $('appView').innerHTML =
    pageIntro('INTELLIGENCE LAYER', 'Business assistant', 'A practical summary of the signals in your workspace, with a clear unavailable state until an AI provider is configured.', buttonMarkup('Open settings', 'assistantSettings', 'button-ghost', 'settings')) +
    '<div class="ai-status">' + icon('bot') + '<div><strong>AI provider not configured</strong><p>These observations are calculated locally from your real records. No external data is sent.</p></div></div>' +
    '<div class="insight-grid">' +
      '<article class="insight-card"><div class="insight-card-header"><span class="metric-icon blue">' + icon('activity') + '</span><h3>Daily business summary</h3></div><p>' + esc(insights.summary) + '</p></article>' +
      '<article class="insight-card"><div class="insight-card-header"><span class="metric-icon green">' + icon('target') + '</span><h3>Project health</h3></div><p>' + esc(insights.projectHealth) + '</p></article>' +
      '<article class="insight-card"><div class="insight-card-header"><span class="metric-icon gold">' + icon('wallet') + '</span><h3>Financial insight</h3></div><p>' + esc(insights.finance) + '</p></article>' +
    '</div>' +
    '<section class="panel settings-card"><div class="panel-heading"><h2>Recommendations</h2><p>Generated from current task, project and finance records.</p></div><ul class="insight-list">' + insights.recommendations.map(item => '<li>' + esc(item) + '</li>').join('') + '</ul></section>';

  mountIcons($('appView'));
  $('assistantSettings').onclick = () => navigate('Settings');
  enableReordering($('appView'), 'Assistant');
}

function notifications() {
  const today = todayISO();
  const nextWeek = new Date(dateFromISO(today));
  nextWeek.setDate(nextWeek.getDate() + 7);
  const items = [];
  const overdue = state.all.filter(row => row.kind === 'Tasks' && row.date < today && !['Completed', 'Cancelled'].includes(row.status));
  const unpaid = state.all.filter(row => row.kind === 'Invoices' && row.status !== 'Paid');
  const visits = state.all.filter(row => row.kind === 'Site Visits' && row.date === today);
  const approvals = state.all.filter(row => ['Invoices', 'Quotations'].includes(row.kind) && row.status === 'Pending');
  const upcoming = state.all.filter(row =>
    ['Tasks', 'Site Visits'].includes(row.kind) &&
    row.date > today &&
    row.date <= isoFromDate(nextWeek) &&
    !['Completed', 'Cancelled'].includes(row.status)
  );
  if (overdue.length) items.push({ icon: 'alert-triangle', tone: 'red', title: overdue.length + ' overdue task' + (overdue.length === 1 ? '' : 's'), detail: 'Review task owners and dates.', kind: 'Tasks' });
  if (unpaid.length) items.push({ icon: 'file-text', tone: 'amber', title: unpaid.length + ' unpaid invoice' + (unpaid.length === 1 ? '' : 's'), detail: money(sumRows(unpaid)) + ' outstanding.', kind: 'Invoices' });
  if (visits.length) items.push({ icon: 'map-pin', tone: 'blue', title: visits.length + ' site visit' + (visits.length === 1 ? '' : 's') + ' today', detail: 'Open the site visit schedule.', kind: 'Site Visits' });
  if (approvals.length) items.push({ icon: 'clock', tone: 'purple', title: approvals.length + ' pending approval' + (approvals.length === 1 ? '' : 's'), detail: 'Commercial records need review.', kind: 'Quotations' });
  if (upcoming.length) items.push({ icon: 'calendar', tone: 'green', title: upcoming.length + ' upcoming deadline' + (upcoming.length === 1 ? '' : 's'), detail: 'Scheduled in the next seven days.', kind: 'Tasks' });
  return items;
}

function notificationMarkup(items) {
  if (!items.length) return '<div class="empty-state"><span class="empty-icon">' + icon('circle-check') + '</span><strong>All clear</strong><p>No live alerts are waiting in the current records.</p></div>';
  return items.map(item =>
    '<button class="notification-item" type="button" data-notification-kind="' + esc(item.kind) + '">' +
      '<span class="action-icon ' + item.tone + '">' + icon(item.icon) + '</span>' +
      '<span><strong>' + esc(item.title) + '</strong><p>' + esc(item.detail) + '</p><span class="notification-time">Live from workspace data</span></span>' +
    '</button>'
  ).join('');
}

function updateNotificationBadge() {
  const items = notifications();
  const badge = $('notificationCount');
  badge.textContent = items.length;
  badge.hidden = !items.length;
  $('notificationSubtitle').textContent = items.length ? items.length + ' live alert' + (items.length === 1 ? '' : 's') : 'Live workspace alerts';
  $('notificationList').innerHTML = notificationMarkup(items);
  mountIcons($('notificationList'));
  enableReordering($('notificationPanel'), 'Notifications');
  $$('[data-notification-kind]', $('notificationList')).forEach(button => {
    button.onclick = () => {
      closeFloatingPanels();
      navigate(button.dataset.notificationKind);
    };
  });
}

function renderNotificationsPage() {
  const items = notifications();
  $('appView').innerHTML =
    pageIntro('WORKSPACE SIGNALS', 'Notifications', 'Stay ahead of the tasks, payments and dates that are visible in your current records.', buttonMarkup('Refresh data', 'refreshNotifications', 'button-ghost', 'refresh')) +
    '<section class="panel"><div class="panel-header"><div class="panel-heading"><h2>Live alerts</h2><p>' + items.length + ' notification' + (items.length === 1 ? '' : 's') + ' from the workspace</p></div></div><div class="notification-list">' + notificationMarkup(items) + '</div></section>';
  mountIcons($('appView'));
  $('refreshNotifications').onclick = loadData;
  $$('[data-notification-kind]', $('appView')).forEach(button => {
    button.onclick = () => navigate(button.dataset.notificationKind);
  });
  enableReordering($('appView'), 'Notifications');
}

function renderSettings() {
  $('appView').innerHTML =
    pageIntro('WORKSPACE CONFIGURATION', 'Settings', 'Tune local workspace preferences without changing the underlying business records.', '') +
    '<div class="settings-grid">' +
      '<section class="panel settings-card"><h2>Appearance</h2><p>Keep the workspace comfortable for long operational sessions.</p>' +
        '<div class="setting-row"><span><strong>Light-blue workspace</strong><small>White surfaces, blue accents and consistent light mode.</small></span><span class="status-badge active">Active</span></div>' +
        '<div class="setting-row"><span><strong>Collapsed navigation</strong><small>Give tables more horizontal space.</small></span><label class="switch"><input id="collapsedNavSwitch" type="checkbox"><span></span></label></div>' +
      '</section>' +
      '<section class="panel settings-card"><h2>Data workspace</h2><p>These values describe the current local deployment.</p>' +
        '<div class="setting-row"><span><strong>Storage</strong><small>SQLite records on this machine.</small></span><span class="status-badge active">Connected</span></div>' +
        '<div class="setting-row"><span><strong>Access model</strong><small>Authentication was intentionally removed.</small></span><span class="status-badge pending">Open</span></div>' +
        '<div class="setting-row"><span><strong>Data records</strong><small>Current rows across all modules.</small></span><strong>' + state.all.length + '</strong></div>' +
      '</section>' +
      '<section class="panel settings-card"><h2>Keyboard shortcuts</h2><p>Move around the workspace without leaving the keyboard.</p>' +
        '<div class="setting-row"><span><strong>Command palette</strong><small>Jump to modules and actions.</small></span><kbd>Ctrl K</kbd></div>' +
        '<div class="setting-row"><span><strong>New record</strong><small>Open the structured record form.</small></span><kbd>N</kbd></div>' +
        '<div class="setting-row"><span><strong>Help</strong><small>Open the shortcut guide.</small></span><kbd>?</kbd></div>' +
      '</section>' +
      '<section class="panel settings-card"><h2>Data safety</h2><p>Exports are generated locally from the current records. Back up the SQLite file while the server is stopped.</p><button class="button button-primary button-sm" id="settingsExport">' + icon('download') + 'Export all records</button></section>' +
    '</div>';

  mountIcons($('appView'));
  const collapsedSwitch = $('collapsedNavSwitch');
  collapsedSwitch.checked = $('appShell').classList.contains('sidebar-collapsed');
  collapsedSwitch.onchange = () => toggleSidebar(collapsedSwitch.checked);
  $('settingsExport').onclick = () => exportRecords('Dashboard', 'csv');
  enableReordering($('appView'), 'Settings');
}

function renderDetailAfterNavigation() {
  if (state.detailId) setTimeout(renderDetail, 0);
}

function configureEditorForKind(kind, record = null, globalCreate = false) {
  const form = $('recordForm');
  const definition = moduleDefinition(kind);
  const dueDateOnlyEdit = kind === 'Invoices' && Boolean(record);
  const fields = new Set(dueDateOnlyEdit ? ['due_date'] : definition.fields || []);
  if (!dueDateOnlyEdit) {
    fields.add('name');
    fields.add('date');
    fields.add('status');
    fields.add('notes');
  }
  form.querySelectorAll('[data-form-field]').forEach(wrapper => {
    const field = wrapper.dataset.formField;
    wrapper.hidden = field === 'kind' ? !globalCreate : !fields.has(field);
  });

  const labels = {
    name: kind === 'Clients' ? 'Client name' : kind === 'Projects' ? 'Project name' : kind === 'Sites' ? 'Site name' :
      kind === 'Daily Progress' ? 'Progress title' : kind === 'Drawings' ? 'Drawing title' : 'Record name',
    clientName: 'Client Name',
    project: 'Project relationship',
    invoice: 'Invoice (optional)',
    due_date: 'Due date',
    amount: kind === 'Projects' ? 'Contract value (INR)' : kind === 'Materials' ? 'Estimated value (INR)' : 'Amount (INR)',
    date: kind === 'Site Visits' ? 'Visit date' : kind === 'Daily Progress' ? 'Progress date' : 'Date',
    status: kind === 'Tasks' ? 'Task status' : kind === 'Invoices' ? 'Invoice status' : 'Status',
    ref: kind === 'Drawings' ? 'Drawing number' : 'Reference',
    notes: kind === 'Daily Progress' ? 'Progress notes' : kind === 'Drawings' ? 'Revision notes' : 'Notes'
  };
  Object.entries(labels).forEach(([field, label]) => {
    const node = form.querySelector('[data-field-label="' + field + '"]');
    if (node) node.textContent = label;
  });

  const statuses = definition.statuses.slice();
  if (record?.status && !statuses.includes(record.status)) statuses.unshift(record.status);
  form.elements.status.innerHTML = statuses.map(status => '<option value="' + esc(status) + '">' + esc(status) + '</option>').join('');
  form.elements.kind.disabled = Boolean(record) || !globalCreate;
  form.elements.name.placeholder = kind === 'Clients' ? 'e.g. Sharma Developers Pvt. Ltd.' :
    kind === 'Projects' ? 'e.g. Riverside Residency phase 2' :
    kind === 'Tasks' ? 'e.g. Approve slab reinforcement plan' : 'Add a clear record title';
  form.elements.notes.placeholder = kind === 'Daily Progress' ? 'What changed on site today?' : 'Add context, next steps or site notes...';
  form.elements.amount.required = ['Payments', 'Expenses', 'Invoices'].includes(kind);
  form.elements.ref.required = ['Payments', 'Expenses', 'Invoices'].includes(kind);
  form.elements.clientName.required = kind === 'Projects';
  form.elements.project.required = ['Payments', 'Expenses', 'Invoices'].includes(kind);
  form.elements.due_date.required = kind === 'Invoices';
  $('formTitle').textContent = dueDateOnlyEdit ? 'Update invoice due date' : record ? 'Edit ' + singular(kind) : (globalCreate ? 'New record' : definition.action);
  $('formSubtitle').textContent = dueDateOnlyEdit
    ? 'Invoice values are locked; only the due date can be updated.'
    : record ? 'Update this record and its connected CRM context.' : definition.action + ' with fields tailored for ' + kind + '. Linked records update across the workspace automatically.';
}

function openEditor(record = null, defaultKind = '') {
  const form = $('recordForm');
  form.reset();
  $('formError').textContent = '';
  form.elements.id.value = record?.id || '';
  populateKindOptions();
  const kind = record?.kind || (selectableRecordKinds.includes(defaultKind) ? defaultKind : 'Projects');
  form.elements.kind.value = kind;
  configureEditorForKind(kind, record, !record && !defaultKind);
  form.elements.name.value = record?.name || '';
  form.elements.amount.value = record ? (Number(record.amount) / 100).toFixed(2) : '';
  form.elements.date.value = record?.date || todayISO();
  form.elements.due_date.value = record?.due_date || '';
  form.elements.status.value = record?.status || moduleDefinition(kind).statuses[0];
  form.elements.ref.value = record?.ref || '';
  form.elements.notes.value = record?.notes || '';
  fillRelationshipOptions(record);
  $('editorDialog').showModal();
  mountIcons($('editorDialog'));
}

function populateKindOptions() {
  $('recordForm').elements.kind.innerHTML = selectableRecordKinds.map(kind => '<option value="' + esc(kind) + '">' + esc(kind) + '</option>').join('');
}

function fillRelationshipOptions(record = null) {
  const form = $('recordForm');
  const currentProject = record?.project || form.elements.project.value || '';
  const currentInvoice = record?.invoice || form.elements.invoice.value || '';
  const linkedClient = record?.client ? getRecord(record.client) : null;
  form.elements.client.value = record?.client || '';
  form.elements.site.value = record?.site || '';
  if (record?.kind === 'Projects') form.elements.clientName.value = linkedClient?.name || '';
  $('clientNameOptions').innerHTML = Array.from(new Map(
    recordKindRows('Clients')
      .map(row => [row.name.trim().replace(/\s+/g, ' ').toLowerCase(), row.name.trim().replace(/\s+/g, ' ')])
      .filter(([key]) => key)
  ).values()).sort((left, right) => left.localeCompare(right)).map(name =>
    '<option value="' + esc(name) + '"></option>'
  ).join('');
  const project = form.elements.project;
  project.innerHTML = '<option value="">Not selected</option>' +
    recordKindRows('Projects').map(row => '<option value="' + row.id + '">' + esc(row.name) + '</option>').join('');
  project.value = currentProject;
  populateInvoiceOptions(currentProject, currentInvoice);
}

function populateInvoiceOptions(projectId = '', selectedInvoice = '') {
  const invoice = $('recordForm').elements.invoice;
  invoice.innerHTML = '<option value="">Not linked</option>' +
    recordKindRows('Invoices')
      .filter(row => row.status !== 'Cancelled' && (!projectId || Number(row.project) === Number(projectId)))
      .map(row => '<option value="' + row.id + '">' + esc(row.name) + '</option>').join('');
  invoice.value = selectedInvoice;
}

async function submitRecord(event) {
  event.preventDefault();
  const form = $('recordForm');
  const record = Object.fromEntries(new FormData(form));
  record.kind = form.elements.kind.value;
  record.id = Number(record.id) || null;
  record.amount = Math.round(Number(record.amount || 0) * 100);
  const drawingFiles = Array.from(form.elements.drawingImages.files || []);
  delete record.drawingImages;
  const allowedImageTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  const invalidImage = drawingFiles.find(file => file.size > 1048576 || !allowedImageTypes.includes(file.type));
  if (invalidImage) {
    $('formError').textContent = invalidImage.size > 1048576
      ? 'Each reference image must be 1 MB or smaller.'
      : 'Use a PNG, JPG, WebP or GIF reference image.';
    return;
  }
  ['client', 'project', 'site', 'invoice'].forEach(field => {
    record[field] = Number(record[field]) || null;
  });
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  $('formError').textContent = '';
  let recordSaved = false;
  try {
    const result = await request('records', { method: 'POST', body: JSON.stringify(record) });
    recordSaved = true;
    const wasNewRecord = !record.id;
    record.id = result.id;
    form.elements.id.value = String(result.id);
    for (const file of drawingFiles) {
      await request('records/' + result.id + '/images', {
        method: 'POST',
        headers: {
          'Content-Type': file.type,
          'X-File-Name': encodeURIComponent(file.name)
        },
        body: file
      });
    }
    $('editorDialog').close();
    await loadData();
    showToast(
      wasNewRecord ? 'Record created' : 'Record updated',
      result.followUpTaskId
        ? 'A follow-up task is scheduled for 14 days from today and linked to this client.'
        : 'The workspace is up to date.'
    );
  } catch (error) {
    $('formError').textContent = recordSaved && record.kind === 'Drawings'
      ? 'Drawing saved, but an image upload failed: ' + error.message
      : error.message;
  } finally {
    submit.disabled = false;
  }
}

function askConfirm(title, message) {
  $('confirmTitle').textContent = title;
  $('confirmMessage').textContent = message;
  $('confirmDialog').showModal();
  return new Promise(resolve => {
    state.confirmResolver = resolve;
  });
}

function finishConfirm(value) {
  const resolver = state.confirmResolver;
  state.confirmResolver = null;
  if ($('confirmDialog').open) $('confirmDialog').close();
  if (resolver) resolver(value);
}

async function deleteRecord(record) {
  if (!record) return;
  const accepted = await askConfirm('Delete this record?', 'This will remove ' + record.name + ' from the workspace. Linked records cannot be deleted.');
  if (!accepted) return;
  try {
    await request('records/' + record.id, { method: 'DELETE' });
    state.detailId = null;
    await loadData();
    showToast('Record deleted', record.name + ' was removed from the workspace.');
  } catch (error) {
    showToast('Delete blocked', error.message, true);
  }
}

function exportRecords(kind, format = 'csv') {
  const rows = filteredRows(kind);
  if (!rows.length) {
    showToast('Nothing to export', 'Adjust the filters or create records first.', true);
    return;
  }
  const columns = ['id', 'kind', 'name', 'client', 'project', 'invoice', 'amount', 'date', 'due_date', 'status', 'ref', 'notes'];
  const values = row => columns.map(key => {
    if (key === 'amount') return (Number(row[key] || 0) / 100).toFixed(2);
    if (['client', 'project', 'invoice'].includes(key)) return getRecord(row[key])?.name || '';
    return row[key] ?? '';
  });
  let blob;
  let filename;
  if (format === 'excel') {
    const table = '<table><tr>' + columns.map(key => '<th>' + esc(key) + '</th>').join('') + '</tr>' +
      rows.map(row => '<tr>' + values(row).map(value => '<td>' + esc(value) + '</td>').join('') + '</tr>').join('') + '</table>';
    blob = new Blob(['<html><head><meta charset="utf-8"></head><body>' + table + '</body></html>'], { type: 'application/vnd.ms-excel' });
    filename = 'marwal-records.xls';
  } else {
    const safe = value => '"' + String(value ?? '').replace(/^[\s]*[=+@-]/, "'$&").replaceAll('"', '""') + '"';
    blob = new Blob(['\ufeff' + [columns.join(','), ...rows.map(row => values(row).map(safe).join(','))].join('\n')], { type: 'text/csv;charset=utf-8' });
    filename = 'marwal-records.csv';
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  showToast('Export ready', rows.length + ' record' + (rows.length === 1 ? '' : 's') + ' exported locally.');
}

function showToast(title, message, error = false) {
  const toast = document.createElement('div');
  toast.className = 'toast' + (error ? ' error' : '');
  toast.innerHTML = icon(error ? 'alert-triangle' : 'circle-check') + '<div><strong>' + esc(title) + '</strong><p>' + esc(message) + '</p></div>';
  $('toastRegion').append(toast);
  setTimeout(() => toast.remove(), 4200);
}

function applyLightTheme() {
  document.body.classList.remove('dark');
  localStorage.setItem('theme', 'light');
}

function toggleSidebar(force) {
  const collapsed = force ?? !$('appShell').classList.contains('sidebar-collapsed');
  $('appShell').classList.toggle('sidebar-collapsed', collapsed);
  localStorage.setItem('sidebarCollapsed', collapsed ? '1' : '0');
}

function toggleMobileMenu(force) {
  const open = force ?? !$('sidebar').classList.contains('mobile-open');
  $('sidebar').classList.toggle('mobile-open', open);
  $('mobileBackdrop').hidden = !open;
  $('mobileMenu').setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

function closeFloatingPanels() {
  $('notificationPanel').hidden = true;
  $('profilePopover').hidden = true;
  $('profileButton').setAttribute('aria-expanded', 'false');
}

function openCommand() {
  $('commandDialog').showModal();
  $('commandInput').value = '';
  state.commandIndex = 0;
  renderCommands();
  $('commandInput').focus();
}

function commandItems() {
  const modules = navGroups.flatMap(group => group.items.map(item => ({ label: item[0], view: item[1], icon: item[2], detail: 'Open module' })));
  return [
    { label: 'New record', action: () => openEditor(), icon: 'plus', detail: 'Create a structured business record' },
    { label: 'Export current view', action: () => exportRecords(selectableRecordKinds.includes(state.current) ? state.current : 'Dashboard', 'csv'), icon: 'download', detail: 'Download the current records as CSV' },
    ...modules.map(item => ({ ...item, action: () => navigate(item.view) }))
  ];
}

function renderCommands() {
  const query = $('commandInput').value.trim().toLowerCase();
  const items = commandItems().filter(item => !query || (item.label + ' ' + item.detail).toLowerCase().includes(query));
  state.commandItems = items;
  state.commandIndex = Math.min(state.commandIndex, Math.max(0, items.length - 1));
  $('commandList').innerHTML = items.length ? items.map((item, index) =>
    '<button class="command-item ' + (index === state.commandIndex ? 'selected' : '') + '" type="button" data-command-index="' + index + '">' +
      '<span class="command-item-icon">' + icon(item.icon) + '</span><span><strong>' + esc(item.label) + '</strong><small>' + esc(item.detail) + '</small></span><kbd>Enter</kbd></button>'
  ).join('') : emptyStateMarkup('No commands found', 'Try a module name or action.');
  mountIcons($('commandList'));
  $$('[data-command-index]', $('commandList')).forEach(button => {
    button.onclick = () => {
      const item = state.commandItems[Number(button.dataset.commandIndex)];
      $('commandDialog').close();
      if (item) item.action();
    };
  });
}

function wireStaticControls() {
  initializeReordering();
  populateKindOptions();
  renderNav();
  applyLightTheme();
  toggleSidebar(localStorage.getItem('sidebarCollapsed') === '1');
  $('quickCreate').onclick = () => openEditor();
  $('mobileMenu').onclick = () => toggleMobileMenu();
  $('mobileBackdrop').onclick = () => toggleMobileMenu(false);
  $('sidebarCollapse').onclick = () => toggleSidebar();
  $('notificationButton').onclick = () => {
    const panel = $('notificationPanel');
    panel.hidden = !panel.hidden;
    $('profilePopover').hidden = true;
    if (!panel.hidden) updateNotificationBadge();
  };
  $('closeNotifications').onclick = () => { $('notificationPanel').hidden = true; };
  $('profileButton').onclick = () => {
    const popover = $('profilePopover');
    popover.hidden = !popover.hidden;
    $('profileButton').setAttribute('aria-expanded', String(!popover.hidden));
  };
  $('profileSettings').onclick = () => { closeFloatingPanels(); navigate('Settings'); };
  $('profileClose').onclick = closeFloatingPanels;
  $('search').oninput = event => {
    state.query = event.target.value;
    state.page = 1;
    render();
  };
  $('search').onkeydown = event => {
    if (event.key === 'Enter' && state.query.trim()) {
      state.current = 'Dashboard';
      render();
    }
  };
  $('recordForm').addEventListener('submit', submitRecord);
  $('closeEditor').onclick = () => $('editorDialog').close();
  $('cancelEditor').onclick = () => $('editorDialog').close();
  $('recordForm').elements.kind.onchange = event => {
    configureEditorForKind(event.target.value, null, true);
    fillRelationshipOptions();
  };
  $('recordForm').elements.project.onchange = () => {
    $('recordForm').elements.client.value = '';
    $('recordForm').elements.site.value = '';
    const project = $('recordForm').elements.project.value;
    const selectedInvoice = getRecord($('recordForm').elements.invoice.value);
    const invoiceId = selectedInvoice && Number(selectedInvoice.project) === Number(project) ? selectedInvoice.id : '';
    populateInvoiceOptions(project, invoiceId);
  };
  $('recordForm').elements.invoice.onchange = () => {
    const invoice = getRecord($('recordForm').elements.invoice.value);
    if (!invoice) return;
    $('recordForm').elements.project.value = invoice.project || '';
    $('recordForm').elements.client.value = invoice.client || '';
    $('recordForm').elements.site.value = '';
    populateInvoiceOptions(invoice.project, invoice.id);
  };
  $('confirmCancel').onclick = () => finishConfirm(false);
  $('confirmAccept').onclick = () => finishConfirm(true);
  $('commandInput').oninput = renderCommands;
  $('commandInput').onkeydown = event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      state.commandIndex = Math.min(state.commandIndex + 1, state.commandItems.length - 1);
      renderCommands();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      state.commandIndex = Math.max(0, state.commandIndex - 1);
      renderCommands();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = state.commandItems[state.commandIndex];
      $('commandDialog').close();
      if (item) item.action();
    }
  };
  document.addEventListener('click', event => {
    if (!$('profilePopover').contains(event.target) && !$('profileButton').contains(event.target)) {
      $('profilePopover').hidden = true;
      $('profileButton').setAttribute('aria-expanded', 'false');
    }
    if (!$('notificationPanel').contains(event.target) && !$('notificationButton').contains(event.target)) {
      $('notificationPanel').hidden = true;
    }
  });
  document.addEventListener('keydown', event => {
    const tag = document.activeElement?.tagName;
    const editing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openCommand();
    } else if (!editing && event.key.toLowerCase() === 'n') {
      event.preventDefault();
      openEditor();
    } else if (!editing && event.key === '?') {
      event.preventDefault();
      openCommand();
    } else if (event.key === 'Escape') {
      if ($('commandDialog').open) $('commandDialog').close();
      if ($('editorDialog').open) $('editorDialog').close();
      if ($('confirmDialog').open) finishConfirm(false);
      closeFloatingPanels();
    }
  });
  mountIcons(document);
}

wireStaticControls();
loadData();
setInterval(() => {
  if (!document.hidden && !$('editorDialog').open) loadData();
}, 15000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !$('editorDialog').open) loadData();
});

