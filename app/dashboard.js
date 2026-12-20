
"use strict";

/* =========================================================
   SPENDLY — COMPLETE DASHBOARD APPLICATION
   Storage | Navigation | Transactions | Budgets | Insights
   Goals | Bills | Wallets | Cards | Reports | Settings
========================================================= */

/* -------------------- 1. CONFIGURATION -------------------- */

const STORAGE_KEY = "spendly_dashboard_v4";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const makeId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const today = () => new Date().toISOString().slice(0, 10);

const CATEGORIES = {
  expense: [
    "Food",
    "Shopping",
    "Transport",
    "Entertainment",
    "Bills",
    "Health",
    "Education",
    "Travel",
    "Other"
  ],

  income: [
    "Salary",
    "Business",
    "Freelance",
    "Investment",
    "Gift",
    "Other"
  ]
};

const CATEGORY_ICONS = {
  Food: "🍜",
  Shopping: "🛍",
  Transport: "🚕",
  Entertainment: "🎬",
  Bills: "🧾",
  Health: "✚",
  Education: "📚",
  Travel: "✈",
  Other: "◈",
  Salary: "↙",
  Business: "▣",
  Freelance: "✦",
  Investment: "↗",
  Gift: "🎁"
};

const CARD_THEMES = [
  "orange-card",
  "purple-card",
  "green-card"
];


/* -------------------- 2. DEFAULT DATA -------------------- */

function createDefaultData() {
  const month = today().slice(0, 7);

  const previous = new Date();
  previous.setDate(1);
  previous.setMonth(previous.getMonth() - 1);

  const previousMonth = previous.toISOString().slice(0, 7);

  const mainWallet = "wallet-main";
  const savingsWallet = "wallet-savings";
  const cashWallet = "wallet-cash";

  return {
    settings: {
      name: "Your profile",
      currency: "INR"
    },

    wallets: [
      {
        id: mainWallet,
        name: "Main account",
        type: "Bank",
        openingBalance: 42000,
        color: "orange"
      },
      {
        id: savingsWallet,
        name: "Savings wallet",
        type: "Savings",
        openingBalance: 18000,
        color: "savings"
      },
      {
        id: cashWallet,
        name: "Cash",
        type: "Cash",
        openingBalance: 3500,
        color: "cash"
      }
    ],

    transactions: [
      {
        id: makeId(),
        title: "Monthly allowance",
        amount: 12000,
        type: "income",
        category: "Salary",
        walletId: mainWallet,
        date: `${month}-02`
      },
      {
        id: makeId(),
        title: "Grocery shopping",
        amount: 1850,
        type: "expense",
        category: "Food",
        walletId: mainWallet,
        date: `${month}-04`
      },
      {
        id: makeId(),
        title: "Transport",
        amount: 620,
        type: "expense",
        category: "Transport",
        walletId: mainWallet,
        date: `${month}-06`
      },
      {
        id: makeId(),
        title: "Online purchase",
        amount: 1450,
        type: "expense",
        category: "Shopping",
        walletId: mainWallet,
        date: `${month}-08`
      },
      {
        id: makeId(),
        title: "Freelance project",
        amount: 5000,
        type: "income",
        category: "Freelance",
        walletId: mainWallet,
        date: `${month}-10`
      },
      {
        id: makeId(),
        title: "Movie night",
        amount: 550,
        type: "expense",
        category: "Entertainment",
        walletId: mainWallet,
        date: `${month}-12`
      },
      {
        id: makeId(),
        title: "Previous month income",
        amount: 10000,
        type: "income",
        category: "Salary",
        walletId: mainWallet,
        date: `${previousMonth}-05`
      },
      {
        id: makeId(),
        title: "Previous month expenses",
        amount: 3200,
        type: "expense",
        category: "Food",
        walletId: mainWallet,
        date: `${previousMonth}-11`
      }
    ],

    budgets: [
      {
        id: makeId(),
        name: "Food",
        limit: 5000,
        category: "Food"
      },
      {
        id: makeId(),
        name: "Shopping",
        limit: 3000,
        category: "Shopping"
      },
      {
        id: makeId(),
        name: "Transport",
        limit: 2000,
        category: "Transport"
      },
      {
        id: makeId(),
        name: "Entertainment",
        limit: 1500,
        category: "Entertainment"
      }
    ],

    goals: [
      {
        id: makeId(),
        name: "New laptop",
        target: 65000,
        saved: 18000,
        deadline: ""
      },
      {
        id: makeId(),
        name: "Emergency fund",
        target: 30000,
        saved: 8500,
        deadline: ""
      }
    ],

    bills: [
      {
        id: makeId(),
        name: "Internet bill",
        amount: 799,
        dueDate: today(),
        walletId: mainWallet,
        paid: false
      },
      {
        id: makeId(),
        name: "Subscription",
        amount: 299,
        dueDate: today(),
        walletId: mainWallet,
        paid: true
      }
    ],

    cards: []
  };
}


/* -------------------- 3. DATA MANAGEMENT -------------------- */

function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return createDefaultData();
    }

    const parsed = JSON.parse(stored);
    const defaults = createDefaultData();

    return {
      ...defaults,
      ...parsed,

      settings: {
        ...defaults.settings,
        ...(parsed.settings || {})
      },

      wallets: Array.isArray(parsed.wallets)
        ? parsed.wallets
        : defaults.wallets,

      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : [],

      budgets: Array.isArray(parsed.budgets)
        ? parsed.budgets
        : [],

      goals: Array.isArray(parsed.goals)
        ? parsed.goals
        : [],

      bills: Array.isArray(parsed.bills)
        ? parsed.bills
        : [],

      cards: Array.isArray(parsed.cards)
        ? parsed.cards
        : []
    };
  } catch (error) {
    console.error("Spendly data loading error:", error);
    return createDefaultData();
  }
}

let db = loadData();

let activePage = "overview";
let editing = null;
let toastTimer = null;

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    console.error("Spendly save error:", error);
    notify("Could not save data. Check your browser storage.");
    return false;
  }
}

function updateApp() {
  if (!saveData()) return;

  renderAll();
}

function findItem(type, id) {
  const collection = db[type + "s"];

  if (!Array.isArray(collection)) return null;

  return collection.find(item => item.id === id) || null;
}


/* -------------------- 4. GENERAL HELPERS -------------------- */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

function money(value) {
  const amount = Number(value) || 0;
  const currency = db.settings.currency || "INR";

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0
    }).format(amount);
  } catch {
    return `${currency} ${Math.round(amount)}`;
  }
}

