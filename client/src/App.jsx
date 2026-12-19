
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
  });

  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  const [requestForm, setRequestForm] = useState({
    title: "",
    category: "Plumbing",
    description: "",
    address: "",
    urgency: "Normal",
  });

  const categories = [
    { name: "Plumbing", icon: "🔧", color: "plumbing" },
    { name: "Electrical", icon: "⚡", color: "electrical" },
    { name: "AC Repair", icon: "❄️", color: "ac" },
    { name: "Cleaning", icon: "🧹", color: "cleaning" },
    { name: "Other", icon: "🏠", color: "other" },
  ];

  const loadRequests = async (authToken, role) => {
    try {
      const endpoint =
        role === "provider" ? "/requests/provider" : "/requests/my";

      const response = await fetch(API + endpoint, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load requests");
      }

      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    if (token && user) {
      loadRequests(token, user.role);
    }
  }, [token, user]);

  // Live dashboard statistics
  const stats = {
    total: requests.length,
    open: requests.filter((r) => r.status === "Open").length,
    accepted: requests.filter((r) => r.status === "Accepted").length,
    progress: requests.filter((r) => r.status === "In Progress").length,
    completed: requests.filter((r) => r.status === "Completed").length,
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";

      const response = await fetch(API + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (isRegister) {
        setMessage("Registration successful! Please log in.");
        setIsRegister(false);
        setForm({
          name: "",
          email: form.email,
          password: "",
          role: form.role,
        });
      } else {
        setUser(data.user);
        setToken(data.token);
        setMessage("");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken("");
    setRequests([]);
    setMessage("");
    setForm({
      name: "",
      email: "",
      password: "",
      role: "customer",
    });
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(API + "/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not create request");
      }

      setMessage("Your service request has been created!");

      setRequestForm({
        title: "",
        category: "Plumbing",
        description: "",
        address: "",
        urgency: "Normal",
      });

      await loadRequests(token, user.role);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (id, action, status) => {
    setActionLoading(id + action);
    setMessage("");

    try {
      let endpoint = `${API}/requests/${id}/${action}`;
      const options = {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      if (action === "status") {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify({ status });
      }

      const response = await fetch(endpoint, options);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update request");
      }

      const successMessages = {
        accept: "Request accepted successfully!",
        reject: "Request rejected successfully!",
        status: "Request status updated successfully!",
      };

      setMessage(successMessages[action]);
      await loadRequests(token, user.role);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setActionLoading("");
    }
  };

  const getCategory = (category) =>
    categories.find((item) => item.name === category) || categories[4];

  const getStatusClass = (status) =>
    status.toLowerCase().replaceAll(" ", "-");

  const getStatsForDashboard = () => {
    if (user.role === "customer") {
      return [
        {
          label: "Total Requests",
          value: stats.total,
          icon: "📋",
          color: "purple",
        },
        {
          label: "Waiting for Help",
          value: stats.open,
          icon: "⏳",
          color: "orange",
        },
        {
          label: "In Progress",
          value: stats.progress + stats.accepted,
          icon: "🛠️",
          color: "blue",
        },
        {
          label: "Completed",
          value: stats.completed,
          icon: "✅",
          color: "green",
        },
      ];
    }

    return [
      {
        label: "Available Jobs",
        value: stats.open,
        icon: "📥",
        color: "orange",
      },
      {
        label: "Accepted Jobs",
        value: stats.accepted,
        icon: "🤝",
        color: "purple",
      },
      {
        label: "In Progress",
        value: stats.progress,
        icon: "🛠️",
        color: "blue",
      },
      {
        label: "Completed",
        value: stats.completed,
        icon: "✅",
        color: "green",
      },
    ];
  };

  // Authentication page
  if (!user) {
    return (
      <div className="auth-page">
        <nav className="navbar">
          <h2 className="logo">
            FixNear<span>.</span>
          </h2>
          <span className="nav-tagline">Your neighbourhood, taken care of.</span>
        </nav>

        <main className="auth-container">
          <section className="auth-info">
            <span className="hero-pill">✨ YOUR LOCAL SERVICE PARTNER</span>

            <h1>
              Reliable help,
              <br />
              right around
              <br />
              <span>the corner.</span>
            </h1>

            <p className="hero-description">
              From leaking taps to electrical repairs, connect with local
              professionals and get your everyday problems sorted.
            </p>

            <div className="hero-features">
              <div className="hero-feature">
                <span>⚡</span>
                <div>
                  <strong>Quick connections</strong>
                  <small>Find help without the hassle.</small>
                </div>
              </div>

              <div className="hero-feature">
                <span>🤝</span>
                <div>
                  <strong>Simple service tracking</strong>
                  <small>Follow your request from start to finish.</small>
                </div>
              </div>

              <div className="hero-feature">
                <span>🏡</span>
                <div>
                  <strong>Everyday home care</strong>
                  <small>One place for your service needs.</small>
                </div>
              </div>
            </div>

            <div className="hero-decoration">
              <span>🔧</span>
              <span>⚡</span>
              <span>🏠</span>
              <span>🧹</span>
            </div>
          </section>

          <form className="auth-card" onSubmit={handleAuth}>
            <div className="auth-card-heading">
              <span className="auth-icon">👋</span>
              <h2>{isRegister ? "Create an account" : "Welcome back!"}</h2>
              <p className="subtext">
                {isRegister
                  ? "Join FixNear and get things fixed."
                  : "Login to manage your service requests."}
              </p>
            </div>

            {isRegister && (
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                required
              />
            </label>

            {isRegister && (
              <label>
                Account type
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value })
                  }
                >
                  <option value="customer">Customer</option>
                  <option value="provider">Service Provider</option>
                </select>
              </label>
            )}

            <button className="primary-btn auth-submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : isRegister
                ? "Create Account →"
                : "Login →"}
            </button>

            {message && <p className="message">{message}</p>}

            <p className="switch-text">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}{" "}
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setMessage("");
                }}
              >
                {isRegister ? "Login" : "Register"}
              </button>
            </p>

            <p className="auth-footer">
              Made for easier everyday living. 💜
            </p>
          </form>
        </main>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="dashboard">
      <nav className="navbar">
        <h2 className="logo">
          FixNear<span>.</span>
        </h2>

        <div className="nav-user">
          <div className="user-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="user-details">
            <strong>{user.name}</strong>
            <small>
              {user.role === "customer" ? "Customer account" : "Service provider"}
            </small>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            Logout ↗
          </button>
        </div>
      </nav>

      <main className="dashboard-content">
        <section className="welcome-banner">
          <div>
            <p className="eyebrow">
              {user.role === "customer"
                ? "YOUR PERSONAL DASHBOARD"
                : "PROVIDER WORKSPACE"}
            </p>

            <h1>
              {user.role === "customer"
                ? `Hello, ${user.name}! 👋`
                : `Welcome, ${user.name}! 👋`}
            </h1>

            <p>
              {user.role === "customer"
                ? "What do you need help fixing today?"
                : "Ready to help someone in your neighbourhood today?"}
            </p>
          </div>

          <div className="welcome-illustration">
            {user.role === "customer" ? "🏡" : "🧰"}
          </div>
        </section>

        {message && (
          <div className="notice">
            <span>ℹ️</span>
            {message}
            <button
              type="button"
              className="notice-close"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <section className="stats-grid">
          {getStatsForDashboard().map((stat) => (
            <article className={`stat-card ${stat.color}`} key={stat.label}>
              <div className="stat-top">
                <span className="stat-icon">{stat.icon}</span>
                <span className="stat-indicator">LIVE</span>
              </div>
              <h2>{stat.value}</h2>
              <p>{stat.label}</p>
            </article>
          ))}
        </section>

        {/* Customer request form */}
        {user.role === "customer" && (
          <section className="content-section create-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">GET THE HELP YOU NEED</p>
                <h2>Create a service request</h2>
                <p>Tell us what needs fixing. We'll help you get started.</p>
              </div>
              <span className="section-heading-icon">✨</span>
            </div>

            <div className="category-shortcuts">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category.name}
                  className={`category-shortcut ${
                    requestForm.category === category.name ? "selected" : ""
                  }`}
                  onClick={() =>
                    setRequestForm({
                      ...requestForm,
                      category: category.name,
                    })
                  }
                >
                  <span>{category.icon}</span>
                  {category.name}
                </button>
              ))}
            </div>

            <form className="request-form" onSubmit={handleCreateRequest}>
              <label>
                Service title
                <input
                  type="text"
                  placeholder="e.g. Kitchen sink leakage"
                  value={requestForm.title}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      title: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Category
                <select
                  value={requestForm.category}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      category: e.target.value,
                    })
                  }
                >
                  {categories.map((category) => (
                    <option key={category.name}>{category.name}</option>
                  ))}
                </select>
              </label>

              <label className="full-width">
                Description
                <textarea
                  placeholder="Describe the problem and any details the professional should know..."
                  value={requestForm.description}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      description: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Service address
                <input
                  type="text"
                  placeholder="Enter service address"
                  value={requestForm.address}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      address: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Urgency
                <select
                  value={requestForm.urgency}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      urgency: e.target.value,
                    })
                  }
                >
                  <option>Normal</option>
                  <option>Urgent</option>
                </select>
              </label>

              <div className="form-footer">
                <span>📌 Please provide accurate service details.</span>
                <button
                  className="primary-btn"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Submit Request →"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Request list */}
        <section className="content-section">
          <div className="section-heading list-heading">
            <div>
              <p className="eyebrow">
                {user.role === "customer"
                  ? "YOUR SERVICE ACTIVITY"
                  : "FIND YOUR NEXT JOB"}
              </p>
              <h2>
                {user.role === "customer"
                  ? "My Service Requests"
                  : "Service Requests"}
              </h2>
              <p>
                {user.role === "customer"
                  ? "Keep track of the services you've requested."
                  : "Browse requests and help customers nearby."}
              </p>
            </div>

            <span className="request-count">
              {requests.length} {requests.length === 1 ? "request" : "requests"}
            </span>
          </div>

          {requests.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                {user.role === "customer" ? "📭" : "🔎"}
              </span>
              <h3>No requests found</h3>
              <p>
                {user.role === "customer"
                  ? "Your service requests will appear here once you create one."
                  : "There are no available requests right now. Check back soon."}
              </p>
            </div>
          ) : (
            <div className="request-list">
              {requests.map((request) => {
                const category = getCategory(request.category);

                return (
                  <article className="request-card" key={request._id}>
                    <div className="request-heading">
                      <div className="request-title-area">
                        <span className={`category-tag ${category.color}`}>
                          {category.icon} {request.category}
                        </span>
                        <h3>{request.title}</h3>
                      </div>

                      <span
                        className={`status ${getStatusClass(request.status)}`}
                      >
                        {request.status}
                      </span>
                    </div>

                    <p className="request-description">
                      {request.description}
                    </p>

                    <div className="request-details">
                      <span>📍 {request.address}</span>
                      <span>
                        {request.urgency === "Urgent" ? "🔴" : "🟢"}{" "}
                        {request.urgency} priority
                      </span>

                      {user.role === "provider" && request.customer && (
                        <span>👤 {request.customer.name}</span>
                      )}
                    </div>

                    {user.role === "provider" && (
                      <div className="request-actions">
                        {request.status === "Open" && (
                          <>
                            <button
                              className="primary-btn"
                              disabled={actionLoading === request._id + "accept"}
                              onClick={() =>
                                handleRequestAction(
                                  request._id,
                                  "accept"
                                )
                              }
                            >
                              {actionLoading === request._id + "accept"
                                ? "Accepting..."
                                : "✓ Accept Request"}
                            </button>

                            <button
                              className="reject-btn"
                              disabled={actionLoading === request._id + "reject"}
                              onClick={() =>
                                handleRequestAction(
                                  request._id,
                                  "reject"
                                )
                              }
                            >
                              {actionLoading === request._id + "reject"
                                ? "Rejecting..."
                                : "✕ Reject"}
                            </button>
                          </>
                        )}

                        {request.status === "Accepted" && (
                          <button
                            className="primary-btn"
                            disabled={actionLoading === request._id + "status"}
                            onClick={() =>
                              handleRequestAction(
                                request._id,
                                "status",
                                "In Progress"
                              )
                            }
                          >
                            Start Work →
                          </button>
                        )}

                        {request.status === "In Progress" && (
                          <button
                            className="primary-btn"
                            disabled={actionLoading === request._id + "status"}
                            onClick={() =>
                              handleRequestAction(
                                request._id,
                                "status",
                                "Completed"
                              )
                            }
                          >
                            ✓ Mark Completed
                          </button>
                        )}
                      </div>
                    )}

                    {user.role === "customer" && (
                      <details className="tracking-details">
                        <summary>View request details <span>＋</span></summary>

                        <div className="tracking-info">
                          <p>
                            <strong>Current status:</strong> {request.status}
                          </p>
                          <p>
                            <strong>Service:</strong> {request.title}
                          </p>
                          <p>
                            <strong>Category:</strong> {request.category}
                          </p>
                          <p>
                            <strong>Urgency:</strong> {request.urgency}
                          </p>
                          <p>
                            <strong>Address:</strong> {request.address}
                          </p>
                        </div>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <strong>FixNear<span>.</span></strong>
          <span>Making everyday fixes a little easier. 💜</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
