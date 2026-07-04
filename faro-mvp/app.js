// FARO — Financial Operating System Core Logic & Reactive UI

// --- STATE MANAGEMENT ---
class FaroState {
  constructor() {
    this.userSettings = {
      baseCurrency: 'USD',
      monthlySavingsGoal: 300
    };
    this.accounts = [];
    this.movements = [];
    this.categories = [];
    this.commitments = [];
    this.budgetAllocations = [];
    this.investmentPositions = [];
    this.incomeEntries = [];    // NEW: income sources (Plan > Ingresos)
    this.expenseEntries = [];   // NEW: recurring expenses (Plan > Egresos)
    this.onboardingCompleted = false;
    this.activeTab = 'dashboard';
    this.chatPendingMovement = null;
    this.pendingPaymentExpenseId = null;
    this.pagosFilter = 'pending';
    this.activeBudgetSubTab = 'plan-ingresos';
    
    this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      const raw = localStorage.getItem('faro_state');
      if (raw) {
        const parsed = JSON.parse(raw);
        this.userSettings = parsed.userSettings || this.userSettings;
        this.accounts = parsed.accounts || [];
        this.movements = parsed.movements || [];
        this.categories = parsed.categories || [];
        this.commitments = parsed.commitments || [];
        this.budgetAllocations = parsed.budgetAllocations || [];
        this.investmentPositions = parsed.investmentPositions || [];
        this.incomeEntries = parsed.incomeEntries || [];
        this.expenseEntries = parsed.expenseEntries || [];
        this.onboardingCompleted = parsed.onboardingCompleted || false;
        this.migrateStoredData();
      } else {
        this.seedInitialData();
      }
    } catch (e) {
      console.error("Error loading state, using seeds", e);
      this.seedInitialData();
    }
  }

  saveToStorage() {
    try {
      const data = {
        userSettings: this.userSettings,
        accounts: this.accounts,
        movements: this.movements,
        categories: this.categories,
        commitments: this.commitments,
        budgetAllocations: this.budgetAllocations,
        investmentPositions: this.investmentPositions,
        incomeEntries: this.incomeEntries,
        expenseEntries: this.expenseEntries,
        onboardingCompleted: this.onboardingCompleted
      };
      localStorage.setItem('faro_state', JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save state to localStorage", e);
    }
  }

  seedInitialData() {
    this.userSettings = {
      baseCurrency: 'USD',
      monthlySavingsGoal: 300
    };

    // Default Categories
    this.categories = [
      { id: 'cat-salary', name: 'Sueldo', type: 'income', icon: '💰', color: '#10B981', budgetable: false, default_priority: 'medium' },
      { id: 'cat-rent', name: 'Alquiler', type: 'expense', icon: '🏠', color: '#EF4444', budgetable: true, default_priority: 'high' },
      { id: 'cat-food', name: 'Comida', type: 'expense', icon: '🍔', color: '#3B82F6', budgetable: true, default_priority: 'medium' },
      { id: 'cat-transport', name: 'Transporte', type: 'expense', icon: '🚗', color: '#F59E0B', budgetable: true, default_priority: 'medium' },
      { id: 'cat-services', name: 'Servicios', type: 'expense', icon: '⚡', color: '#10B981', budgetable: true, default_priority: 'high' },
      { id: 'cat-savings', name: 'Ahorro', type: 'expense', icon: '📈', color: '#8B5CF6', budgetable: false, default_priority: 'high' },
      { id: 'cat-other', name: 'Otros', type: 'expense', icon: '🏷️', color: '#6B7280', budgetable: true, default_priority: 'low' }
    ];

    // Seed Data requested:
    // Income: 2500, Rent: 800, Account: 1200, Savings Goal: 300
    this.accounts = [
      {
        id: 'acc-main',
        name: 'Banco Principal',
        type: 'bank',
        currency: 'USD',
        current_balance_cache: 1200,
        is_manual: true,
        last_reconciled_at: new Date().toISOString()
      },
      {
        id: 'acc-cash',
        name: 'Efectivo',
        type: 'cash',
        currency: 'USD',
        current_balance_cache: 0,
        is_manual: true,
        last_reconciled_at: new Date().toISOString()
      }
    ];

    // Historical movement that leads to current balance
    this.movements = [
      {
        id: 'mov-seed-1',
        account_id: 'acc-main',
        amount: 1200,
        currency: 'USD',
        type: 'adjustment',
        status: 'completed',
        category_id: 'cat-other',
        description: 'Saldo inicial',
        occurred_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
        effective_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        source: 'manual'
      }
    ];

    // Legacy commitments kept for backward compatibility (empty by default)
    this.commitments = [];

    // Set initial budget
    this.budgetAllocations = [
      {
        id: 'bud-food',
        user_id: 'system',
        category_id: 'cat-food',
        allocated: 300,
        consumed: 0,
        released: 0,
        period_start: this.getBeginningOfMonthString(),
        period_end: this.getEndOfMonthString()
      }
    ];

    // Standard passive investment position for Net Worth visualization
    this.investmentPositions = [
      {
        id: 'inv-spy',
        user_id: 'system',
        asset: 'SPY ETF (S&P 500)',
        amount_invested: 500,
        current_value: 550
      }
    ];

    // Seed income entries
    this.incomeEntries = [
      {
        id: 'ing-seed-1',
        name: 'Sueldo Principal',
        amount: 2500,
        category: 'sueldo',
        recurrence: 'monthly',
        currency: 'USD',
        effective_date: this.getDefaultEffectiveDateString(),
        account_id: 'acc-main',
        amount_received: 0,
        created_at: new Date().toISOString()
      }
    ];

    // Seed expense entries
    this.expenseEntries = [
      {
        id: 'egr-seed-1',
        name: 'Alquiler Mensual',
        amount: 800,
        category: 'vivienda',
        recurrence: 'monthly',
        currency: 'USD',
        due_date: this.getFutureDateString(15),
        amount_paid: 0,
        payment_status: 'pending',
        created_at: new Date().toISOString()
      },
      {
        id: 'egr-seed-2',
        name: 'Netflix + Spotify',
        amount: 30,
        category: 'suscripciones',
        recurrence: 'monthly',
        currency: 'USD',
        due_date: this.getFutureDateString(5),
        amount_paid: 0,
        payment_status: 'pending',
        created_at: new Date().toISOString()
      }
    ];

    this.onboardingCompleted = true;
    this.saveToStorage();
  }

  migrateStoredData() {
    const today = new Date().toISOString().split('T')[0];
    const defaultAccountId = this.accounts[0]?.id || 'acc-main';

    this.incomeEntries = this.incomeEntries.map(inc => {
      const amountReceived = parseFloat(inc.amount_received || 0);
      const amount = parseFloat(inc.amount || 0);
      return {
        ...inc,
        effective_date: inc.effective_date || today,
        account_id: inc.account_id || defaultAccountId,
        amount_received: amountReceived
      };
    });

    this.expenseEntries = this.expenseEntries.map(egr => {
      const amountPaid = parseFloat(egr.amount_paid || 0);
      const amount = parseFloat(egr.amount || 0);
      let status = egr.payment_status || 'pending';
      if (amountPaid >= amount && amount > 0) status = 'paid';
      else if (amountPaid > 0) status = 'partial';
      return {
        ...egr,
        due_date: egr.due_date || this.getFutureDateString(15),
        amount_paid: amountPaid,
        payment_status: status
      };
    });

    if (this.expenseEntries.length > 0) {
      this.commitments = this.commitments.filter(c => c.type === 'debt');
    }

    this.saveToStorage();
  }

  getTodayString() {
    return new Date().toISOString().split('T')[0];
  }

  getDefaultEffectiveDateString() {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().split('T')[0];
  }

  getFutureDateString(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  }

  getBeginningOfMonthString() {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  }

  getEndOfMonthString() {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0];
  }

  resetData() {
    localStorage.removeItem('faro_state');
    this.seedInitialData();
    window.location.reload();
  }
}

const state = new FaroState();

