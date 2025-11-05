// js/auth.js
window.auth = {
  apiBase: "http://localhost:5000/api/auth",

  // Show navbar links depending on login state
  updateNav() {
    const token = localStorage.getItem("token");
    const authButtons = document.querySelector(".auth-buttons");
    const userMenu = document.querySelector(".user-menu");

    if (token) {
      if (authButtons) authButtons.style.display = "none";
      if (userMenu) {
        userMenu.style.display = "flex";
        userMenu.innerHTML = `
          <div class="user-dropdown">
            <span class="username">Welcome!</span>
            <div class="dropdown-content">
              <a href="browse.html">Browse</a>
              <a href="post.html">Post Item</a>
              <button id="logout-btn" class="logout-btn">Logout</button>
            </div>
          </div>`;
        document
          .getElementById("logout-btn")
          .addEventListener("click", this.logout);
      }
    } else {
      if (authButtons) authButtons.style.display = "flex";
      if (userMenu) userMenu.style.display = "none";
    }
  },

  // Register a new user
  async register(userData) {
    try {
      const res = await fetch(`${this.apiBase}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      return await res.json();
    } catch {
      return { success: false, message: "Server error. Please try again." };
    }
  },

  // Log in an existing user
  async login(email, password) {
    try {
      const res = await fetch(`${this.apiBase}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await res.json();
      if (result.success) {
        localStorage.setItem("token", result.token);
        localStorage.setItem("userId", result.userId);
      }
      return result;
    } catch {
      return { success: false, message: "Server error. Please try again." };
    }
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    window.location.href = "index.html";
  },
};
