
"use strict";

/* =========================================================
   SPENDLY — DASHBOARD API INTEGRATION
========================================================= */

window.SpendlyData = {
  state: {
    dashboard: null,
    transactions: [],
    wallets: [],
    categories: [],
    budgets: [],
    goals: [],
    bills: [],
    recurring: [],
    loading: false,
    error: null
  },

  async loadAll() {
    this.state.loading = true;
    this.state.error = null;

    const resources = [
      ["dashboard", () => SpendlyAPI.dashboard()],
      ["transactions", () => SpendlyAPI.transactions()],
      ["wallets", () => SpendlyAPI.wallets()],
      ["categories", () => SpendlyAPI.categories()],
      ["budgets", () => SpendlyAPI.budgets()],
      ["goals", () => SpendlyAPI.goals()],
      ["bills", () => SpendlyAPI.bills()],
      ["recurring", () => SpendlyAPI.recurring()]
    ];

    try {
      const results = await Promise.all(
        resources.map(async ([key, request]) => {
          const result = await request();
          return [key, result.data];
        })
      );

      for (const [key, data] of results) {
        this.state[key] = this.extractArray(data);
        if (key === "dashboard") {
          this.state.dashboard = data;
        }
      }

      this.state.loading = false;

      document.dispatchEvent(
        new CustomEvent("spendly:data-loaded", {
          detail: this.state
        })
      );

      return this.state;
    } catch (error) {
      this.state.loading = false;
      this.state.error = error.message;

      document.dispatchEvent(
        new CustomEvent("spendly:data-error", {
          detail: { message: error.message }
        })
      );

      throw error;
    }
  },

  extractArray(data) {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.transactions)) return data.transactions;
    if (Array.isArray(data?.wallets)) return data.wallets;
    if (Array.isArray(data?.categories)) return data.categories;
    if (Array.isArray(data?.budgets)) return data.budgets;
    if (Array.isArray(data?.goals)) return data.goals;
    if (Array.isArray(data?.bills)) return data.bills;

    return [];
  },

  async refresh() {
    return this.loadAll();
  }
};

/* Load data only after app unlock. */
document.addEventListener("spendly:unlocked", async () => {
  try {
    await window.SpendlyData.loadAll();
  } catch (error) {
    console.error("Spendly dashboard loading failed:", error);
  }
});