// --- DATE & PAYMENT HELPERS ---
const FaroHelpers = {
  todayString() {
    return new Date().toISOString().split('T')[0];
  },

  getExpenseRemaining(expense) {
    return Math.max(0, parseFloat(expense.amount) - parseFloat(expense.amount_paid || 0));
  },

  getIncomeRemaining(income) {
    return Math.max(0, parseFloat(income.amount) - parseFloat(income.amount_received || 0));
  },

  getExpenseStatus(expense) {
    const remaining = this.getExpenseRemaining(expense);
    if (remaining <= 0) return 'paid';
    const today = this.todayString();
    if (expense.due_date && expense.due_date < today) return 'overdue';
    return expense.payment_status === 'partial' ? 'partial' : 'pending';
  },

  getLiquidAccounts(state) {
    return state.accounts.filter(a => a.type === 'bank' || a.type === 'cash');
  },

  populateAccountSelect(selectEl, state, preferredId = null) {
    if (!selectEl) return;
    const accounts = this.getLiquidAccounts(state);
    selectEl.innerHTML = accounts.map(a => {
      const label = a.type === 'cash' ? `💵 ${a.name}` : `🏦 ${a.name}`;
      return `<option value="${a.id}">${label}</option>`;
    }).join('');
    if (preferredId && accounts.some(a => a.id === preferredId)) {
      selectEl.value = preferredId;
    } else if (accounts.length > 0) {
      selectEl.value = accounts[0].id;
    }
  },

  mapExpenseCategoryToMovementCategory(category) {
    const map = {
      vivienda: 'cat-rent',
      servicios: 'cat-services',
      alimentacion: 'cat-food',
      transporte: 'cat-transport'
    };
    return map[category] || 'cat-other';
  }
};

// --- FINANCIAL ENGINE ---
const FinancialEngine = {
  calculateAvailable(state) {
    const today = FaroHelpers.todayString();

    const liquidBalance = FaroHelpers.getLiquidAccounts(state)
      .reduce((sum, a) => sum + parseFloat(a.current_balance_cache), 0);

    const expectedIncome = state.incomeEntries.reduce((sum, inc) => {
      if (!inc.effective_date || inc.effective_date > today) return sum;
      return sum + FaroHelpers.getIncomeRemaining(inc);
    }, 0);

    const committedExpenses = state.expenseEntries.reduce((sum, egr) => {
      if (!egr.due_date || egr.due_date > today) return sum;
      return sum + FaroHelpers.getExpenseRemaining(egr);
    }, 0);

    const legacyCommitments = state.commitments
      .filter(c => c.status === 'active' && c.type === 'debt' && c.due_date <= today)
      .reduce((sum, c) => sum + (parseFloat(c.amount) - parseFloat(c.reserved_amount || 0)), 0);

    const savingsGoal = parseFloat(state.userSettings.monthlySavingsGoal);
    const now = new Date();
    const currentMonthSaved = state.movements
      .filter(m => {
        const d = new Date(m.effective_at);
        return m.category_id === 'cat-savings' &&
               m.type === 'expense' &&
               d.getFullYear() === now.getFullYear() &&
               d.getMonth() === now.getMonth();
      })
      .reduce((sum, m) => sum + parseFloat(m.amount), 0);

    const remainingSavings = Math.max(0, savingsGoal - currentMonthSaved);

    const activeBudgets = state.budgetAllocations.reduce((sum, b) => {
      const remaining = parseFloat(b.allocated) - parseFloat(b.consumed);
      return sum + Math.max(0, remaining);
    }, 0);

    const available = liquidBalance + expectedIncome - committedExpenses - legacyCommitments - remainingSavings - activeBudgets;

    return {
      available,
      liquidBalance,
      expectedIncome,
      committedExpenses,
      pendingCommitments: committedExpenses + legacyCommitments,
      remainingSavings,
      activeBudgets
    };
  },

  // Calculate total Net Worth (Liquid + Investments - Debt commitments)
  calculateNetWorth(state) {
    const liquid = state.accounts
      .filter(a => a.type === 'bank' || a.type === 'cash')
      .reduce((sum, a) => sum + parseFloat(a.current_balance_cache), 0);

    const investments = state.investmentPositions
      .reduce((sum, p) => sum + parseFloat(p.current_value), 0);

    const debts = state.commitments
      .filter(c => c.type === 'debt' && c.status === 'active')
      .reduce((sum, c) => sum + parseFloat(c.amount), 0);

    return liquid + investments - debts;
  },

  // Updates current balance of accounts based on completed movements
  recalculateAccountBalances(state) {
    state.accounts.forEach(acc => {
      // Find seed / start adjustment
      const startMov = state.movements.find(m => m.account_id === acc.id && m.type === 'adjustment');
      let base = startMov ? parseFloat(startMov.amount) : 0;
      
      // Add other completed movements
      const others = state.movements.filter(m => m.account_id === acc.id && m.id !== (startMov ? startMov.id : null) && m.status === 'completed');
      
      others.forEach(m => {
        if (m.type === 'income') base += parseFloat(m.amount);
        else if (m.type === 'expense') base -= parseFloat(m.amount);
      });
      
      acc.current_balance_cache = base;
    });
    
    // Also update consumed amounts in budgets
    state.budgetAllocations.forEach(b => {
      const now = new Date();
      const currentMonthMovs = state.movements.filter(m => {
        const d = new Date(m.effective_at);
        return m.category_id === b.category_id &&
               m.type === 'expense' &&
               m.status === 'completed' &&
               d.getFullYear() === now.getFullYear() &&
               d.getMonth() === now.getMonth();
      });
      
      b.consumed = currentMonthMovs.reduce((sum, m) => sum + parseFloat(m.amount), 0);
    });
  }
};

// --- PROJECTION ENGINE & SIMULATION ENGINE ---
const ProjectionEngine = {
  generate30DayProjection(state, simMovement = null) {
    const points = [];
    const today = new Date();
    const todayStr = FaroHelpers.todayString();

    let runningAvailable = FinancialEngine.calculateAvailable(state).available;

    if (simMovement && simMovement.effective_at.split('T')[0] === todayStr) {
      if (simMovement.type === 'expense') runningAvailable -= simMovement.amount;
      else if (simMovement.type === 'income') runningAvailable += simMovement.amount;
    }

    let alertFound = false;
    let alertDetails = null;

    for (let i = 0; i < 30; i++) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];

      if (i > 0) {
        state.incomeEntries.forEach(inc => {
          if (inc.effective_date === dateStr) {
            runningAvailable += FaroHelpers.getIncomeRemaining(inc);
          }
        });

        state.expenseEntries.forEach(egr => {
          if (egr.due_date === dateStr) {
            runningAvailable -= FaroHelpers.getExpenseRemaining(egr);
          }
        });

        const dailyMovs = state.movements.filter(m => {
          const effDate = new Date(m.effective_at).toISOString().split('T')[0];
          return effDate === dateStr && m.status !== 'completed';
        });

        dailyMovs.forEach(m => {
          if (m.type === 'income') runningAvailable += parseFloat(m.amount);
          else if (m.type === 'expense') runningAvailable -= parseFloat(m.amount);
        });

        state.commitments.filter(c => c.status === 'active' && c.due_date === dateStr).forEach(c => {
          if (c.priority !== 'high') {
            runningAvailable -= (parseFloat(c.amount) - parseFloat(c.reserved_amount || 0));
          }
        });
      }

      if (simMovement && i > 0) {
        const simDateStr = new Date(simMovement.effective_at).toISOString().split('T')[0];
        if (simDateStr === dateStr) {
          if (simMovement.type === 'expense') runningAvailable -= simMovement.amount;
          else if (simMovement.type === 'income') runningAvailable += simMovement.amount;
        }
      }

      if (runningAvailable < 0 && !alertFound) {
        alertFound = true;
        alertDetails = { date: dateStr, amount: runningAvailable };
      }

      points.push({
        dayIndex: i,
        dateLabel: currentDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
        rawDate: dateStr,
        balance: runningAvailable
      });
    }

    return { points, alertFound, alertDetails };
  }
};