function formatDate(value) {
  if (!value) return "No date";

  const date = new Date(value + "T00:00:00");

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function notify(message) {
  const toast = $("#toast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

function emptyState(message) {
  return `
    <div class="empty-state">
      ${escapeHTML(message)}
    </div>
  `;
}

function getIcon(category) {
  return CATEGORY_ICONS[category] || "◈";
}

function getWallet(walletId) {
  return db.wallets.find(wallet => wallet.id === walletId);
}

function getWalletName(walletId) {
  return getWallet(walletId)?.name || "Unknown wallet";
}

function getMonthTransactions() {
  const currentMonth = today().slice(0, 7);

  return db.transactions.filter(item =>
    String(item.date).slice(0, 7) === currentMonth
  );
}

function calculateTotals(items = db.transactions) {
  return items.reduce((result, item) => {
    const amount = Number(item.amount) || 0;

    if (item.type === "income") {
      result.income += amount;
    }

    if (item.type === "expense") {
      result.expenses += amount;
    }

    return result;
  }, {
    income: 0,
    expenses: 0
  });
}

function calculateWalletBalance(wallet) {
  const opening = Number(wallet.openingBalance) || 0;

  const movement = db.transactions
    .filter(item => item.walletId === wallet.id)
    .reduce((total, item) => {
      const amount = Number(item.amount) || 0;

      return total + (
        item.type === "income"
          ? amount
          : -amount
      );
    }, 0);

  return opening + movement;
}

function calculateWalletTotal() {
  return db.wallets.reduce((total, wallet) => {
    return total + calculateWalletBalance(wallet);
  }, 0);
}

function calculateCategoryTotals(items = getMonthTransactions()) {
  const result = {};

  items
    .filter(item => item.type === "expense")
    .forEach(item => {
      const category = item.category || "Other";

      result[category] =
        (result[category] || 0) + Number(item.amount || 0);
    });

  return Object.entries(result)
    .sort((a, b) => b[1] - a[1]);
}

function calculateBudgetSpent(category) {
  return getMonthTransactions()
    .filter(item =>
      item.type === "expense" &&
      item.category === category
    )
    .reduce((total, item) => {
      return total + Number(item.amount || 0);
    }, 0);
}

function getPercentage(value, maximum) {
  if (!maximum || maximum <= 0) return 0;

  return Math.min(
    100,
    Math.max(0, value / maximum * 100)
  );
}


/* -------------------- 5. PROFILE AND NAVIGATION -------------------- */

function renderProfile() {
  const name = db.settings.name || "Your profile";
  const initial = name.trim().charAt(0).toUpperCase() || "S";

  $("#sidebarUserName").textContent = name;
  $("#userAvatar").textContent = initial;
  $("#topbarAvatar").textContent = initial;

  $("#settingsName").value = name;
  $("#settingsCurrency").value = db.settings.currency || "INR";

  $("#currentDate").textContent = new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric"
    }
  ).format(new Date());
}

function navigate(page) {
  const target = document.getElementById("page-" + page);

  if (!target) return;

  activePage = page;

  $$(".page").forEach(section => {
    section.classList.toggle(
      "active",
      section.id === "page-" + page
    );
  });

  $$(".nav-item[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  const activeButton = $(`.nav-item[data-page="${page}"]`);

  $("#breadcrumbPage").textContent =
    activeButton
      ? activeButton.textContent.trim()
      : page;

  $("#sidebar").classList.remove("open");
  $("#sidebarOverlay").classList.remove("active");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  renderAll();
}

function setupNavigation() {
  $$(".nav-item[data-page]").forEach(button => {
    button.addEventListener("click", () => {
      navigate(button.dataset.page);
    });
  });

  $$("[data-go-page]").forEach(button => {
    button.addEventListener("click", () => {
      navigate(button.dataset.goPage);
    });
  });

  $("#menuButton").addEventListener("click", () => {
    $("#sidebar").classList.add("open");
    $("#sidebarOverlay").classList.add("active");
  });

  $("#sidebarOverlay").addEventListener("click", () => {
    $("#sidebar").classList.remove("open");
    $("#sidebarOverlay").classList.remove("active");
  });

  $("#quickAddButton").addEventListener("click", () => {
    openModal("transaction");
  });
}


/* -------------------- 6. OVERVIEW -------------------- */

function renderOverview() {
  const monthItems = getMonthTransactions();
  const monthTotals = calculateTotals(monthItems);

  $("#overviewBalance").textContent = money(
    calculateWalletTotal()
  );

  $("#overviewIncome").textContent = money(
    monthTotals.income
  );

  $("#overviewExpenses").textContent = money(
    monthTotals.expenses
  );

  $("#overviewSavings").textContent = money(
    monthTotals.income - monthTotals.expenses
  );

  renderOverviewChart();
  renderOverviewCategories();
  renderOverviewTransactions();
  renderOverviewBudgets();
  renderOverviewGoals();
}

function renderOverviewChart() {
  const period = Math.max(
    1,
    Number($("#overviewPeriod").value || 6)
  );

  const months = [];

  for (let i = period - 1; i >= 0; i--) {
    const date = new Date();

    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    const key = date.toISOString().slice(0, 7);

    const items = db.transactions.filter(item =>
      String(item.date).slice(0, 7) === key
    );

    const totals = calculateTotals(items);

    months.push({
      label: date.toLocaleDateString("en", {
        month: "short"
      }),
      income: totals.income,
      expense: totals.expenses
    });
  }

  const maximum = Math.max(
    1,
    ...months.flatMap(item => [
      item.income,
      item.expense
    ])
  );

  $("#overviewChart").innerHTML = months.map(item => {
    const incomeHeight = Math.max(
      2,
      item.income / maximum * 100
    );

    const expenseHeight = Math.max(
      2,
      item.expense / maximum * 100
    );

    return `
      <div
        class="chart-group"
        title="${escapeHTML(item.label)}: ${money(item.income)} income, ${money(item.expense)} expenses"
      >
        <div
          class="chart-bar"
          style="height:${incomeHeight}%"
        ></div>

        <div
          class="chart-bar expense"
          style="height:${expenseHeight}%"
        ></div>

        <span class="chart-label">
          ${escapeHTML(item.label)}
        </span>
      </div>
    `;
  }).join("");
}

function renderOverviewCategories() {
  const categories = calculateCategoryTotals();
  const total = categories.reduce(
    (sum, item) => sum + item[1],
    0
  );

  $("#overviewCategories").innerHTML = categories.length
    ? categories.slice(0, 6).map(([name, amount]) => {
        const percentage = getPercentage(amount, total);

        return `
          <div class="category-row">
            <strong>
              ${getIcon(name)}
              ${escapeHTML(name)}
            </strong>

            <small>${money(amount)}</small>

            <div class="progress-track">
              <div
                class="progress-fill"
                style="width:${percentage}%"
              ></div>
            </div>
          </div>
        `;
      }).join("")
    : emptyState("No expenses recorded this month.");
}

function renderOverviewTransactions() {
  const recent = [...db.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  $("#overviewTransactions").innerHTML = recent.length
    ? recent.map(item => `
        <div class="transaction-row">
          <div class="transaction-symbol">
            ${getIcon(item.category)}
          </div>

          <div class="transaction-copy">
            <strong>${escapeHTML(item.title)}</strong>
            <small>
              ${escapeHTML(item.category)} ·
              ${formatDate(item.date)}
            </small>
          </div>

          <span class="transaction-value ${
            item.type === "income" ? "positive" : "negative"
          }">
            ${item.type === "income" ? "+" : "−"}${money(item.amount)}
          </span>
        </div>
      `).join("")
    : emptyState("Your transactions will appear here.");
}

function renderOverviewBudgets() {
  $("#overviewBudgets").innerHTML = db.budgets
    .slice(0, 3)
    .map(budget => {
      const spent = calculateBudgetSpent(budget.category);
      const percentage = getPercentage(
        spent,
        budget.limit
      );

      return `
        <div class="mini-budget">
          <div class="mini-budget-top">
            <strong>${escapeHTML(budget.name)}</strong>
            <span>
              ${money(spent)} / ${money(budget.limit)}
            </span>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              style="width:${percentage}%"
            ></div>
          </div>
        </div>
      `;
    }).join("") || emptyState("Create a budget to start tracking.");
}

function renderOverviewGoals() {
  $("#overviewGoals").innerHTML = db.goals
    .slice(0, 3)
    .map(goal => `
      <div class="mini-goal">
        <strong>${escapeHTML(goal.name)}</strong>
        <span>
          ${money(goal.saved)} / ${money(goal.target)}
        </span>
      </div>
    `).join("") || emptyState("Create your first savings goal.");
}


/* -------------------- 7. TRANSACTIONS -------------------- */

function renderTransactions() {
  const monthTotals = calculateTotals(
    getMonthTransactions()
  );

  $("#transactionIncome").textContent =
    money(monthTotals.income);

  $("#transactionExpenses").textContent =
    money(monthTotals.expenses);

  $("#transactionCount").textContent =
    db.transactions.length;

  const search = $("#transactionSearch").value
    .trim()
    .toLowerCase();

  const filter = $("#transactionFilter").value;

  const filtered = [...db.transactions]
    .filter(item => {
      const matchesType =
        filter === "all" || item.type === filter;

      const searchable = [
        item.title,
        item.category,
        item.date,
        getWalletName(item.walletId)
      ].join(" ").toLowerCase();

      return matchesType &&
        searchable.includes(search);
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  $("#transactionResultCount").textContent =
    `${filtered.length} records`;

  $("#transactionsTable").innerHTML = filtered.length
    ? filtered.map(item => `
        <tr>
          <td>
            <div class="table-title">
              ${getIcon(item.category)}
              ${escapeHTML(item.title)}
            </div>
          </td>

          <td>${escapeHTML(item.category)}</td>

          <td>${formatDate(item.date)}</td>

          <td>${escapeHTML(getWalletName(item.walletId))}</td>

          <td class="${
            item.type === "income" ? "positive" : "negative"
          }">
            ${item.type === "income" ? "+" : "−"}${money(item.amount)}
          </td>

          <td>
            <div class="table-actions">
              <button
                class="small-action"
                data-action="edit"
                data-type="transaction"
                data-id="${item.id}"
              >Edit</button>

              <button
                class="small-action"
                data-action="delete"
                data-type="transaction"
                data-id="${item.id}"
              >Delete</button>
            </div>
          </td>
        </tr>
      `).join("")
    : `
      <tr>
        <td colspan="6">
          ${emptyState("No matching transactions found.")}
        </td>
      </tr>
    `;
}


/* -------------------- 8. BUDGETS -------------------- */

function renderBudgets() {
  const totalBudget = db.budgets.reduce(
    (sum, item) => sum + Number(item.limit),
    0
  );

  const totalSpent = db.budgets.reduce(
    (sum, item) => sum + calculateBudgetSpent(item.category),
    0
  );

  $("#budgetTotal").textContent = money(totalBudget);
  $("#budgetSpent").textContent = money(totalSpent);
  $("#budgetRemaining").textContent = money(
    totalBudget - totalSpent
  );

  $("#budgetsGrid").innerHTML = db.budgets.length
    ? db.budgets.map(item => {
        const spent = calculateBudgetSpent(item.category);
        const percentage = getPercentage(spent, item.limit);
        const remaining = Number(item.limit) - spent;

        return `
          <article class="data-card budget-card">
            <div class="data-card-head">
              <div>
                <h3>
                  ${getIcon(item.category)}
                  ${escapeHTML(item.name)}
                </h3>
                <p>${escapeHTML(item.category)} budget</p>
              </div>

              ${actionButtons("budget", item.id)}
            </div>

            <div class="data-card-value">
              ${money(spent)}
            </div>

            <p>
              of ${money(item.limit)} planned
            </p>

            <div class="progress-track">
              <div
                class="progress-fill"
                style="width:${percentage}%"
              ></div>
            </div>

            <div class="data-card-foot">
              <span>${percentage.toFixed(0)}% used</span>
              <span class="${remaining < 0 ? "negative" : "positive"}">
                ${money(remaining)} left
              </span>
            </div>
          </article>
        `;
      }).join("")
    : emptyState("You haven't created any budgets yet.");
}


/* -------------------- 9. INSIGHTS -------------------- */

function renderInsights() {
  const month = calculateTotals(getMonthTransactions());
  const net = month.income - month.expenses;

  $("#insightIncome").textContent = money(month.income);
  $("#insightExpenses").textContent = money(month.expenses);
  $("#insightNet").textContent = money(net);

  const categories = calculateCategoryTotals();
  const total = categories.reduce(
    (sum, item) => sum + item[1],
    0
  );

  $("#insightCategories").innerHTML = categories.length
    ? categories.map(([name, amount]) => {
        const percentage = getPercentage(amount, total);

        return `
          <div class="category-row">
            <strong>
              ${getIcon(name)}
              ${escapeHTML(name)}
            </strong>

            <small>${money(amount)}</small>

            <div class="progress-track">
              <div
                class="progress-fill"
                style="width:${percentage}%"
              ></div>
            </div>
          </div>
        `;
      }).join("")
    : emptyState("Add expenses to see your spending breakdown.");

  const averageExpense = month.expenses /
    Math.max(1, new Date().getDate());

  const largestCategory = categories[0];

  $("#insightSummary").innerHTML = `
    <div class="summary-row">
      <span>Total income</span>
      <strong class="positive">${money(month.income)}</strong>
    </div>

    <div class="summary-row">
      <span>Total expenses</span>
      <strong class="negative">${money(month.expenses)}</strong>
    </div>

    <div class="summary-row">
      <span>Net cash flow</span>
      <strong>${money(net)}</strong>
    </div>

    <div class="summary-row">
      <span>Average daily spending</span>
      <strong>${money(averageExpense)}</strong>
    </div>

    <div class="summary-row">
      <span>Highest spending category</span>
      <strong>
        ${largestCategory
          ? escapeHTML(largestCategory[0])
          : "Not available"}
      </strong>
    </div>

    <div class="summary-row">
      <span>Transactions this month</span>
      <strong>${getMonthTransactions().length}</strong>
    </div>
  `;
}


/* -------------------- 10. SAVINGS GOALS -------------------- */

function renderGoals() {
  $("#goalsGrid").innerHTML = db.goals.length
    ? db.goals.map(goal => {
        const target = Number(goal.target) || 0;
        const saved = Number(goal.saved) || 0;

        const percentage = getPercentage(saved, target);
        const remaining = Math.max(0, target - saved);

        return `
          <article class="data-card goal-card">
            <div class="data-card-head">
              <div>
                <h3>${escapeHTML(goal.name)}</h3>
                <p>
                  ${goal.deadline
                    ? "Target date: " + formatDate(goal.deadline)
                    : "Savings goal"}
                </p>
              </div>

              <div
                class="goal-progress"
                style="--progress:${percentage}%"
              >
                <span>${percentage.toFixed(0)}%</span>
              </div>
            </div>

            <div class="data-card-value">
              ${money(saved)}
            </div>

            <p>Target: ${money(target)}</p>

            <div class="progress-track">
              <div
                class="progress-fill green"
                style="width:${percentage}%"
              ></div>
            </div>

            <div class="data-card-foot">
              <span>${money(remaining)} remaining</span>
              <span>${saved >= target ? "Completed" : "In progress"}</span>
            </div>

            <div class="data-card-foot">
              ${actionButtons(
                "goal",
                goal.id,
                `<button data-action="contribute" data-type="goal" data-id="${goal.id}">＋ Add savings</button>`
              )}
            </div>
          </article>
        `;
      }).join("")
    : emptyState("Create your first savings goal.");
}


/* -------------------- 11. BILLS -------------------- */

function renderBills() {
  const pending = db.bills.filter(item => !item.paid);
  const paid = db.bills.filter(item => item.paid);

  const pendingAmount = pending.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );

  $("#pendingBills").textContent = pending.length;
  $("#pendingAmount").textContent = money(pendingAmount);
  $("#paidBills").textContent = paid.length;

  const sorted = [...db.bills].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate)
  );

  $("#billsTable").innerHTML = sorted.length
    ? sorted.map(bill => `
        <tr>
          <td>
            <div class="table-title">
              ${escapeHTML(bill.name)}
            </div>
          </td>

          <td>${formatDate(bill.dueDate)}</td>

          <td>${escapeHTML(getWalletName(bill.walletId))}</td>

          <td>${money(bill.amount)}</td>

          <td>
            <span class="status ${bill.paid ? "" : "pending"}">
              ${bill.paid ? "Paid" : "Pending"}
            </span>
          </td>

          <td>
            <div class="table-actions">
              ${!bill.paid ? `
                <button
                  class="small-action"
                  data-action="paid"
                  data-type="bill"
                  data-id="${bill.id}"
                >Mark paid</button>
              ` : ""}

              <button
                class="small-action"
                data-action="edit"
                data-type="bill"
                data-id="${bill.id}"
              >Edit</button>

              <button
                class="small-action"
                data-action="delete"
                data-type="bill"
                data-id="${bill.id}"
              >Delete</button>
            </div>
          </td>
        </tr>
      `).join("")
    : `
      <tr>
        <td colspan="6">
          ${emptyState("No bills have been added.")}
        </td>
      </tr>
    `;
}


/* -------------------- 12. WALLETS -------------------- */

function renderWallets() {
  $("#walletTotal").textContent = money(
    calculateWalletTotal()
  );

  $("#walletCount").textContent = db.wallets.length;

  $("#walletsGrid").innerHTML = db.wallets.length
    ? db.wallets.map(wallet => {
        const balance = calculateWalletBalance(wallet);

        return `
          <article class="data-card">
            <div class="wallet-visual ${escapeHTML(wallet.color || "")}">
              <div class="data-card-head">
                <strong>${escapeHTML(wallet.name)}</strong>
                <span>◈</span>
              </div>

              <div>
                <p>Available tracked balance</p>
                <div class="data-card-value">
                  ${money(balance)}
                </div>
              </div>
            </div>

            <div class="data-card-head">
              <div>
                <h3>${escapeHTML(wallet.type)}</h3>
                <p>Opening balance: ${money(wallet.openingBalance)}</p>
              </div>

              ${actionButtons("wallet", wallet.id)}
            </div>
          </article>
        `;
      }).join("")
    : emptyState("Add a wallet to track your balances.");
}


/* -------------------- 13. CARDS -------------------- */

function renderCards() {
  $("#cardsGrid").innerHTML = db.cards.length
    ? db.cards.map(card => {
        const theme = CARD_THEMES[
          Math.max(0, CARD_THEMES.indexOf(card.theme))
        ] || CARD_THEMES[0];

        const lastFour = String(card.last4 || "").slice(-4);

        return `
          <article class="data-card">
            <div class="payment-card-visual ${theme}">
              <div class="data-card-head">
                <strong>SPENDLY</strong>
                <span>◈</span>
              </div>

              <div class="card-chip"></div>

              <div class="card-number">
                •••• &nbsp; •••• &nbsp; •••• &nbsp; ${escapeHTML(lastFour)}
              </div>

              <div class="card-visual-bottom">
                <div>
                  <small>CARDHOLDER</small>
                  <strong>${escapeHTML(card.name)}</strong>
                </div>

                <div>
                  <small>CARD TYPE</small>
                  <strong>${escapeHTML(card.type)}</strong>
                </div>
              </div>
            </div>

            <div class="data-card-head">
              <div>
                <h3>${escapeHTML(card.issuer)}</h3>
                <p>${escapeHTML(card.name)}</p>
              </div>

              ${actionButtons("card", card.id)}
            </div>

            <div class="data-card-foot">
              <span>•••• ${escapeHTML(lastFour)}</span>
              <span>Personal card record</span>
            </div>
          </article>
        `;
      }).join("")
    : emptyState("No cards added. Select Add card to create your first card record.");
}


/* -------------------- 14. REPORTS -------------------- */

function renderReports() {
  const total = calculateTotals(db.transactions);
  const net = total.income - total.expenses;

  $("#reportIncome").textContent = money(total.income);
  $("#reportExpenses").textContent = money(total.expenses);
  $("#reportNet").textContent = money(net);

  const categories = calculateCategoryTotals(
    db.transactions
  );

  $("#reportCategories").innerHTML = categories.length
    ? categories.map(([name, amount]) => `
        <div class="category-row">
          <strong>
            ${getIcon(name)}
            ${escapeHTML(name)}
          </strong>

          <small>${money(amount)}</small>

          <div class="progress-track">
            <div
              class="progress-fill"
              style="width:${getPercentage(
                amount,
                total.expenses
              )}%"
            ></div>
          </div>
        </div>
      `).join("")
    : emptyState("Your expense report will appear here.");
}


/* -------------------- 15. SETTINGS -------------------- */

function renderSettings() {
  $("#settingsName").value = db.settings.name || "";
  $("#settingsCurrency").value = db.settings.currency || "INR";
}

function saveSettings() {
  const name = $("#settingsName").value.trim();
  const currency = $("#settingsCurrency").value;

  if (!name) {
    notify("Please enter a display name.");
    $("#settingsName").focus();
    return;
  }

  db.settings.name = name;
  db.settings.currency = currency;

  updateApp();
  notify("Your preferences have been saved.");
}


/* -------------------- 16. MODAL FIELD BUILDER -------------------- */

function createField(name, label, value, options = {}) {
  const {
    type = "text",
    required = true,
    full = false,
    placeholder = "",
    min,
    max,
    step,
    choices = []
  } = options;

  let control = "";

  if (type === "select") {
    control = `
      <select name="${name}" ${required ? "required" : ""}>
        ${choices.map(choice => `
          <option
            value="${escapeHTML(choice.value)}"
            ${String(choice.value) === String(value) ? "selected" : ""}
          >
            ${escapeHTML(choice.label)}
          </option>
        `).join("")}
      </select>
    `;
  } else {
    control = `
      <input
        type="${type}"
        name="${name}"
        value="${escapeHTML(value ?? "")}"
        placeholder="${escapeHTML(placeholder)}"
        ${required ? "required" : ""}
        ${min !== undefined ? `min="${min}"` : ""}
        ${max !== undefined ? `max="${max}"` : ""}
        ${step !== undefined ? `step="${step}"` : ""}
        ${type === "text" ? 'maxlength="80"' : ""}
      >
    `;
  }

  return `
    <div class="modal-field ${full ? "full" : ""}">
      <label for="field-${name}">
        ${escapeHTML(label)}
      </label>

      ${control}
    </div>
  `;
}

function walletChoices(selectedId) {
  return db.wallets.map(wallet => ({
    value: wallet.id,
    label: wallet.name
  }));
}

function categoryChoices(type) {
  return (CATEGORIES[type] || CATEGORIES.expense).map(category => ({
    value: category,
    label: category
  }));
}

function getModalDefinition(type, item = {}) {
  const walletOptions = walletChoices(item.walletId);
  const definitions = {

    transaction: {
      title: item.id ? "Edit transaction" : "Add transaction",

      fields: [
        createField(
          "title",
          "Transaction name",
          item.title || "",
          { full: true, placeholder: "e.g. Grocery shopping" }
        ),

        createField(
          "type",
          "Transaction type",
          item.type || "expense",
          {
            type: "select",
            choices: [
              { value: "expense", label: "Expense" },
              { value: "income", label: "Income" }
            ]
          }
        ),

        createField(
          "category",
          "Category",
          item.category || "Food",
          {
            type: "select",
            choices: categoryChoices(item.type || "expense")
          }
        ),

        createField(
          "amount",
          "Amount",
          item.amount ?? "",
          { type: "number", min: "0.01", step: "0.01" }
        ),

        createField(
          "date",
          "Date",
          item.date || today(),
          { type: "date" }
        ),

        createField(
          "walletId",
          "Wallet",
          item.walletId || walletOptions[0]?.value || "",
          {
            type: "select",
            choices: walletOptions,
            full: true
          }
        )
      ]
    },

    budget: {
      title: item.id ? "Edit budget" : "Create budget",

      fields: [
        createField(
          "name",
          "Budget name",
          item.name || "",
          { full: true }
        ),

        createField(
          "category",
          "Category",
          item.category || "Food",
          {
            type: "select",
            choices: categoryChoices("expense")
          }
        ),

        createField(
          "limit",
          "Monthly limit",
          item.limit ?? "",
          { type: "number", min: "0.01", step: "0.01" }
        )
      ]
    },

    goal: {
      title: item.id ? "Edit savings goal" : "Create savings goal",

      fields: [
        createField(
          "name",
          "Goal name",
          item.name || "",
          { full: true }
        ),

        createField(
          "target",
          "Target amount",
          item.target ?? "",
          { type: "number", min: "0.01", step: "0.01" }
        ),

        createField(
          "saved",
          "Already saved",
          item.saved ?? 0,
          { type: "number", min: "0", step: "0.01" }
        ),

        createField(
          "deadline",
          "Target date",
          item.deadline || "",
          { type: "date", required: false, full: true }
        )
      ]
    },

    bill: {
      title: item.id ? "Edit bill" : "Add bill",

      fields: [
        createField(
          "name",
          "Bill name",
          item.name || "",
          { full: true }
        ),

        createField(
          "amount",
          "Amount",
          item.amount ?? "",
          { type: "number", min: "0.01", step: "0.01" }
        ),

        createField(
          "dueDate",
          "Due date",
          item.dueDate || today(),
          { type: "date" }
        ),

        createField(
          "walletId",
          "Payment wallet",
          item.walletId || walletOptions[0]?.value || "",
          {
            type: "select",
            choices: walletOptions,
            full: true
          }
        )
      ]
    },

    wallet: {
      title: item.id ? "Edit wallet" : "Add wallet",

      fields: [
        createField(
          "name",
          "Wallet name",
          item.name || "",
          { full: true }
        ),

        createField(
          "type",
          "Wallet type",
          item.type || "Bank",
          {
            type: "select",
            choices: [
              { value: "Bank", label: "Bank account" },
              { value: "Savings", label: "Savings" },
              { value: "Cash", label: "Cash" },
              { value: "Digital", label: "Digital wallet" },
              { value: "Other", label: "Other" }
            ]
          }
        ),

        createField(
          "openingBalance",
          "Opening balance",
          item.openingBalance ?? 0,
          { type: "number", min: "0", step: "0.01" }
        ),

        createField(
          "color",
          "Appearance",
          item.color || "orange",
          {
            type: "select",
            choices: [
              { value: "orange", label: "Orange" },
              { value: "cash", label: "Green" },
              { value: "savings", label: "Purple" }
            ]
          }
        )
      ]
    },

    card: {
      title: item.id ? "Edit card record" : "Add card",

      fields: [
        createField(
          "name",
          "Cardholder / nickname",
          item.name || "",
          {
            full: true,
            placeholder: "e.g. Personal card"
          }
        ),

        createField(
          "issuer",
          "Bank or issuer",
          item.issuer || "",
          { full: true, placeholder: "e.g. Example Bank" }
        ),

        createField(
          "type",
          "Card type",
          item.type || "Debit",
          {
            type: "select",
            choices: [
              { value: "Debit", label: "Debit card" },
              { value: "Credit", label: "Credit card" },
              { value: "Prepaid", label: "Prepaid card" },
              { value: "Other", label: "Other" }
            ]
          }
        ),

        createField(
          "last4",
          "Last four digits only",
          item.last4 || "",
          {
            type: "text",
            placeholder: "1234",
            max: "9999"
          }
        ),

        createField(
          "theme",
          "Card appearance",
          item.theme || CARD_THEMES[0],
          {
            type: "select",
            choices: [
              { value: CARD_THEMES[0], label: "Orange" },
              { value: CARD_THEMES[1], label: "Purple" },
              { value: CARD_THEMES[2], label: "Green" }
            ]
          }
        )
      ]
    },

    contribution: {
      title: "Add savings contribution",

      fields: [
        createField(
          "amount",
          "Contribution amount",
          "",
          { type: "number", min: "0.01", step: "0.01", full: true }
        )
      ]
    }
  };

  return definitions[type] || null;
}


/* -------------------- 17. OPEN AND CLOSE MODALS -------------------- */

function openModal(type, id = null) {
  const item = id ? findItem(type, id) : {};
  const definition = getModalDefinition(type, item || {});

  if (!definition) {
    notify("This form is not available.");
    return;
  }

  if (
    ["transaction", "bill"].includes(type) &&
    db.wallets.length === 0
  ) {
    notify("Create a wallet before adding this item.");
    navigate("wallets");
    return;
  }

  editing = {
    type,
    id,
    itemId: id
  };

  $("#modalTitle").textContent = definition.title;

  $("#modalFields").innerHTML =
    definition.fields.join("");

  $("#modalOverlay").classList.add("open");
  $("#modalOverlay").setAttribute("aria-hidden", "false");

  const firstInput = $("#modalFields input, #modalFields select");

  if (firstInput) {
    setTimeout(() => firstInput.focus(), 80);
  }
}

function closeModal() {
  $("#modalOverlay").classList.remove("open");
  $("#modalOverlay").setAttribute("aria-hidden", "true");

  $("#modalForm").reset();

  editing = null;
}

function setupModal() {
  $$("[data-open-modal]").forEach(button => {
    button.addEventListener("click", () => {
      openModal(button.dataset.openModal);
    });
  });

  $("#modalClose").addEventListener("click", closeModal);
  $("#modalCancel").addEventListener("click", closeModal);

  $("#modalOverlay").addEventListener("click", event => {
    if (event.target === $("#modalOverlay")) {
      closeModal();
    }
  });

  document.addEventListener("keydown", event => {
    if (
      event.key === "Escape" &&
      $("#modalOverlay").classList.contains("open")
    ) {
      closeModal();
    }
  });

  $("#modalFields").addEventListener("change", event => {
    if (event.target.name !== "type") return;

    if (editing?.type !== "transaction") return;

    const categorySelect = $('#modalFields select[name="category"]');

    if (!categorySelect) return;

    const selectedType = event.target.value;

    categorySelect.innerHTML = categoryChoices(selectedType)
      .map(option => `
        <option value="${escapeHTML(option.value)}">
          ${escapeHTML(option.label)}
        </option>
      `).join("");
  });

  $("#modalForm").addEventListener("submit", event => {
    event.preventDefault();
    saveModalData();
  });
}


/* -------------------- 18. SAVE MODAL DATA -------------------- */

function getFormValues() {
  const formData = new FormData($("#modalForm"));

  return Object.fromEntries(formData.entries());
}

function numberValue(value) {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
}

function validateAmount(value, allowZero = false) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return false;

  if (allowZero) return amount >= 0;

  return amount > 0;
}

function saveModalData() {
  if (!editing) return;

  const { type, id } = editing;
  const values = getFormValues();

  const collection = db[type + "s"];

  if (type !== "contribution" && !Array.isArray(collection)) {
    notify("Unable to save this item.");
    return;
  }

  if (type === "transaction") {
    if (!values.title.trim()) {
      notify("Enter a transaction name.");
      return;
    }

    if (!validateAmount(values.amount)) {
      notify("Enter an amount greater than zero.");
      return;
    }

    if (!getWallet(values.walletId)) {
      notify("Select a valid wallet.");
      return;
    }

    const transaction = {
      id: id || makeId(),
      title: values.title.trim(),
      amount: numberValue(values.amount),
      type: values.type,
      category: values.category,
      walletId: values.walletId,
      date: values.date
    };

    if (id) {
      replaceItem("transactions", id, transaction);
    } else {
      db.transactions.push(transaction);
    }
  }

  if (type === "budget") {
    if (!values.name.trim() || !validateAmount(values.limit)) {
      notify("Enter a name and a valid budget limit.");
      return;
    }

    const duplicate = db.budgets.find(item =>
      item.category === values.category &&
      item.id !== id
    );

    if (duplicate) {
      notify("A budget already exists for this category.");
      return;
    }

    const budget = {
      id: id || makeId(),
      name: values.name.trim(),
      category: values.category,
      limit: numberValue(values.limit)
    };

    if (id) {
      replaceItem("budgets", id, budget);
    } else {
      db.budgets.push(budget);
    }
  }

  if (type === "goal") {
    if (!values.name.trim() || !validateAmount(values.target)) {
      notify("Enter a goal name and a valid target.");
      return;
    }

    if (!validateAmount(values.saved, true)) {
      notify("Saved amount cannot be negative.");
      return;
    }

    const goal = {
      id: id || makeId(),
      name: values.name.trim(),
      target: numberValue(values.target),
      saved: numberValue(values.saved),
      deadline: values.deadline || ""
    };

    if (id) {
      replaceItem("goals", id, goal);
    } else {
      db.goals.push(goal);
    }
  }

  if (type === "bill") {
    if (!values.name.trim() || !validateAmount(values.amount)) {
      notify("Enter a bill name and valid amount.");
      return;
    }

    if (!getWallet(values.walletId)) {
      notify("Select a valid wallet.");
      return;
    }

    const oldBill = id ? findItem("bill", id) : null;

    const bill = {
      id: id || makeId(),
      name: values.name.trim(),
      amount: numberValue(values.amount),
      dueDate: values.dueDate,
      walletId: values.walletId,
      paid: oldBill ? oldBill.paid : false
    };

    if (id) {
      replaceItem("bills", id, bill);
    } else {
      db.bills.push(bill);
    }
  }

  if (type === "wallet") {
    if (!values.name.trim()) {
      notify("Enter a wallet name.");
      return;
    }

    if (!validateAmount(values.openingBalance, true)) {
      notify("Enter a valid opening balance.");
      return;
    }

    const wallet = {
      id: id || makeId(),
      name: values.name.trim(),
      type: values.type,
      openingBalance: numberValue(values.openingBalance),
      color: values.color
    };

    if (id) {
      replaceItem("wallets", id, wallet);
    } else {
      db.wallets.push(wallet);
    }
  }

  if (type === "card") {
    const last4 = values.last4.trim();

    if (!values.name.trim() || !values.issuer.trim()) {
      notify("Enter the card nickname and issuer.");
      return;
    }

    if (!/^\d{4}$/.test(last4)) {
      notify("Enter exactly four digits.");
      return;
    }

    const card = {
      id: id || makeId(),
      name: values.name.trim(),
      issuer: values.issuer.trim(),
      type: values.type,
      last4,
      theme: values.theme
    };

    if (id) {
      replaceItem("cards", id, card);
    } else {
      db.cards.push(card);
    }
  }

  if (type === "contribution") {
    const goal = findItem("goal", id);

    if (!goal || !validateAmount(values.amount)) {
      notify("Enter a valid contribution.");
      return;
    }

    goal.saved += numberValue(values.amount);
  }

  closeModal();
  updateApp();

  notify(
    type === "contribution"
      ? "Savings contribution added."
      : id
        ? "Changes saved successfully."
        : "New item added successfully."
  );
}

function replaceItem(collectionName, id, replacement) {
  const index = db[collectionName].findIndex(item =>
    item.id === id
  );

  if (index !== -1) {
    db[collectionName][index] = replacement;
  }
}


/* -------------------- 19. EDIT AND DELETE -------------------- */

function actionButtons(type, id, extraButton = "") {
  return `
    <div class="table-actions">
      <button class="small-action" data-action="edit" data-type="${type}" data-id="${id}">Edit</button>
      <button class="small-action" data-action="delete" data-type="${type}" data-id="${id}">Delete</button>
      ${extraButton}
    </div>
  `;
}

function editItem(type, id) {
  if (type === "goal" || type === "transaction" ||
      type === "budget" || type === "bill" ||
      type === "wallet" || type === "card") {
    openModal(type, id);
  }
}

function deleteItem(type, id) {
  const collection = db[type + "s"];

  if (!Array.isArray(collection)) return;

  if (type === "wallet") {
    const usedByTransaction = db.transactions.some(
      item => item.walletId === id
    );

    const usedByBill = db.bills.some(
      item => item.walletId === id
    );

    if (usedByTransaction || usedByBill) {
      notify("This wallet is linked to records. Edit those records first.");
      return;
    }
  }

  const item = collection.find(entry => entry.id === id);

  if (!item) return;

  const confirmed = window.confirm(
    `Delete "${item.name || item.title || type}"? This cannot be undone.`
  );

  if (!confirmed) return;

  db[type + "s"] = collection.filter(
    entry => entry.id !== id
  );

  updateApp();
  notify("Item deleted.");
}


/* -------------------- 20. GOAL CONTRIBUTIONS -------------------- */

function addContribution(id) {
  const goal = db.goals.find(item => item.id === id);

  if (!goal) return;

  openModal("contribution", id);
}


/* -------------------- 21. BILL PAYMENT -------------------- */

function markBillPaid(id) {
  const bill = db.bills.find(item => item.id === id);

  if (!bill || bill.paid) return;

  const wallet = getWallet(bill.walletId);

  if (!wallet) {
    notify("The bill's wallet could not be found.");
    return;
  }

  const currentBalance = calculateWalletBalance(wallet);

  if (currentBalance < Number(bill.amount)) {
    notify("This wallet has insufficient tracked balance.");
    return;
  }

  const confirmed = window.confirm(
    `Mark "${bill.name}" as paid and record ${money(bill.amount)} as an expense?`
  );

  if (!confirmed) return;

  bill.paid = true;

  db.transactions.push({
    id: makeId(),
    title: bill.name,
    amount: Number(bill.amount),
    type: "expense",
    category: "Bills",
    walletId: bill.walletId,
    date: today()
  });

  updateApp();

  notify("Bill marked paid and expense recorded.");
}


/* -------------------- 22. GLOBAL ACTION HANDLER -------------------- */

function setupActions() {
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const type = button.dataset.type;
    const id = button.dataset.id;

    if (!type || !id) return;

    if (action === "edit") {
      editItem(type, id);
    }

    if (action === "delete") {
      deleteItem(type, id);
    }

    if (action === "contribute" && type === "goal") {
      addContribution(id);
    }

    if (action === "paid" && type === "bill") {
      markBillPaid(id);
    }
  });
}


