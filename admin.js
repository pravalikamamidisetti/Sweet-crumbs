
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://tyhikubztygrcdglbvje.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_GzrTsjx0JcI7v3Hv2Duu9g_AlhGg29D";
const ADMIN_EMAIL = "pravalikamamidisetti1@gmail.com";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const app = document.querySelector(".admin-wrap");

function showLogin(error = "") {
  app.innerHTML = `
    <div class="login-screen">
      <div class="login-image">
        <div>
          <div class="eyebrow">SWEET CRUMBS PATISSERIE</div>
          <h2>Every sweet detail, beautifully managed.</h2>
        </div>
      </div>
      <div class="login-side">
        <form class="login-card" id="loginForm">
          <div class="eyebrow">ADMINISTRATOR ACCESS</div>
          <h1>Welcome Back</h1>
          <p>Sign in to manage your bakery orders.</p>
          <input id="email" type="email" placeholder="Admin email" required>
          <input id="password" type="password" placeholder="Password" required>
          <button type="submit" id="loginBtn">Sign In to Dashboard</button>
          ${error ? `<div class="message">${escapeHTML(error)}</div>` : ""}
          <a href="index.html" class="back-store">← Back to Sweet Crumbs Store</a>
        </form>
      </div>
    </div>`;

  document.querySelector("#loginForm").addEventListener("submit", login);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;",
    '"':"&quot;", "'":"&#39;"
  }[char]));
}

async function login(event) {
  event.preventDefault();

  const email = document.querySelector("#email").value.trim().toLowerCase();
  const password = document.querySelector("#password").value;
  const button = document.querySelector("#loginBtn");

  if (email !== ADMIN_EMAIL.toLowerCase()) {
    showLogin("This email is not authorized as an admin.");
    return;
  }

  button.disabled = true;
  button.textContent = "Signing in...";

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    showLogin(error.message);
    return;
  }

  await checkAdmin();
}

function renderDashboard(email) {
  app.innerHTML = `
    <div class="dashboard">
      <aside class="sidebar">
        <div class="logo">
          Sweet Crumbs
          <small>BAKERY STUDIO</small>
        </div>

        <div class="side-label">MAIN MENU</div>
        <a href="#dashboard" class="active">✦ &nbsp; Overview</a>
        <a href="#orders">▤ &nbsp; Orders</a>
        <a href="#orders">♧ &nbsp; Order Management</a>

        <div class="side-label">ACCOUNT</div>
        <a href="#dashboard">⚙ &nbsp; Dashboard</a>
        <a href="index.html">♡ &nbsp; Back to Store</a>

        <div class="sidebar-bottom">
          Sweet Crumbs Patisserie<br>
          Crafted with love & care
        </div>
      </aside>

      <main class="main">
        <header class="topbar">
          <div>
            <div class="eyebrow">SWEET CRUMBS / ADMIN</div>
            <h1>Dashboard Overview</h1>
          </div>
          <div class="profile">
            <div class="avatar">SC</div>
            <div><strong>Administrator</strong><br><small>${escapeHTML(email)}</small></div>
            <button class="logout-btn" id="logoutBtn">Logout</button>
          </div>
        </header>

        <section class="hero">
          <div class="eyebrow">YOUR BAKERY AT A GLANCE</div>
          <h2>A little sweetness in every detail.</h2>
          <p>Welcome to your Sweet Crumbs management studio.</p>
        </section>

        <div class="section-heading">
          <h2>Business Overview</h2>
          <span>Live order summary</span>
        </div>

        <section class="stats">
          <div class="stat-card">
            <div class="stat-icon">🧁</div>
            <p>Total Orders</p>
            <h3 id="totalOrders">0</h3>
          </div>
          <div class="stat-card">
            <div class="stat-icon">◷</div>
            <p>Pending Orders</p>
            <h3 id="pendingOrders">0</h3>
          </div>
          <div class="stat-card">
            <div class="stat-icon">✓</div>
            <p>Confirmed Orders</p>
            <h3 id="confirmedOrders">0</h3>
          </div>
          <div class="stat-card">
            <div class="stat-icon">✧</div>
            <p>Completed Orders</p>
            <h3 id="completedOrders">0</h3>
          </div>
        </section>

        <section class="panel" id="orders">
          <div class="panel-title">
            <h2>Recent Orders</h2>
            <span>Customer order management</span>
          </div>

          <div id="ordersMessage"></div>

          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Delivery Address</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Order Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody id="ordersBody"></tbody>
            </table>
          </div>
        </section>
      </main>
    </div>`;

  document.querySelector("#logoutBtn").addEventListener("click", logout);
  loadOrders();
}

async function loadOrders() {
  const message = document.querySelector("#ordersMessage");
  const body = document.querySelector("#ordersBody");

  message.innerHTML = `<div class="message">Loading orders...</div>`;

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    message.innerHTML = `<div class="message">Could not load orders: ${escapeHTML(error.message)}</div>`;
    return;
  }

  const orders = data || [];

  document.querySelector("#totalOrders").textContent = orders.length;

  document.querySelector("#pendingOrders").textContent =
    orders.filter(o => (o.status || "Pending").toLowerCase() === "pending").length;

  document.querySelector("#confirmedOrders").textContent =
    orders.filter(o => (o.status || "").toLowerCase() === "confirmed").length;

  document.querySelector("#completedOrders").textContent =
    orders.filter(o => (o.status || "").toLowerCase() === "completed").length;

  message.innerHTML = orders.length
    ? ""
    : `<div class="message">No orders have been placed yet.</div>`;

  body.innerHTML = orders.map(order => {
    const date = order.created_at
      ? new Date(order.created_at).toLocaleDateString("en-IN")
      : "—";

    const status = ["Pending", "Confirmed", "Completed"].includes(order.status)
      ? order.status
      : "Pending";

    return `
      <tr>
        <td><strong>${escapeHTML(order.customer_name)}</strong></td>
        <td>${escapeHTML(order.customer_phone)}</td>
        <td>${escapeHTML(order.customer_address || "Not provided")}</td>
        <td>${escapeHTML(order.product)}</td>
        <td>${escapeHTML(order.quantity)}</td>
        <td>${escapeHTML(date)}</td>
        <td>
          <select class="status-select" data-id="${escapeHTML(order.id)}">
            <option value="Pending" ${status === "Pending" ? "selected" : ""}>Pending</option>
            <option value="Confirmed" ${status === "Confirmed" ? "selected" : ""}>Confirmed</option>
            <option value="Completed" ${status === "Completed" ? "selected" : ""}>Completed</option>
          </select>
        </td>
      </tr>`;
  }).join("");

  body.querySelectorAll(".status-select").forEach(select => {
    select.addEventListener("change", () => updateStatus(select));
  });
}

async function updateStatus(select) {
  const id = select.dataset.id;
  const newStatus = select.value;

  select.disabled = true;

  const { error } = await supabase
    .from("orders")
    .update({ status: newStatus })
    .eq("id", id);

  if (error) {
    alert("Status update failed: " + error.message);
  } else {
    await loadOrders();
  }

  select.disabled = false;
}

async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Logout failed: " + error.message);
    return;
  }

  showLogin();
}

async function checkAdmin() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    showLogin();
    return;
  }

  const email = data.user.email || "";

  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    await supabase.auth.signOut();
    showLogin("This account does not have admin access.");
    return;
  }

  renderDashboard(email);
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    showLogin();
  }
});

checkAdmin();