// --- MOCK NLP CHAT PARSER ---
const ChatParser = {
  parseText(text, state) {
    const lower = text.toLowerCase().trim();
    
    // Regex for amount
    const amountRegex = /(\d+(?:[.,]\d+)?)/;
    const matchAmount = lower.match(amountRegex);
    if (!matchAmount) return null;
    
    const amount = parseFloat(matchAmount[1].replace(',', '.'));
    
    // Detect type
    let type = 'expense';
    const incomeKeywords = ['cobré', 'recibí', 'ingreso', 'gané', 'sueldo', 'salario', 'cobre', 'recibi', 'gane'];
    const isIncome = incomeKeywords.some(keyword => lower.includes(keyword));
    if (isIncome) {
      type = 'income';
    }

    // Detect category
    let category = state.categories.find(c => c.id === 'cat-other'); // default 'Otros'
    
    state.categories.forEach(c => {
      const catNameLower = c.name.toLowerCase();
      // Match keywords
      if (lower.includes(catNameLower)) {
        category = c;
      }
      // Special synonym keywords
      if (c.id === 'cat-food' && (lower.includes('comida') || lower.includes('café') || lower.includes('cena') || lower.includes('almuerzo') || lower.includes('restaurante'))) {
        category = c;
      }
      if (c.id === 'cat-transport' && (lower.includes('nafta') || lower.includes('colectivo') || lower.includes('uber') || lower.includes('taxi') || lower.includes('subte') || lower.includes('combustible'))) {
        category = c;
      }
      if (c.id === 'cat-rent' && (lower.includes('alquiler') || lower.includes('expensas') || lower.includes('hipoteca'))) {
        category = c;
      }
      if (c.id === 'cat-services' && (lower.includes('luz') || lower.includes('gas') || lower.includes('internet') || lower.includes('netlix') || lower.includes('spotify') || lower.includes('agua'))) {
        category = c;
      }
    });

    // Default account
    const account = state.accounts[0] || { id: 'acc-main', name: 'Banco Principal' };

    return {
      type,
      amount,
      category_id: category.id,
      category_name: category.name,
      account_id: account.id,
      account_name: account.name,
      originalText: text
    };
  }
};

