
"use strict";

const API_BASE_URL = "https://spendly-production-2132bb60.up.railway.app/api/v1";

class SpendlyAPI {
  async request(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: options.method || "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers,
      },
      ...(options.body !== undefined
        ? { body: JSON.stringify(options.body) }
        : {}),
    });

    const result = await response.json().catch(() => ({
      success: false,
      message: "Invalid server response",
    }));

    if (!response.ok) {
      const error = new Error(
        result.message || `HTTP ${response.status}`
      );
      error.status = response.status;
      error.code = result.code;
      error.details = result.errors;
      throw error;
    }

    return result;
  }

  query(params = {}) {
    const search = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        search.set(key, String(value));
      }
    });

    const result = search.toString();
    return result ? `?${result}` : "";
  }

  // APP LOCK
  status() {
    return this.request("/app-lock/status");
  }

  unlock(password) {
    return this.request("/app-lock/unlock", {
      method: "POST",
      body: { password },
    });
  }

  lock() {
    return this.request("/app-lock/lock", {
      method: "POST",
    });
  }

  // DASHBOARD
  dashboard(params = {}) {
    return this.request(`/dashboard${this.query(params)}`);
  }

  overview(params = {}) {
    return this.request(`/dashboard/overview${this.query(params)}`);
  }

  cashFlow() {
    return this.request("/dashboard/cash-flow");
  }

  expenseBreakdown(params = {}) {
    return this.request(
      `/dashboard/expense-breakdown${this.query(params)}`
    );
  }

  recentTransactions(limit = 10) {
    return this.request(
      `/dashboard/recent-transactions${this.query({ limit })}`
    );
  }

  // TRANSACTIONS
  transactions(params = {}) {
    return this.request(`/transactions${this.query(params)}`);
  }

  transaction(id) {
    return this.request(`/transactions/${encodeURIComponent(id)}`);
  }

  createTransaction(data) {
    return this.request("/transactions", {
      method: "POST",
      body: data,
    });
  }

  updateTransaction(id, data) {
    return this.request(`/transactions/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    });
  }

  deleteTransaction(id) {
    return this.request(`/transactions/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  // WALLETS
  wallets(params = {}) {
    return this.request(`/wallets${this.query(params)}`);
  }

  createWallet(data) {
    return this.request("/wallets", {
      method: "POST",
      body: data,
    });
  }

  updateWallet(id, data) {
    return this.request(`/wallets/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    });
  }

  deleteWallet(id) {
    return this.request(`/wallets/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  archiveWallet(id) {
    return this.request(`/wallets/${encodeURIComponent(id)}/archive`, {
      method: "PATCH",
    });
  }

  restoreWallet(id) {
    return this.request(`/wallets/${encodeURIComponent(id)}/restore`, {
      method: "PATCH",
    });
  }

  walletTransactions(id) {
    return this.request(`/wallets/${encodeURIComponent(id)}/transactions`);
  }

  // CATEGORIES
  categories(params = {}) {
    return this.request(`/categories${this.query(params)}`);
  }

  createCategory(data) {
    return this.request("/categories", {
      method: "POST",
      body: data,
    });
  }

  updateCategory(id, data) {
    return this.request(`/categories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    });
  }

  archiveCategory(id) {
    return this.request(`/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  restoreCategory(id) {
    return this.request(`/categories/${encodeURIComponent(id)}/restore`, {
      method: "PATCH",
    });
  }

  categoryStatistics(id) {
    return this.request(
      `/categories/${encodeURIComponent(id)}/statistics`
    );
  }

  // BUDGETS
  budgets(params = {}) {
    return this.request(`/budgets${this.query(params)}`);
  }

  createBudget(data) {
    return this.request("/budgets", {
      method: "POST",
      body: data,
    });
  }

  updateBudget(id, data) {
    return this.request(`/budgets/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    });
  }

  deleteBudget(id) {
    return this.request(`/budgets/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  // GOALS
  goals(params = {}) {
    return this.request(`/goals${this.query(params)}`);
  }

  createGoal(data) {
    return this.request("/goals", {
      method: "POST",
      body: data,
    });
  }

  updateGoal(id, data) {
    return this.request(`/goals/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    });
  }

  deleteGoal(id) {
    return this.request(`/goals/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  contributeToGoal(id, amount) {
    return this.request(
      `/goals/${encodeURIComponent(id)}/contributions`,
      { method: "POST", body: { amount } }
    );
  }

  withdrawFromGoal(id, amount) {
    return this.request(
      `/goals/${encodeURIComponent(id)}/withdrawals`,
      { method: "POST", body: { amount } }
    );
  }

  // BILLS
  bills(params = {}) {
    return this.request(`/bills${this.query(params)}`);
  }

  createBill(data) {
    return this.request("/bills", {
      method: "POST",
      body: data,
    });
  }

  updateBill(id, data) {
    return this.request(`/bills/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    });
  }

  deleteBill(id) {
    return this.request(`/bills/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  // RECURRING TRANSACTIONS
  recurring(params = {}) {
    return this.request(
      `/recurring-transactions${this.query(params)}`
    );
  }

  createRecurring(data) {
    return this.request("/recurring-transactions", {
      method: "POST",
      body: data,
    });
  }

  updateRecurring(id, data) {
    return this.request(
      `/recurring-transactions/${encodeURIComponent(id)}`,
      { method: "PATCH", body: data }
    );
  }

  toggleRecurring(id) {
    return this.request(
      `/recurring-transactions/${encodeURIComponent(id)}/toggle`,
      { method: "PATCH" }
    );
  }

  deleteRecurring(id) {
    return this.request(
      `/recurring-transactions/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  }
}

window.SpendlyAPI = new SpendlyAPI();

