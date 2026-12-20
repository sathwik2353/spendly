
"use strict";

(() => {
  const screen = document.getElementById("spendly-lock-screen");
  const form = document.getElementById("spendly-unlock-form");
  const passwordInput = document.getElementById("spendly-lock-password");
  const button = document.getElementById("spendly-unlock-button");
  const message = document.getElementById("spendly-lock-message");

  if (!screen || !form || !passwordInput || !button || !message) {
    console.error("Spendly lock screen HTML is missing.");
    return;
  }

  let unlocked = false;

  function announceUnlocked() {
    unlocked = true;
    screen.hidden = true;
    passwordInput.value = "";
    message.textContent = "";

    document.dispatchEvent(
      new CustomEvent("spendly:unlocked")
    );
  }

  function showLock(text = "") {
    unlocked = false;
    screen.hidden = false;
    passwordInput.value = "";
    message.textContent = text;
    message.classList.remove("success");
  }

  async function checkStatus() {
    showLock("Checking your session...");

    try {
      const result = await window.SpendlyAPI.status();

      if (result.data?.unlocked === true) {
        announceUnlocked();
      } else {
        showLock();
        passwordInput.focus();
      }
    } catch (error) {
      showLock(
        error.status
          ? "Unable to verify your session. Please unlock again."
          : "Cannot connect to Spendly server. Check that the backend is running."
      );
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = passwordInput.value.trim();

    if (!password) {
      message.textContent = "Enter your app-lock password.";
      return;
    }

    button.disabled = true;
    button.textContent = "Unlocking...";
    message.textContent = "";

    try {
      await window.SpendlyAPI.unlock(password);
      announceUnlocked();
    } catch (error) {
      message.textContent =
        error.status === 401
          ? "Incorrect password. Try again."
          : error.message || "Unable to unlock Spendly.";
    } finally {
      button.disabled = false;
      button.textContent = "Unlock Spendly";
      passwordInput.value = "";

      if (!unlocked) {
        passwordInput.focus();
      }
    }
  });

  async function lock() {
    showLock("Locking Spendly...");

    try {
      await window.SpendlyAPI.lock();
      showLock("Spendly is locked.");
    } catch (error) {
      message.textContent =
        "Could not confirm the lock with the server. Check your connection.";
    }
  }

  window.SpendlyLock = {
    checkStatus,
    lock,
    isUnlocked: () => unlocked
  };

  document.addEventListener("DOMContentLoaded", checkStatus);
})();
