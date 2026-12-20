
"use strict";

/* =========================================================
   SPENDLY — DASHBOARD API INTEGRATION
   Connects dashboard data to the Spendly backend.
========================================================= */

(() => {
  const API = window.SpendlyAPI;

  if (!API) {
    console.error("SpendlyAPI is missing. Check api.js loading order.");
    return;
  }

  window.SpendlyData = {
    state: {
      dashboard: null,
      overview: null,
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

    unwrap(result) {
      if (result && result.data !== undefined) {
        return result.data;
      }

      return result;
    },

    extractArray(data, key) {
      if (Array.isArray(data)) return data;

      if (!data || typeof data !== "object") {
        return [];
      }

      if (Array.isArray(data.items)) return data.items;
      if (Array.isArray(data.records)) return data.records;
      if (Array.isArray(data[key])) return data[key];

      if (Array.isArray(data.data)) return data.data;

      return [];
    },

    async loadAll() {
      if (this.state.loading) {
        return this.state;
      }

      this.state.loading = true;
      this.state.error = null;

      document.dispatchEvent(
        new CustomEvent("spendly:data-loading")
      );

      const resources = [
        ["dashboard", () => API.dashboard()],
        ["transactions", () => API.transactions()],
        ["wallets", () => API.wallets()],
        ["categories", () => API.categories()],
        ["budgets", () => API.budgets()],
        ["goals", () => API.goals()],
        ["bills", () => API.bills()],
        ["recurring", () => API.recurring()]
      ];

      try {
        const results = await Promise.all(
          resources.map(async ([key, request]) => {
            const response = await request();

            if (response?.success === false) {
              throw new Error(
                response.message || `Unable to load ${key}.`
              );
            }

            return [key, this.unwrap(response)];
          })
        );

        for (const [key, data] of results) {
          if (key === "dashboard") {
            this.state.dashboard = data;

            this.state.overview =
              data?.overview ??
              data?.summary ??
              data;
          } else {
            this.state[key] = this.extractArray(data, key);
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
        this.state.error =
          error.message || "Unable to load Spendly data.";

        document.dispatchEvent(
          new CustomEvent("spendly:data-error", {
            detail: {
              message: this.state.error
            }
          })
        );

        throw error;
      }
    },

    async refresh() {
      return this.loadAll();
    },

    getState() {
      return this.state;
    }
  };

  /* Load backend data after successful unlock. */
  document.addEventListener(
    "spendly:unlocked",
    async () => {
      try {
        await window.SpendlyData.loadAll();
      } catch (error) {
        console.error(
          "Spendly dashboard loading failed:",
          error
        );
      }
    }
  );

})();
