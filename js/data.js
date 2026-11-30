/* Application data layer and seed data for ClientFlow CRM. */
(function (global) {
  'use strict';

  const Data = {
    state: null
  };

  const STATUSES = ['Active', 'Inactive', 'Lead', 'Prospect'];
  const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Converted', 'Lost'];
  const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
  const SOURCES = ['Website', 'Referral', 'Cold Call', 'Social Media', 'Email Campaign', 'Event', 'Partner'];
  const INTERACTION_TYPES = ['Email', 'Phone Call', 'Meeting', 'Follow-up', 'Note'];

  Data.constants = {
    customerStatuses: STATUSES,
    leadStatuses: LEAD_STATUSES,
    priorities: PRIORITIES,
    sources: SOURCES,
    interactionTypes: INTERACTION_TYPES
  };

  function seedUsers() {
    return [
      { id: 'user_admin', name: 'Avery Admin', email: 'admin@clientflow.com', password: 'Admin@123', role: 'Admin', createdAt: new Date('2026-01-02T09:00:00').toISOString() },
      { id: 'user_manager', name: 'Morgan Manager', email: 'manager@clientflow.com', password: 'Manager@123', role: 'Manager', createdAt: new Date('2026-01-05T09:00:00').toISOString() },
      { id: 'user_agent', name: 'Alex Agent', email: 'agent@clientflow.com', password: 'Agent@123', role: 'Agent', createdAt: new Date('2026-01-08T09:00:00').toISOString() }
    ];
  }

  function seedCustomers() {
    const companies = ['Northwind Traders', 'BluePeak Media', 'Cobalt Systems', 'Vertex Logistics', 'Summit Retail', 'Apex Manufacturing', 'BrightWave Labs', 'Pioneer Health', 'Metro Finance', 'Orion Software'];
    const cities = ['Austin', 'Denver', 'Seattle', 'Chicago', 'Boston', 'Atlanta', 'Miami', 'Dallas'];
    const states = ['TX', 'CO', 'WA', 'IL', 'MA', 'GA', 'FL', 'TX'];
    const firstNames = ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'James', 'Mia', 'Benjamin', 'Charlotte', 'Elijah', 'Amelia', 'Ella'];
    const lastNames = ['Reed', 'Patel', 'Carter', 'Nguyen', 'Brooks', 'Hughes', 'Diaz', 'Foster', 'Bennett', 'Gray', 'Price', 'Ward', 'Cole', 'Hayes', 'Myers', 'Coleman'];
    const result = [];
    for (let i = 0; i < 16; i++) {
      const company = companies[i % companies.length];
      const status = i % 5 === 0 ? 'Inactive' : (i % 3 === 0 ? 'Prospect' : 'Active');
      const created = new Date(2026, i % 6, (i * 3) % 27 + 1);
      result.push({
        id: 'cust_' + String(i + 1).padStart(3, '0'),
        name: firstNames[i] + ' ' + lastNames[i],
        email: (firstNames[i] + '.' + lastNames[i]).toLowerCase() + '@' + company.toLowerCase().replace(/[^a-z]/g, '') + '.example',
        phone: '+1 (555) ' + String(200 + i) + '-' + String(1000 + i * 7).slice(-4),
        company: company,
        jobTitle: ['Operations Manager', 'Procurement Lead', 'IT Director', 'Sales Manager', 'Finance Analyst'][i % 5],
        status: status,
        address: (100 + i * 12) + ' Market Street',
        city: cities[i % cities.length],
        state: states[i % states.length],
        country: 'United States',
        source: SOURCES[i % SOURCES.length],
        notes: 'Seeded demo customer record for ' + company + '.',
        createdAt: created.toISOString(),
        updatedAt: created.toISOString()
      });
    }
    return result;
  }

  function seedLeads() {
    const companies = ['Helix Dynamics', 'Aurora Retail', 'Quantum Freight', 'Lumen Health', 'Atlas Finance', 'Nova Software', 'Prime Manufacturing', 'Crest Logistics'];
    const firstNames = ['Harper', 'Lucas', 'Evelyn', 'Henry', 'Abigail', 'Alexander', 'Emily', 'Daniel'];
    const lastNames = ['Sullivan', 'Chavez', 'Bryant', 'Russell', 'Griffin', 'Hayes', 'Jenkins', 'Long'];
    const result = [];
    for (let i = 0; i < 12; i++) {
      const created = new Date(2026, i % 5, (i * 4) % 25 + 1);
      const expected = new Date(created);
      expected.setDate(expected.getDate() + 14 + i * 3);
      result.push({
        id: 'lead_' + String(i + 1).padStart(3, '0'),
        name: firstNames[i % firstNames.length] + ' ' + lastNames[i % lastNames.length],
        company: companies[i % companies.length],
        email: (firstNames[i % firstNames.length] + '.' + lastNames[i % lastNames.length]).toLowerCase() + '@' + companies[i % companies.length].toLowerCase().replace(/[^a-z]/g, '') + '.example',
        phone: '+1 (555) ' + String(300 + i) + '-' + String(2000 + i * 11).slice(-4),
        source: SOURCES[(i + 2) % SOURCES.length],
        estimatedValue: [5000, 12000, 8500, 25000, 18000, 7200, 32000, 9900][i % 8],
        assignedAgent: i % 3 === 0 ? 'user_agent' : (i % 2 === 0 ? 'user_manager' : 'user_admin'),
        status: LEAD_STATUSES[i % LEAD_STATUSES.length],
        priority: PRIORITIES[i % PRIORITIES.length],
        createdAt: created.toISOString(),
        expectedClosingDate: expected.toISOString().slice(0, 10),
        notes: 'Seeded demo lead for ' + companies[i % companies.length] + '.',
        convertedCustomerId: null
      });
    }
    return result;
  }

  function seedInteractions(customers) {
    const result = [];
    const subjects = ['Welcome email sent', 'Discovery call', 'Product demo scheduled', 'Follow-up on proposal', 'Account review meeting', 'Support check-in', 'Renewal discussion'];
    const outcomes = ['Completed', 'Pending', 'No response', 'Scheduled', 'Qualified'];
    for (let i = 0; i < 18; i++) {
      const customer = customers[i % customers.length];
      const date = new Date(2026, i % 6, (i * 2) % 26 + 1, 9 + (i % 8), (i * 13) % 60);
      result.push({
        id: 'int_' + String(i + 1).padStart(3, '0'),
        customerId: customer.id,
        type: INTERACTION_TYPES[i % INTERACTION_TYPES.length],
        subject: subjects[i % subjects.length],
        description: 'Seeded interaction note for ' + customer.name + ' regarding ' + subjects[i % subjects.length].toLowerCase() + '.',
        date: date.toISOString(),
        user: i % 2 === 0 ? 'user_admin' : 'user_agent',
        outcome: outcomes[i % outcomes.length],
        nextFollowUp: i % 3 === 0 ? new Date(date.getTime() + 7 * 86400000).toISOString().slice(0, 10) : ''
      });
    }
    return result;
  }

  Data.seed = function () {
    const customers = seedCustomers();
    const data = {
      version: 1,
      users: seedUsers(),
      customers: customers,
      leads: seedLeads(),
      interactions: seedInteractions(customers),
      settings: Storage.getDefaultData().settings
    };
    Storage.write(data);
    return data;
  };

  Data.init = function () {
    let data = Storage.read();
    if (!data) data = Data.seed();
    if (!data.users || !data.users.length) data.users = seedUsers();
    if (!data.customers) data.customers = [];
    if (!data.leads) data.leads = [];
    if (!data.interactions) data.interactions = [];
    if (!data.settings) data.settings = Storage.getDefaultData().settings;
    Data.state = data;
    Storage.write(Data.state);
    return Data.state;
  };

  Data.save = function () {
    if (Data.state) Storage.write(Data.state);
  };

  Data.resetDemo = function () {
    Storage.reset();
    Data.state = Data.seed();
    return Data.state;
  };

  Data.get = function () { return Data.state; };

  Data.customers = {
    all: function () { return Data.state.customers; },
    byId: function (id) { return Data.state.customers.find(function (c) { return c.id === id; }); },
    emailExists: function (email, excludeId) {
      return Data.state.customers.some(function (c) {
        return c.email.toLowerCase() === String(email || '').toLowerCase().trim() && c.id !== excludeId;
      });
    },
    create: function (payload) {
      const now = Utils.nowISO();
      const customer = Object.assign({}, payload, {
        id: payload.id || Utils.uid('cust'),
        createdAt: now,
        updatedAt: now
      });
      Data.state.customers.unshift(customer);
      Data.save();
      return customer;
    },
    update: function (id, payload) {
      const index = Data.state.customers.findIndex(function (c) { return c.id === id; });
      if (index === -1) return null;
      Data.state.customers[index] = Object.assign({}, Data.state.customers[index], payload, { id: id, updatedAt: Utils.nowISO() });
      Data.save();
      return Data.state.customers[index];
    },
    remove: function (id) {
      const before = Data.state.customers.length;
      Data.state.customers = Data.state.customers.filter(function (c) { return c.id !== id; });
      Data.state.interactions = Data.state.interactions.filter(function (i) { return i.customerId !== id; });
      Data.state.leads = Data.state.leads.map(function (l) { return l.convertedCustomerId === id ? Object.assign({}, l, { convertedCustomerId: null }) : l; });
      Data.save();
      return Data.state.customers.length < before;
    }
  };

  Data.leads = {
    all: function () { return Data.state.leads; },
    byId: function (id) { return Data.state.leads.find(function (l) { return l.id === id; }); },
    create: function (payload) {
      const now = Utils.nowISO();
      const lead = Object.assign({}, payload, {
        id: payload.id || Utils.uid('lead'),
        createdAt: payload.createdAt || now,
        convertedCustomerId: payload.convertedCustomerId || null
      });
      Data.state.leads.unshift(lead);
      Data.save();
      return lead;
    },
    update: function (id, payload) {
      const index = Data.state.leads.findIndex(function (l) { return l.id === id; });
      if (index === -1) return null;
      Data.state.leads[index] = Object.assign({}, Data.state.leads[index], payload, { id: id });
      Data.save();
      return Data.state.leads[index];
    },
    remove: function (id) {
      const before = Data.state.leads.length;
      Data.state.leads = Data.state.leads.filter(function (l) { return l.id !== id; });
      Data.save();
      return Data.state.leads.length < before;
    },
    convertToCustomer: function (leadId) {
      const lead = Data.leads.byId(leadId);
      if (!lead) return null;
      let customer = Data.state.customers.find(function (c) { return c.email.toLowerCase() === String(lead.email || '').toLowerCase().trim(); });
      if (!customer) {
        customer = Data.customers.create({
          name: lead.name,
          email: lead.email,
          phone: lead.phone,
          company: lead.company,
          jobTitle: '',
          status: 'Active',
          address: '',
          city: '',
          state: '',
          country: '',
          source: lead.source || 'Lead Conversion',
          notes: 'Converted from lead: ' + (lead.notes || '')
        });
      }
      Data.leads.update(leadId, { status: 'Converted', convertedCustomerId: customer.id });
      return customer;
    }
  };

  Data.interactions = {
    all: function () { return Data.state.interactions; },
    byId: function (id) { return Data.state.interactions.find(function (i) { return i.id === id; }); },
    forCustomer: function (customerId) { return Data.state.interactions.filter(function (i) { return i.customerId === customerId; }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); }); },
    create: function (payload) {
      const interaction = Object.assign({}, payload, {
        id: payload.id || Utils.uid('int'),
        date: payload.date || Utils.nowISO()
      });
      Data.state.interactions.unshift(interaction);
      Data.save();
      return interaction;
    },
    remove: function (id) {
      const before = Data.state.interactions.length;
      Data.state.interactions = Data.state.interactions.filter(function (i) { return i.id !== id; });
      Data.save();
      return Data.state.interactions.length < before;
    }
  };

  Data.users = {
    all: function () { return Data.state.users; },
    byId: function (id) { return Data.state.users.find(function (u) { return u.id === id; }); },
    byEmail: function (email) { return Data.state.users.find(function (u) { return u.email.toLowerCase() === String(email || '').toLowerCase().trim(); }); },
    create: function (payload) {
      const user = Object.assign({}, payload, { id: payload.id || Utils.uid('user'), createdAt: Utils.nowISO() });
      Data.state.users.push(user);
      Data.save();
      return user;
    },
    update: function (id, payload) {
      const index = Data.state.users.findIndex(function (u) { return u.id === id; });
      if (index === -1) return null;
      Data.state.users[index] = Object.assign({}, Data.state.users[index], payload, { id: id });
      Data.save();
      return Data.state.users[index];
    },
    remove: function (id) {
      const before = Data.state.users.length;
      Data.state.users = Data.state.users.filter(function (u) { return u.id !== id; });
      Data.save();
      return Data.state.users.length < before;
    }
  };

  Data.settings = {
    get: function () { return Data.state.settings; },
    update: function (patch) {
      Data.state.settings = Object.assign({}, Data.state.settings, patch);
      Data.save();
      return Data.state.settings;
    }
  };

  global.Data = Data;
})(window);