// --- REACTIVE RENDERING CONTROLLER ---
const UIController = {
  init() {
    FinancialEngine.recalculateAccountBalances(state);
    this.bindEvents();
    this.render();
  },

  bindEvents() {
    // Nav tab bar buttons
    document.querySelectorAll('.app-navbar .nav-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = btn.getAttribute('data-tab');
        this.switchTab(tab);
      });
    });

    // Plan segment sub-tabs buttons
    document.querySelectorAll('.segmented-control .segment-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = btn.getAttribute('data-target');
        this.switchPlanSubTab(target);
      });
    });

    // Chat Send button
    document.getElementById('chatSendBtn').addEventListener('click', () => this.handleSendMessage());
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleSendMessage();
    });

    // Chat Confirm Modal buttons
    document.getElementById('btn-confirm-cancel').addEventListener('click', () => this.discardPendingMovement());
    document.getElementById('btn-confirm-save').addEventListener('click', () => this.savePendingMovement());

    // Simulation Sandbox run button
    document.getElementById('btn-run-simulation').addEventListener('click', () => this.runSimulation());
    document.getElementById('btn-close-simulation').addEventListener('click', () => this.closeSimulation());

    // Contextual Alert Button in Dashboard
    document.getElementById('btn-alert-action').addEventListener('click', () => {
      this.switchTab('pagos');
    });

    // Pagos filter tabs
    document.querySelectorAll('[data-pagos-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.pagosFilter = btn.getAttribute('data-pagos-filter');
        document.querySelectorAll('[data-pagos-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderPagos();
      });
    });

    // Chat FAB and modal
    document.getElementById('fabChatBtn').addEventListener('click', () => {
      this.toggleModal('modal-chat', true);
      setTimeout(() => document.getElementById('chatInput')?.focus(), 100);
    });
    document.getElementById('btn-chat-close').addEventListener('click', () => this.toggleModal('modal-chat', false));

    // Payment modal
    document.getElementById('btn-pago-close').addEventListener('click', () => this.toggleModal('modal-pago', false));
    document.getElementById('btn-pago-save').addEventListener('click', () => this.confirmPayment());

    // Modal opens
    document.getElementById('btn-add-account').addEventListener('click', () => this.toggleModal('modal-account', true));
    document.getElementById('btn-add-investment').addEventListener('click', () => this.toggleModal('modal-investment', true));
    document.getElementById('btn-add-ingreso').addEventListener('click', () => {
      FaroHelpers.populateAccountSelect(document.getElementById('ing-account'), state);
      document.getElementById('ing-effective-date').value = state.getDefaultEffectiveDateString();
      this.toggleModal('modal-ingreso', true);
    });
    document.getElementById('btn-add-egreso').addEventListener('click', () => {
      document.getElementById('egr-due-date').value = state.getFutureDateString(15);
      this.toggleModal('modal-egreso', true);
    });
    document.getElementById('btn-add-category').addEventListener('click', () => this.toggleModal('modal-category', true));

    // FAB Simulator button
    document.getElementById('fabSimulatorBtn').addEventListener('click', () => {
      this.closeSimulation();
      this.toggleModal('modal-simulator', true);
    });

    // Modal closes
    document.getElementById('btn-acc-close').addEventListener('click', () => this.toggleModal('modal-account', false));
    document.getElementById('btn-inv-close').addEventListener('click', () => this.toggleModal('modal-investment', false));
    document.getElementById('btn-ing-close').addEventListener('click', () => this.toggleModal('modal-ingreso', false));
    document.getElementById('btn-egr-close').addEventListener('click', () => this.toggleModal('modal-egreso', false));
    document.getElementById('btn-cat-close').addEventListener('click', () => this.toggleModal('modal-category', false));
    document.getElementById('btn-sim-close').addEventListener('click', () => this.toggleModal('modal-simulator', false));

    // Modal saves
    document.getElementById('btn-acc-save').addEventListener('click', () => this.saveAccount());
    document.getElementById('btn-inv-save').addEventListener('click', () => this.saveInvestment());
    document.getElementById('btn-ing-save').addEventListener('click', () => this.saveIngreso());
    document.getElementById('btn-egr-save').addEventListener('click', () => this.saveEgreso());
    document.getElementById('btn-cat-save').addEventListener('click', () => this.saveCategory());

    // General Settings Save
    document.getElementById('btn-save-settings').addEventListener('click', () => this.saveGeneralSettings());
    // Reset Data Button
    document.getElementById('btn-reset-data').addEventListener('click', () => {
      if (confirm('¿Estás seguro de restablecer FARO de fábrica? Se borrarán todos los datos locales.')) {
        state.resetData();
      }
    });

    // Onboarding Buttons
    document.getElementById('btn-ob-next-1').addEventListener('click', () => this.switchOnboardingStep(2));
    document.getElementById('btn-ob-next-2').addEventListener('click', () => this.switchOnboardingStep(3));
    document.getElementById('btn-ob-prev-2').addEventListener('click', () => this.switchOnboardingStep(1));
    document.getElementById('btn-ob-prev-3').addEventListener('click', () => this.switchOnboardingStep(2));
    document.getElementById('btn-ob-finish').addEventListener('click', () => this.finishOnboarding());

    // Hero Card '+' opens chat modal
    document.getElementById('btn-hero-add-movement').addEventListener('click', () => {
      this.toggleModal('modal-chat', true);
      setTimeout(() => document.getElementById('chatInput')?.focus(), 100);
    });

    // AI advice button and modal close bindings
    document.getElementById('btn-get-ai-advice').addEventListener('click', () => this.showAiAdvice());
    document.getElementById('btn-advice-close').addEventListener('click', () => this.toggleModal('modal-ai-advice', false));
  },

  switchTab(tab) {
    state.activeTab = tab;
    
    // Update navigation active states
    document.querySelectorAll('.app-navbar .nav-item').forEach(btn => {
      if (btn.getAttribute('data-tab') === tab) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Show/hide view blocks
    document.querySelectorAll('.view').forEach(view => {
      if (view.id === `view-${tab}`) {
        view.classList.remove('hidden');
      } else {
        view.classList.add('hidden');
      }
    });

    // Scroll container back to top
    document.getElementById('appContent').scrollTop = 0;

    // Show FABs only on dashboard
    const fabChat = document.getElementById('fabChatBtn');
    const fabSim = document.getElementById('fabSimulatorBtn');
    if (tab === 'dashboard') {
      fabChat?.classList.remove('hidden');
      fabSim?.classList.remove('hidden');
    } else {
      fabChat?.classList.add('hidden');
      fabSim?.classList.add('hidden');
    }

    // Trigger visual redraw if dashboard
    if (tab === 'dashboard') {
      setTimeout(() => this.drawProjectionChart(), 50);
    }
    
    this.render();
  },

  switchPlanSubTab(targetId) {
    state.activeBudgetSubTab = targetId;
    
    // Toggle active segment buttons
    document.querySelectorAll('.segmented-control .segment-btn').forEach(btn => {
      if (btn.getAttribute('data-target') === targetId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Show/hide sub-sections
    document.querySelectorAll('.plan-sub-section').forEach(sec => {
      if (sec.id === targetId) {
        sec.classList.remove('hidden');
      } else {
        sec.classList.add('hidden');
      }
    });
  },

  switchOnboardingStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.onboarding-step').forEach(step => step.classList.add('hidden'));
    document.getElementById(`onboarding-step-${stepNumber}`).classList.remove('hidden');

    // Update dots indicator
    document.querySelectorAll('.onboarding-steps-indicator .step-dot').forEach(dot => {
      if (parseInt(dot.getAttribute('data-step')) === stepNumber) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  },

  toggleModal(modalId, show) {
    const modal = document.getElementById(modalId);
    if (show) {
      modal.classList.remove('hidden');
    } else {
      modal.classList.add('hidden');
      // Reset input fields inside
      modal.querySelectorAll('.form-control').forEach(inp => {
        if (inp.tagName === 'INPUT' && inp.type !== 'color') inp.value = '';
      });
    }
  },

  // Onboarding execution
  finishOnboarding() {
    const baseCurrency = document.getElementById('ob-currency').value;
    const monthlySavingsGoal = parseFloat(document.getElementById('ob-savings-goal').value) || 0;
    const income = parseFloat(document.getElementById('ob-income').value) || 0;
    const rent = parseFloat(document.getElementById('ob-rent').value) || 0;
    const accountName = document.getElementById('ob-account-name').value || 'Mi Cuenta';
    const accountBalance = parseFloat(document.getElementById('ob-account-balance').value) || 0;

    // Apply settings
    state.userSettings.baseCurrency = baseCurrency;
    state.userSettings.monthlySavingsGoal = monthlySavingsGoal;

    // Reset items to override default seed
    state.accounts = [
      {
        id: 'acc-ob-1',
        name: accountName,
        type: 'bank',
        currency: baseCurrency,
        current_balance_cache: accountBalance,
        is_manual: true,
        last_reconciled_at: new Date().toISOString()
      }
    ];

    state.movements = [
      {
        id: 'mov-ob-seed',
        account_id: 'acc-ob-1',
        amount: accountBalance,
        currency: baseCurrency,
        type: 'adjustment',
        status: 'completed',
        category_id: 'cat-other',
        description: 'Saldo inicial',
        occurred_at: new Date().toISOString(),
        effective_at: new Date().toISOString(),
        source: 'manual'
      }
    ];

    // Add income and expense plan entries
    state.incomeEntries = [{
      id: 'ing-ob-1',
      name: 'Salario Recurrente',
      amount: income,
      category: 'sueldo',
      recurrence: 'monthly',
      currency: baseCurrency,
      effective_date: state.getDefaultEffectiveDateString(),
      account_id: 'acc-ob-1',
      amount_received: 0,
      created_at: new Date().toISOString()
    }];

    state.expenseEntries = [{
      id: 'egr-ob-1',
      name: 'Alquiler Mensual',
      amount: rent,
      category: 'vivienda',
      recurrence: 'monthly',
      currency: baseCurrency,
      due_date: state.getFutureDateString(15),
      amount_paid: 0,
      payment_status: 'pending',
      created_at: new Date().toISOString()
    }];

    state.commitments = [];

    state.budgetAllocations = [];
    state.investmentPositions = [];
    state.onboardingCompleted = true;

    state.saveToStorage();
    document.getElementById('view-onboarding').classList.add('hidden');
    document.getElementById('appNavbar').classList.remove('hidden');
    this.switchTab('dashboard');
  },

  // Save Modal Functions
  saveAccount() {
    const name = document.getElementById('acc-name').value;
    const type = document.getElementById('acc-type').value;
    const balance = parseFloat(document.getElementById('acc-balance').value) || 0;

    if (!name) return alert('Por favor, ingresa un nombre.');

    const newAcc = {
      id: 'acc-' + Date.now(),
      name,
      type,
      currency: state.userSettings.baseCurrency,
      current_balance_cache: balance,
      is_manual: true,
      last_reconciled_at: new Date().toISOString()
    };

    const newMov = {
      id: 'mov-acc-seed-' + Date.now(),
      account_id: newAcc.id,
      amount: balance,
      currency: state.userSettings.baseCurrency,
      type: 'adjustment',
      status: 'completed',
      category_id: 'cat-other',
      description: 'Saldo inicial',
      occurred_at: new Date().toISOString(),
      effective_at: new Date().toISOString(),
      source: 'manual'
    };

    state.accounts.push(newAcc);
    state.movements.push(newMov);
    state.saveToStorage();
    this.toggleModal('modal-account', false);
    this.render();
  },

  saveInvestment() {
    const asset = document.getElementById('inv-name').value;
    const invested = parseFloat(document.getElementById('inv-invested').value) || 0;
    const current = parseFloat(document.getElementById('inv-value').value) || 0;

    if (!asset) return alert('Ingresa el activo.');

    state.investmentPositions.push({
      id: 'inv-' + Date.now(),
      user_id: 'system',
      asset,
      amount_invested: invested,
      current_value: current
    });

    state.saveToStorage();
    this.toggleModal('modal-investment', false);
    this.render();
  },

  saveBudget() {
    const category_id = document.getElementById('bud-category').value;
    const allocated = parseFloat(document.getElementById('bud-allocated').value) || 0;

    // Check if category budget already exists for this period
    const existing = state.budgetAllocations.find(b => b.category_id === category_id);
    if (existing) {
      existing.allocated = allocated;
    } else {
      state.budgetAllocations.push({
        id: 'bud-' + Date.now(),
        user_id: 'system',
        category_id,
        allocated,
        consumed: 0,
        released: 0,
        period_start: state.getBeginningOfMonthString(),
        period_end: state.getEndOfMonthString()
      });
    }

    state.saveToStorage();
    this.toggleModal('modal-budget', false);
    this.render();
  },

  saveCommitment() {
    const name = document.getElementById('cmt-name').value;
    const amount = parseFloat(document.getElementById('cmt-amount').value) || 0;
    const due = document.getElementById('cmt-due').value;
    const priority = document.getElementById('cmt-priority').value;
    const type = document.getElementById('cmt-type').value;

    if (!name || !due) return alert('Completa los campos obligatorios.');

    state.commitments.push({
      id: 'cmt-' + Date.now(),
      user_id: 'system',
      amount,
      due_date: due,
      priority,
      recurrence: 'onetime',
      reserved_amount: 0,
      type,
      status: 'active',
      description: name
    });

    state.saveToStorage();
    this.toggleModal('modal-commitment', false);
    this.render();
  },

  saveIngreso() {
    const name = document.getElementById('ing-name').value.trim();
    const amount = parseFloat(document.getElementById('ing-amount').value) || 0;
    const category = document.getElementById('ing-category').value;
    const recurrence = document.getElementById('ing-recurrence').value;
    const currency = document.getElementById('ing-currency').value;
    const effectiveDate = document.getElementById('ing-effective-date').value;
    const accountId = document.getElementById('ing-account').value;

    if (!name || !amount) return alert('Completa nombre y monto.');
    if (!effectiveDate) return alert('Indica la fecha efectiva del ingreso.');
    if (!accountId) return alert('Selecciona la cuenta destino.');

    state.incomeEntries.push({
      id: 'ing-' + Date.now(),
      name, amount, category, recurrence, currency,
      effective_date: effectiveDate,
      account_id: accountId,
      amount_received: 0,
      created_at: new Date().toISOString()
    });

    state.saveToStorage();
    this.toggleModal('modal-ingreso', false);
    this.render();
  },

  saveEgreso() {
    const name = document.getElementById('egr-name').value.trim();
    const amount = parseFloat(document.getElementById('egr-amount').value) || 0;
    const category = document.getElementById('egr-category').value;
    const recurrence = document.getElementById('egr-recurrence').value;
    const currency = document.getElementById('egr-currency').value;
    const dueDate = document.getElementById('egr-due-date').value;

    if (!name || !amount) return alert('Completa nombre y monto.');
    if (!dueDate) return alert('Indica la fecha de vencimiento.');

    state.expenseEntries.push({
      id: 'egr-' + Date.now(),
      name, amount, category, recurrence, currency,
      due_date: dueDate,
      amount_paid: 0,
      payment_status: 'pending',
      created_at: new Date().toISOString()
    });

    state.saveToStorage();
    this.toggleModal('modal-egreso', false);
    this.render();
  },

  saveCategory() {
    const name = document.getElementById('cat-name').value;
    const type = document.getElementById('cat-type').value;
    const priority = document.getElementById('cat-priority').value;
    const color = document.getElementById('cat-color').value;

    if (!name) return alert('Completa el nombre.');

    state.categories.push({
      id: 'cat-' + Date.now(),
      user_id: 'system',
      name,
      type,
      icon: type === 'income' ? '💰' : '🏷️',
      color,
      budgetable: true,
      default_priority: priority
    });

    state.saveToStorage();
    this.toggleModal('modal-category', false);
    this.render();
  },

  saveGeneralSettings() {
    const goal = parseFloat(document.getElementById('cfg-savings-goal').value) || 0;
    const currency = document.getElementById('cfg-currency').value;
    
    state.userSettings.monthlySavingsGoal = goal;
    state.userSettings.baseCurrency = currency;
    state.saveToStorage();
    alert('Configuración guardada.');
    this.render();
  },

  openPaymentModal(expenseId) {
    const expense = state.expenseEntries.find(e => e.id === expenseId);
    if (!expense) return;

    const remaining = FaroHelpers.getExpenseRemaining(expense);
    if (remaining <= 0) return alert('Este pago ya está saldado.');

    state.pendingPaymentExpenseId = expenseId;

    document.getElementById('pago-expense-name').innerText = `${expense.name} · Vence ${new Date(expense.due_date + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}`;
    document.getElementById('pago-amount').value = remaining.toFixed(2);
    document.getElementById('pago-amount').max = remaining;
    document.getElementById('pago-currency-lbl').innerText = expense.currency || state.userSettings.baseCurrency;
    document.getElementById('pago-remaining-hint').innerText = `Saldo pendiente: $${remaining.toFixed(2)} ${expense.currency || state.userSettings.baseCurrency}`;
    document.getElementById('pago-date').value = state.getTodayString();

    const methodSelect = document.getElementById('pago-method');
    FaroHelpers.populateAccountSelect(document.getElementById('pago-account'), state);

    methodSelect.onchange = () => {
      const cashAccounts = FaroHelpers.getLiquidAccounts(state).filter(a => a.type === 'cash');
      const bankAccounts = FaroHelpers.getLiquidAccounts(state).filter(a => a.type === 'bank');
      const accountSelect = document.getElementById('pago-account');
      if (methodSelect.value === 'cash' && cashAccounts.length > 0) {
        FaroHelpers.populateAccountSelect(accountSelect, state, cashAccounts[0].id);
      } else if (bankAccounts.length > 0) {
        FaroHelpers.populateAccountSelect(accountSelect, state, bankAccounts[0].id);
      }
    };

    this.toggleModal('modal-pago', true);
  },

  confirmPayment() {
    const expenseId = state.pendingPaymentExpenseId;
    const expense = state.expenseEntries.find(e => e.id === expenseId);
    if (!expense) return;

    const amount = parseFloat(document.getElementById('pago-amount').value) || 0;
    const method = document.getElementById('pago-method').value;
    const accountId = document.getElementById('pago-account').value;
    const paymentDate = document.getElementById('pago-date').value;
    const remaining = FaroHelpers.getExpenseRemaining(expense);

    if (!amount || amount <= 0) return alert('Ingresa un monto válido.');
    if (amount > remaining + 0.001) return alert('El monto supera el saldo pendiente.');
    if (!accountId) return alert('Selecciona la cuenta de origen.');
    if (!paymentDate) return alert('Indica la fecha del pago.');

    const account = state.accounts.find(a => a.id === accountId);
    if (!account) return alert('Cuenta no encontrada.');

    const methodLabels = { transfer: 'Transferencia', debit: 'Débito', cash: 'Efectivo' };

    state.movements.push({
      id: 'mov-pago-' + Date.now(),
      account_id: accountId,
      amount,
      currency: expense.currency || state.userSettings.baseCurrency,
      type: 'expense',
      status: 'completed',
      category_id: FaroHelpers.mapExpenseCategoryToMovementCategory(expense.category),
      description: `Pago: ${expense.name} (${methodLabels[method] || method})`,
      occurred_at: new Date(paymentDate + 'T12:00:00').toISOString(),
      effective_at: new Date(paymentDate + 'T12:00:00').toISOString(),
      source: 'payment',
      expense_entry_id: expenseId
    });

    expense.amount_paid = parseFloat(expense.amount_paid || 0) + amount;
    const newRemaining = FaroHelpers.getExpenseRemaining(expense);
    expense.payment_status = newRemaining <= 0 ? 'paid' : 'partial';

    FinancialEngine.recalculateAccountBalances(state);
    state.pendingPaymentExpenseId = null;
    state.saveToStorage();
    this.toggleModal('modal-pago', false);
    this.render();
  },

  renderPagos() {
    const container = document.getElementById('pagosListContainer');
    const countEl = document.getElementById('pagos-pending-count');
    if (!container) return;

    const currencySym = state.userSettings.baseCurrency;
    const today = FaroHelpers.todayString();

    let entries = [...state.expenseEntries];
    if (state.pagosFilter === 'pending') {
      entries = entries.filter(e => FaroHelpers.getExpenseRemaining(e) > 0);
    } else if (state.pagosFilter === 'paid') {
      entries = entries.filter(e => FaroHelpers.getExpenseRemaining(e) <= 0);
    }

    entries.sort((a, b) => {
      if (a.due_date === b.due_date) return 0;
      return (a.due_date || '') > (b.due_date || '') ? 1 : -1;
    });

    const pendingCount = state.expenseEntries.filter(e => FaroHelpers.getExpenseRemaining(e) > 0).length;
    if (countEl) countEl.innerText = `${pendingCount} por pagar`;

    container.innerHTML = '';

    if (entries.length === 0) {
      container.innerHTML = `<div class="item-sub" style="text-align:center; padding:24px 0;">No hay pagos en esta vista.</div>`;
      return;
    }

    entries.forEach(expense => {
      const remaining = FaroHelpers.getExpenseRemaining(expense);
      const status = FaroHelpers.getExpenseStatus(expense);
      const statusLabels = { pending: 'Pendiente', overdue: 'Vencido', partial: 'Parcial', paid: 'Pagado' };
      const statusClasses = {
        pending: 'badge-live',
        overdue: 'alert-critical',
        partial: 'text-blue',
        paid: 'text-green'
      };
      const dueLabel = expense.due_date
        ? new Date(expense.due_date + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
        : 'Sin fecha';
      const isPayable = remaining > 0;

      container.innerHTML += `
        <div class="plan-item-row pagos-item-row ${isPayable ? 'pagos-item-clickable' : ''}" data-expense-id="${expense.id}">
          <div class="plan-item-left">
            <span class="plan-item-name">💸 ${expense.name}</span>
            <span class="plan-item-meta">Vence ${dueLabel} · ${expense.currency || currencySym}</span>
          </div>
          <div class="plan-item-right">
            <span class="plan-item-amount text-red">$${remaining > 0 ? remaining.toFixed(2) : parseFloat(expense.amount).toFixed(2)}</span>
            <span class="badge ${statusClasses[status] || ''}">${statusLabels[status] || status}</span>
          </div>
        </div>
      `;
    });

    container.querySelectorAll('.pagos-item-clickable').forEach(row => {
      row.addEventListener('click', () => {
        this.openPaymentModal(row.getAttribute('data-expense-id'));
      });
    });
  },

  populateBudgetModalCategories() {
    // keep for future use (budget feature)
  },

  // Removed - replaced by saveIngreso/saveEgreso
  saveBudget() {},
  saveCommitment() {},

  // Chat Actions
  handleSendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;

    // Render User message
    this.appendChatMessage(text, 'user');
    input.value = '';

    // Mock processing spinner
    setTimeout(() => {
      const parsed = ChatParser.parseText(text, state);
      if (parsed) {
        this.showChatConfirmation(parsed);
      } else {
        this.appendChatMessage("Lo siento, no logré interpretar el monto ni la acción. Intenta escribir algo como: 'Gasté 18 USD en comida'.", 'bot');
      }
    }, 450);
  },

  appendChatMessage(text, sender) {
    const history = document.getElementById('chatHistory');
    const msg = document.createElement('div');
    msg.className = `msg msg-${sender}`;
    msg.innerHTML = `<div class="msg-bubble">${text}</div>`;
    history.appendChild(msg);
    history.scrollTop = history.scrollHeight;
  },

  showChatConfirmation(parsed) {
    state.chatPendingMovement = parsed;

    // Calculate simulated impact
    const { available: currentDisp } = FinancialEngine.calculateAvailable(state);
    let mockMov = {
      amount: parsed.amount,
      type: parsed.type,
      category_id: parsed.category_id,
      effective_at: new Date().toISOString()
    };
    
    let newDisp = currentDisp;
    if (parsed.type === 'expense') newDisp -= parsed.amount;
    else if (parsed.type === 'income') newDisp += parsed.amount;

    // Update Confirm card details
    document.getElementById('confirm-type').innerText = parsed.type === 'expense' ? 'Gasto (-)' : 'Ingreso (+)';
    document.getElementById('confirm-amount').innerText = `$${parsed.amount.toFixed(2)} ${state.userSettings.baseCurrency}`;
    document.getElementById('confirm-category').innerText = parsed.category_name;
    document.getElementById('confirm-account').innerText = parsed.account_name;
    
    const amountValEl = document.getElementById('confirm-amount');
    if (parsed.type === 'expense') {
      amountValEl.className = 'confirm-val text-red';
    } else {
      amountValEl.className = 'confirm-val text-green';
    }

    document.getElementById('confirm-old-disp').innerText = `$${currentDisp.toFixed(2)}`;
    document.getElementById('confirm-new-disp').innerText = `$${newDisp.toFixed(2)}`;
    
    const newDispEl = document.getElementById('confirm-new-disp');
    if (newDisp < 0) {
      newDispEl.className = 'new-val text-red';
    } else {
      newDispEl.className = 'new-val text-green';
    }

    // Toggle confirm card visibility
    document.getElementById('chatConfirmCard').classList.remove('hidden');
    const history = document.getElementById('chatHistory');
    history.scrollTop = history.scrollHeight;
  },

  discardPendingMovement() {
    state.chatPendingMovement = null;
    document.getElementById('chatConfirmCard').classList.add('hidden');
    this.appendChatMessage("Movimiento cancelado.", 'bot');
  },

  savePendingMovement() {
    const parsed = state.chatPendingMovement;
    if (!parsed) return;

    // Write movement to state
    const newMov = {
      id: 'mov-' + Date.now(),
      account_id: parsed.account_id,
      amount: parsed.amount,
      currency: state.userSettings.baseCurrency,
      type: parsed.type,
      status: 'completed',
      category_id: parsed.category_id,
      description: parsed.originalText,
      occurred_at: new Date().toISOString(),
      effective_at: new Date().toISOString(),
      source: 'chat'
    };

    state.movements.push(newMov);
    
    // Recalculate balances
    FinancialEngine.recalculateAccountBalances(state);
    state.saveToStorage();

    // Reset confirm card
    state.chatPendingMovement = null;
    document.getElementById('chatConfirmCard').classList.add('hidden');
    
    this.appendChatMessage("✅ ¡Movimiento guardado con éxito y disponible actualizado!", 'bot');
    this.render();
  },

  // Sandbox Simulation
  runSimulation() {
    const desc = document.getElementById('sim-desc').value || 'Gasto Simulado';
    const amount = parseFloat(document.getElementById('sim-amount').value) || 0;
    const dateStr = document.getElementById('sim-date').value;

    if (!amount || !dateStr) return alert('Ingresa un monto y una fecha para simular.');

    const simMov = {
      amount,
      type: 'expense',
      effective_at: new Date(dateStr).toISOString()
    };

    const { available: currentDisp } = FinancialEngine.calculateAvailable(state);
    
    // Run simulated projection
    const { alertFound, alertDetails } = ProjectionEngine.generate30DayProjection(state, simMov);

    document.getElementById('sim-res-disp-now').innerText = `$${currentDisp.toFixed(2)}`;
    
    // Find min projected balance
    const projection = ProjectionEngine.generate30DayProjection(state, simMov).points;
    const minBalance = Math.min(...projection.map(p => p.balance));
    document.getElementById('sim-res-disp-min').innerText = `$${minBalance.toFixed(2)}`;
    
    const minEl = document.getElementById('sim-res-disp-min');
    if (minBalance < 0) {
      minEl.className = 'sim-metric-val text-red';
    } else {
      minEl.className = 'sim-metric-val text-green';
    }

    // Toggle simulation alerts
    const alertBox = document.getElementById('sim-alert-box');
    const alertTitle = document.getElementById('sim-alert-title');
    const alertDesc = document.getElementById('sim-alert-desc');
    const alertIcon = document.getElementById('sim-alert-icon');

    if (alertFound) {
      alertBox.className = 'sim-alert-box alert-card alert-critical';
      alertIcon.innerText = '⚠️';
      alertTitle.innerText = 'Advertencia de Tensión';
      alertDesc.innerText = `Esta compra causará quiebre de caja el ${new Date(alertDetails.date).toLocaleDateString('es-ES', {day:'numeric', month:'short'})}, dejando tu disponible en $${alertDetails.amount.toFixed(2)} USD.`;
    } else {
      alertBox.className = 'sim-alert-box alert-card text-green';
      alertIcon.innerText = '✅';
      alertTitle.innerText = 'Viable y Seguro';
      alertDesc.innerText = `Esta compra no genera tensiones financieras en tus próximos 30 días. Tu disponible mínimo proyectado se mantendrá a salvo.`;
    }

    document.getElementById('simulationResultCard').classList.remove('hidden');
  },

  closeSimulation() {
    const descEl = document.getElementById('sim-desc');
    const amtEl = document.getElementById('sim-amount');
    const dateEl = document.getElementById('sim-date');
    const resultCard = document.getElementById('simulationResultCard');
    if (descEl) descEl.value = '';
    if (amtEl) amtEl.value = 1200;
    if (dateEl) dateEl.value = '';
    if (resultCard) resultCard.classList.add('hidden');
  },

  showAiAdvice() {
    const calculations = FinancialEngine.calculateAvailable(state);
    const available = calculations.available;
    const pendingCommitments = calculations.pendingCommitments;
    const remainingSavings = calculations.remainingSavings;
    const activeBudgets = calculations.activeBudgets;
    
    let adviceHtml = '';

    if (available < 0) {
      adviceHtml = `
        <p style="margin-bottom: 12px; font-weight: bold; color: var(--accent-red);">⚠️ ALERTA DE TENSIÓN DE DISPONIBLE</p>
        <p style="margin-bottom: 12px;">Tu disponible actual es negativo (<strong>$${available.toFixed(2)} ${state.userSettings.baseCurrency}</strong>). Esto significa que has comprometido más dinero del que tenés líquido en tu cuenta bancaria.</p>
        <p style="margin-bottom: 12px;"><strong>Diagnóstico del asistente Faro:</strong></p>
        <ul style="margin-left: 20px; margin-bottom: 16px; display: flex; flex-direction: column; gap: 8px; list-style-type: disc;">
          <li>Tienes obligaciones ineludibles por <strong>$${pendingCommitments.toFixed(2)}</strong> este mes.</li>
          <li>Tienes una meta de ahorro pendiente por <strong>$${remainingSavings.toFixed(2)}</strong>.</li>
          <li>Tienes reservas de presupuestos activos no consumidos por <strong>$${activeBudgets.toFixed(2)}</strong>.</li>
        </ul>
        <p style="margin-bottom: 12px; font-weight: bold; color: var(--text-primary);">💡 Recomendación de Acción inmediata:</p>
        <p style="margin-bottom: 8px; line-height: 1.5;">1. <strong>Libera presupuestos:</strong> Ve a la pestaña Presupuestos del Plan y reduce las asignaciones en categorías discrecionales que no hayas consumido. Al liberarlas, el dinero vuelve de inmediato al disponible vivo.</p>
        <p style="margin-bottom: 8px; line-height: 1.5;">2. <strong>Pospón compromisos flexibles:</strong> Si tienes obligaciones o metas de prioridad media o baja, muévelas a una fecha posterior a tu próximo cobro de ingreso.</p>
        <p style="line-height: 1.5;">3. <strong>Freno de gasto diario:</strong> Evita cualquier consumo discrecional hoy. Tu disponible real te está indicando que hoy estás gastando dinero que le pertenece al pago de tus obligaciones del mes.</p>
      `;
    } else if (remainingSavings > 0) {
      adviceHtml = `
        <p style="margin-bottom: 12px; font-weight: bold; color: var(--accent-purple);">📈 META DE AHORRO PENDIENTE</p>
        <p style="margin-bottom: 12px;">Tu disponible está sano (<strong>$${available.toFixed(2)} ${state.userSettings.baseCurrency}</strong>), pero aún no has completado tu objetivo de ahorro mensual de este período. Restan separar <strong>$${remainingSavings.toFixed(2)} ${state.userSettings.baseCurrency}</strong>.</p>
        <p style="margin-bottom: 12px; font-weight: bold; color: var(--text-primary);">💡 Recomendación de Acción:</p>
        <p style="margin-bottom: 8px; line-height: 1.5;">1. <strong>Ahorro automático preventivo:</strong> Registra un gasto en la categoría 'Ahorro' e ingresa una posición en Patrimonio por el mismo valor. Esto previene que ese saldo figure 'libre' en tu Disponible y te lo gastes.</p>
        <p style="line-height: 1.5;">2. <strong>Ajuste presupuestario:</strong> Recorta un 10% de presupuestos variables activos para asegurar la cobertura completa de tu meta de ahorro para la jubilación.</p>
      `;
    } else {
      adviceHtml = `
        <p style="margin-bottom: 12px; font-weight: bold; color: var(--accent-green);">✅ SITUACIÓN FINANCIERA SALUDABLE</p>
        <p style="margin-bottom: 12px;">¡Felicidades! Tu disponible está en positivo (<strong>$${available.toFixed(2)} ${state.userSettings.baseCurrency}</strong>) y has cubierto tu meta de ahorro de este mes.</p>
        <p style="margin-bottom: 12px; font-weight: bold; color: var(--text-primary);">💡 Recomendación de Crecimiento:</p>
        <p style="margin-bottom: 8px; line-height: 1.5;">1. <strong>Invertir excedentes:</strong> Transfiere los saldos sobrantes libres a tu portafolio de inversión (Patrimonio) para acelerar tu construcción de riqueza de jubilación.</p>
        <p style="line-height: 1.5;">2. <strong>Premio de control:</strong> Podés usar una pequeña parte de este disponible libre para un gasto recreativo, simulando primero en el Sandbox para confirmar que tu flujo proyectado siga estable.</p>
      `;
    }

    document.getElementById('aiAdviceContent').innerHTML = adviceHtml;
    this.toggleModal('modal-ai-advice', true);
  },

  // Main Draw Projection Sparkline
  drawProjectionChart() {
    const canvas = document.getElementById('projectionChart');
    if (!canvas) return;

    // Dynamic resolution fitting
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Get projection series
    const { points, alertFound, alertDetails } = ProjectionEngine.generate30DayProjection(state);
    if (points.length === 0) return;

    const padding = 15;
    const graphWidth = canvas.width - padding * 2;
    const graphHeight = canvas.height - padding * 2;

    const balances = points.map(p => p.balance);
    const minVal = Math.min(...balances, 0); // clamp min to at least 0 for scaling reference
    const maxVal = Math.max(...balances, 100);
    const range = maxVal - minVal;

    // Helper coordinates mapper
    const getX = (index) => padding + (index / (points.length - 1)) * graphWidth;
    const getY = (value) => padding + graphHeight - ((value - minVal) / range) * graphHeight;

    // Draw grid baseline for 0 line if negative space exists
    if (minVal < 0) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.2)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      const zeroY = getY(0);
      ctx.moveTo(padding, zeroY);
      ctx.lineTo(canvas.width - padding, zeroY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw main line path
    ctx.beginPath();
    ctx.strokeStyle = alertFound ? 'hsl(350, 89%, 60%)' : 'hsl(150, 84%, 42%)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    points.forEach((p, idx) => {
      const x = getX(idx);
      const y = getY(p.balance);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw gradient area underneath
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (alertFound) {
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.2)');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    } else {
      grad.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
      grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    }
    ctx.fillStyle = grad;
    
    ctx.lineTo(getX(points.length - 1), canvas.height);
    ctx.lineTo(getX(0), canvas.height);
    ctx.closePath();
    ctx.fill();

    // Draw highlighting alert dot if tension found
    if (alertFound && alertDetails) {
      const alertIdx = points.findIndex(p => p.rawDate === alertDetails.date);
      if (alertIdx !== -1) {
        const x = getX(alertIdx);
        const y = getY(points[alertIdx].balance);

        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fillStyle = 'hsl(350, 89%, 60%)';
        ctx.shadowColor = 'hsl(350, 89%, 60%)';
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
        
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  },

  // Main Redraw UI Trigger
  render() {
    // 1. Setup App Shell state based on Onboarding
    if (!state.onboardingCompleted) {
      document.getElementById('view-onboarding').classList.remove('hidden');
      document.getElementById('appNavbar').classList.add('hidden');
      document.getElementById('appHeader').classList.add('hidden');
      return;
    } else {
      document.getElementById('view-onboarding').classList.add('hidden');
      document.getElementById('appNavbar').classList.remove('hidden');
      document.getElementById('appHeader').classList.remove('hidden');
    }

    const isDashboard = state.activeTab === 'dashboard';
    document.getElementById('fabChatBtn')?.classList.toggle('hidden', !isDashboard);
    document.getElementById('fabSimulatorBtn')?.classList.toggle('hidden', !isDashboard);

    // 2. Fetch calculations
    const calculations = FinancialEngine.calculateAvailable(state);
    const currencySym = state.userSettings.baseCurrency;

    // Render Hero Card in Dashboard
    document.getElementById('dash-available').innerText = `$${calculations.available.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${currencySym}`;
    document.getElementById('dash-committed').innerText = `$${calculations.pendingCommitments.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${currencySym}`;
    document.getElementById('dash-savings').innerText = `$${calculations.remainingSavings.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${currencySym}`;

    const availEl = document.getElementById('dash-available');
    if (calculations.available < 0) {
      availEl.className = 'hero-amount text-red';
    } else {
      availEl.className = 'hero-amount text-green';
    }

    // Generate alerts and update dashboard
    const { alertFound, alertDetails } = ProjectionEngine.generate30DayProjection(state);
    const alertContainer = document.getElementById('dash-alert-container');
    
    if (alertFound && alertDetails) {
      alertContainer.classList.remove('hidden');
      const d = new Date(alertDetails.date);
      const dateLabel = d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
      document.getElementById('dash-alert-text').innerText = `Tu disponible caerá a $${alertDetails.amount.toFixed(2)} USD el ${dateLabel} por exceso de compromisos.`;
      
      // Update graph legend label
      document.getElementById('legend-alert-date').innerText = `Alerta ${dateLabel}`;
      document.getElementById('legend-alert-date').classList.remove('hidden');
    } else {
      alertContainer.classList.add('hidden');
      document.getElementById('legend-alert-date').classList.add('hidden');
    }

    // Render Next Obligations in Dashboard (from expense entries)
    const obligationsContainer = document.getElementById('dash-obligations-container');
    if (obligationsContainer) {
      obligationsContainer.innerHTML = '';

      const pendingExpenses = state.expenseEntries
        .filter(e => FaroHelpers.getExpenseRemaining(e) > 0)
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
        .slice(0, 3);

      pendingExpenses.forEach(expense => {
        const d = new Date(expense.due_date + 'T12:00:00');
        const daysLeft = Math.ceil((d - new Date()) / (1000 * 60 * 60 * 24));
        const daysStr = daysLeft < 0
          ? `Vencido (${d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })})`
          : daysLeft === 0 ? 'Vence Hoy'
          : daysLeft === 1 ? 'Vence Mañana'
          : `Vence en ${daysLeft} días (${d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })})`;

        const status = FaroHelpers.getExpenseStatus(expense);
        const priorityClass = status === 'overdue' ? 'alert-critical' : status === 'partial' ? 'text-blue' : 'badge-live';
        const priorityLabel = status === 'overdue' ? 'Vencido' : status === 'partial' ? 'Parcial' : 'Pendiente';
        const remaining = FaroHelpers.getExpenseRemaining(expense);

        obligationsContainer.innerHTML += `
          <div class="dashboard-obligation-row pagos-item-clickable" data-expense-id="${expense.id}">
            <div class="dashboard-obligation-details">
              <span class="dashboard-obligation-title">${expense.name}</span>
              <span class="dashboard-obligation-date">${daysStr}</span>
            </div>
            <div class="dashboard-obligation-badge-container">
              <span class="badge ${priorityClass}">${priorityLabel}</span>
              <span class="dashboard-obligation-amount">$${remaining.toFixed(2)}</span>
            </div>
          </div>
        `;
      });

      obligationsContainer.querySelectorAll('.pagos-item-clickable').forEach(row => {
        row.addEventListener('click', () => {
          this.switchTab('pagos');
          setTimeout(() => this.openPaymentModal(row.getAttribute('data-expense-id')), 150);
        });
      });

      if (pendingExpenses.length === 0) {
        obligationsContainer.innerHTML = `<span class="item-sub" style="display:block; text-align:center; padding: 10px 0;">Sin pagos pendientes</span>`;
      }
    }

    // Set simulator default inputs
    document.getElementById('sim-currency-lbl').innerText = currencySym;
    
    // Set settings inputs
    document.getElementById('cfg-currency').value = currencySym;
    document.getElementById('cfg-savings-goal').value = state.userSettings.monthlySavingsGoal;

    // Helper for recurrence labels
    const recurrenceLabel = (r) => ({
      monthly: 'Mensual', quarterly: 'Trimestral', semiannual: 'Semestral',
      annual: 'Anual', sporadic: 'Esporádico'
    }[r] || r);

    // Render Plan > Ingresos
    const ingresosContainer = document.getElementById('ingresosListContainer');
    if (ingresosContainer) {
      ingresosContainer.innerHTML = '';
      const totalIngresos = state.incomeEntries.reduce((s, e) => s + parseFloat(e.amount), 0);
      const totalEl = document.getElementById('plan-total-ingresos');
      if (totalEl) totalEl.innerText = `$${totalIngresos.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${currencySym}`;
      const countEl = document.getElementById('plan-ingresos-count');
      if (countEl) countEl.innerText = `${state.incomeEntries.length} fuente${state.incomeEntries.length !== 1 ? 's' : ''} de ingreso`;

      if (state.incomeEntries.length === 0) {
        ingresosContainer.innerHTML = `<div class="item-sub" style="text-align:center; padding:20px 0;">Aún no tenés ingresos registrados. Presioná + Nuevo.</div>`;
      } else {
        state.incomeEntries.forEach(entry => {
          const categoryIcons = { sueldo: '💼', aguinaldo: '🎁', emprendimiento: '🚀', clases: '📚', otro: '📌' };
          const icon = categoryIcons[entry.category] || '💰';
          const account = state.accounts.find(a => a.id === entry.account_id);
          const accountLabel = account ? account.name : 'Sin cuenta';
          const effectiveLabel = entry.effective_date
            ? new Date(entry.effective_date + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
            : 'Sin fecha';
          ingresosContainer.innerHTML += `
            <div class="plan-item-row">
              <div class="plan-item-left">
                <span class="plan-item-name">${icon} ${entry.name}</span>
                <span class="plan-item-meta">${recurrenceLabel(entry.recurrence)} · Efectivo ${effectiveLabel} · ${accountLabel}</span>
              </div>
              <div class="plan-item-right">
                <span class="plan-item-amount text-green">+$${parseFloat(entry.amount).toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                <span class="badge badge-live">${entry.currency}</span>
              </div>
            </div>
          `;
        });
      }
    }

    // Render Plan > Egresos
    const egresosContainer = document.getElementById('egresosListContainer');
    if (egresosContainer) {
      egresosContainer.innerHTML = '';
      const totalEgresos = state.expenseEntries.reduce((s, e) => s + parseFloat(e.amount), 0);
      const totalEgEl = document.getElementById('plan-total-egresos');
      if (totalEgEl) totalEgEl.innerText = `$${totalEgresos.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${currencySym}`;
      const countEgEl = document.getElementById('plan-egresos-count');
      if (countEgEl) countEgEl.innerText = `${state.expenseEntries.length} egreso${state.expenseEntries.length !== 1 ? 's' : ''} registrado${state.expenseEntries.length !== 1 ? 's' : ''}`;

      if (state.expenseEntries.length === 0) {
        egresosContainer.innerHTML = `<div class="item-sub" style="text-align:center; padding:20px 0;">Aún no tenés egresos registrados. Presioná + Nuevo.</div>`;
      } else {
        state.expenseEntries.forEach(entry => {
          const categoryIcons = { vivienda: '🏠', servicios: '⚡', suscripciones: '📱', transporte: '🚗', alimentacion: '🍔', salud: '🏥', educacion: '📚', entretenimiento: '🎬', cuotas: '💳', otro: '📌' };
          const icon = categoryIcons[entry.category] || '💸';
          const dueLabel = entry.due_date
            ? new Date(entry.due_date + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
            : 'Sin fecha';
          const status = FaroHelpers.getExpenseStatus(entry);
          const statusLabels = { pending: 'Pendiente', overdue: 'Vencido', partial: 'Parcial', paid: 'Pagado' };
          egresosContainer.innerHTML += `
            <div class="plan-item-row">
              <div class="plan-item-left">
                <span class="plan-item-name">${icon} ${entry.name}</span>
                <span class="plan-item-meta">${recurrenceLabel(entry.recurrence)} · Vence ${dueLabel} · ${entry.currency}</span>
              </div>
              <div class="plan-item-right">
                <span class="plan-item-amount text-red">-$${parseFloat(entry.amount).toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                <span class="badge ${status === 'overdue' ? 'alert-critical' : status === 'paid' ? 'text-green' : 'badge-live'}">${statusLabels[status]}</span>
              </div>
            </div>
          `;
        });
      }
    }

    // Render Patrimonio Tab
    const netWorth = FinancialEngine.calculateNetWorth(state);
    document.getElementById('pat-net-worth').innerText = `$${netWorth.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${currencySym}`;

    const accContainer = document.getElementById('accountsListContainer');
    accContainer.innerHTML = '';
    state.accounts.forEach(a => {
      accContainer.innerHTML += `
        <div class="item-row">
          <div class="item-left">
            <span class="item-title">🏦 ${a.name}</span>
            <span class="item-sub">${a.type === 'bank' ? 'Banco' : a.type === 'cash' ? 'Efectivo' : 'Inversiones'}</span>
          </div>
          <div class="item-right">
            <span class="item-val">$${parseFloat(a.current_balance_cache).toFixed(2)}</span>
          </div>
        </div>
      `;
    });

    const invContainer = document.getElementById('investmentsListContainer');
    invContainer.innerHTML = '';
    state.investmentPositions.forEach(p => {
      invContainer.innerHTML += `
        <div class="item-row">
          <div class="item-left">
            <span class="item-title">📈 ${p.asset}</span>
            <span class="item-sub">Costo invertido: $${parseFloat(p.amount_invested).toFixed(0)}</span>
          </div>
          <div class="item-right">
            <span class="item-val text-purple">$${parseFloat(p.current_value).toFixed(2)}</span>
          </div>
        </div>
      `;
    });

    if (state.investmentPositions.length === 0) {
      invContainer.innerHTML = `<div class="item-sub" style="text-align:center; padding: 20px 0;">No tienes inversiones registradas.</div>`;
    }

    // Render Category list in Config
    const catGrid = document.getElementById('categoriesGrid');
    catGrid.innerHTML = '';
    state.categories.forEach(c => {
      catGrid.innerHTML += `
        <div class="cat-item-pill">
          <span class="cat-dot" style="background-color: ${c.color};"></span>
          <span class="cat-name">${c.icon} ${c.name}</span>
        </div>
      `;
    });

    // Draw projection charts on visual triggers
    this.drawProjectionChart();
    this.renderPagos();
  }
};

// Initialize PWA Web App
window.addEventListener('DOMContentLoaded', () => {
  UIController.init();
});