/* -------------------- 23. TRANSACTION SEARCH -------------------- */

function setupTransactionFilters() {
  $("#transactionSearch").addEventListener("input", () => {
    renderTransactions();
  });

  $("#transactionFilter").addEventListener("change", () => {
    renderTransactions();
  });

  $("#overviewPeriod").addEventListener("change", () => {
    renderOverviewChart();
  });
}


/* -------------------- 24. CSV EXPORT -------------------- */

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], {
    type: mimeType
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function csvCell(value) {
  const safe = String(value ?? "");

  return `"${safe.replace(/"/g, '""')}"`;
}

function exportCSV() {
  const headings = [
    "Transaction",
    "Type",
    "Category",
    "Date",
    "Wallet",
    "Amount"
  ];

  const rows = db.transactions.map(item => [
    item.title,
    item.type,
    item.category,
    item.date,
    getWalletName(item.walletId),
    item.amount
  ]);

  const csv = [
    headings.map(csvCell).join(","),
    ...rows.map(row => row.map(csvCell).join(","))
  ].join("\n");

  downloadFile(
    "\uFEFF" + csv,
    "spendly-transactions.csv",
    "text/csv;charset=utf-8"
  );

  notify("CSV report exported.");
}


/* -------------------- 25. JSON BACKUP -------------------- */

function exportBackup() {
  const backup = {
    application: "Spendly",
    version: 4,
    exportedAt: new Date().toISOString(),
    data: db
  };

  downloadFile(
    JSON.stringify(backup, null, 2),
    "spendly-backup.json",
    "application/json"
  );

  notify("Your backup has been downloaded.");
}


/* -------------------- 26. RESET DATA -------------------- */

function resetData() {
  const confirmed = window.confirm(
    "Reset all Spendly data? This deletes your saved transactions, wallets, budgets, cards and goals from this browser."
  );

  if (!confirmed) return;

  const secondConfirmation = window.confirm(
    "Are you absolutely sure? This action cannot be undone."
  );

  if (!secondConfirmation) return;

  db = createDefaultData();

  updateApp();
  navigate("overview");

  notify("Spendly data has been reset.");
}


/* -------------------- 27. SETTINGS EVENTS -------------------- */

function setupSettings() {
  $("#saveSettingsButton").addEventListener("click", saveSettings);

  $("#backupButton").addEventListener("click", exportBackup);

  $("#reportDownloadButton").addEventListener(
    "click",
    exportBackup
  );

  $("#exportCsvButton").addEventListener(
    "click",
    exportCSV
  );

  $("#resetButton").addEventListener(
    "click",
    resetData
  );
}


/* -------------------- 28. RENDER ALL PAGES -------------------- */

function renderAll() {
  renderProfile();

  renderOverview();
  renderTransactions();
  renderBudgets();
  renderInsights();
  renderGoals();
  renderBills();
  renderWallets();
  renderCards();
  renderReports();
  renderSettings();
}


/* -------------------- 29. APPLICATION STARTUP -------------------- */

function initializeSpendly() {
  setupNavigation();
  setupModal();
  setupActions();
  setupTransactionFilters();
  setupSettings();

  renderAll();

  navigate("overview");

  console.log("Spendly dashboard initialized successfully.");
}

document.addEventListener(
  "DOMContentLoaded",
  initializeSpendly
);


/* =========================================================
   SPENDLY — LIVE DASHBOARD RENDERING
========================================================= */

(() => {
  "use strict";

  const money = (value, currency = "INR") => {
    const amount = Number(value);

    if (!Number.isFinite(amount)) return "—";

    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0
      }).format(amount);
    } catch {
      return `${currency} ${amount.toFixed(0)}`;
    }
  };

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function firstValue(object, keys) {
    if (!object || typeof object !== "object") {
      return undefined;
    }

    for (const key of keys) {
      const value = object[key];

      if (value !== undefined && value !== null) {
        return value;
      }
    }

    return undefined;
  }

  function renderOverview(state) {
    const overview =
      state.overview ||
      state.dashboard?.overview ||
      state.dashboard?.summary ||
      state.dashboard?.stats ||
      state.dashboard;

    if (!overview) return;

    const currency =
      firstValue(overview, ["currency", "currencyCode"]) || "INR";

    const balance = firstValue(overview, [
      "balance",
      "totalBalance",
      "currentBalance",
      "total_balance"
    ]);

    const income = firstValue(overview, [
      "income",
      "monthlyIncome",
      "totalIncome",
      "monthly_income"
    ]);

    const expenses = firstValue(overview, [
      "expenses",
      "monthlyExpenses",
      "totalExpenses",
      "monthly_expenses"
    ]);

    let savings = firstValue(overview, [
      "savings",
      "netSavings",
      "cashFlow",
      "net_savings",
      "cash_flow"
    ]);

    if (
      savings === undefined &&
      income !== undefined &&
      expenses !== undefined
    ) {
      savings = Number(income) - Number(expenses);
    }

    const updates = [
      ["overviewBalance", balance],
      ["overviewIncome", income],
      ["overviewExpenses", expenses],
      ["overviewSavings", savings]
    ];

    updates.forEach(([id, value]) => {
      const element = document.getElementById(id);

      if (element && value !== undefined) {
        element.textContent = money(value, currency);
      }
    });
  }

  function renderRecentTransactions(state) {
    const container = document.getElementById(
      "overviewTransactions"
    );

    if (!container) return;

    const transactions =
      state.recentTransactions?.length
        ? state.recentTransactions
        : state.dashboard?.recentTransactions ||
          state.dashboard?.transactions ||
          [];

    if (!Array.isArray(transactions)) return;

    if (!transactions.length) {
      container.innerHTML =
        '<div class="empty-state">Your transactions will appear here.</div>';
      return;
    }

    container.innerHTML = transactions
      .slice(0, 5)
      .map(transaction => {
        const title =
          transaction.description ||
          transaction.title ||
          transaction.name ||
          "Transaction";

        const category =
          typeof transaction.category === "object"
            ? transaction.category?.name
            : transaction.category;

        const type = String(
          transaction.type || ""
        ).toLowerCase();

        const isIncome = type === "income";

        const amount = money(
          transaction.amount,
          transaction.wallet?.currency || "INR"
        );

        const dateValue =
          transaction.date ||
          transaction.transactionDate ||
          transaction.createdAt;

        let formattedDate = "";

        if (dateValue) {
          const date = new Date(dateValue);

          if (!Number.isNaN(date.getTime())) {
            formattedDate = date.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric"
            });
          }
        }

        const description = [
          category || type,
          formattedDate
        ].filter(Boolean).join(" · ");

        return `
          <div class="transaction-row">
            <div class="transaction-symbol">◈</div>

            <div class="transaction-copy">
              <strong>${escapeHTML(title)}</strong>
              <small>${escapeHTML(description)}</small>
            </div>

            <span class="transaction-value ${
              isIncome ? "positive" : "negative"
            }">
              ${isIncome ? "+" : "−"}${amount}
            </span>
          </div>
        `;
      })
      .join("");
  }

  function renderLiveDashboard(state) {
    if (!state || !state.loaded) return;

    renderOverview(state);
    renderRecentTransactions(state);
  }

  document.addEventListener("spendly:data-loaded", event => {
    renderLiveDashboard(event.detail);
  });

  /*
    Reapply server values after normal dashboard navigation.
    The original dashboard renderAll() uses local browser data.
  */
  const originalRenderAll = window.renderAll;

  if (
    typeof originalRenderAll === "function" &&
    !originalRenderAll.__spendlyApiWrapped
  ) {
    const wrappedRenderAll = function (...args) {
      const result = originalRenderAll.apply(this, args);

      if (window.SpendlyData?.state?.loaded) {
        renderLiveDashboard(window.SpendlyData.state);
      }

      return result;
    };

    wrappedRenderAll.__spendlyApiWrapped = true;
    window.renderAll = wrappedRenderAll;
  }

  document.addEventListener("spendly:data-error", event => {
    console.error(
      "Unable to load live Spendly data:",
      event.detail?.message
    );
  });
})();
