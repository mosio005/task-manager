// ======================================
// API Fetch
// ======================================

async function apiFetch(endpoint, options = {}) {
  let accessToken = sessionStorage.getItem("access");

  const headers = {
    ...options.headers,
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  if (!(options.body instanceof FormData) && options.body) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  let response = await fetch(endpoint, {
    ...options,
    headers,
  });

  // Refresh access token if expired
  if (response.status === 401) {
    const refreshToken = sessionStorage.getItem("refresh");

    if (!refreshToken) {
      logout();
      throw new Error("Your session has expired.");
    }

    const refreshResponse = await fetch("/api/accounts/token/refresh/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh: refreshToken,
      }),
    });

    if (!refreshResponse.ok) {
      logout();
      throw new Error("Your session has expired.");
    }

    const refreshData = await refreshResponse.json();

    sessionStorage.setItem("access", refreshData.access);

    headers.Authorization = `Bearer ${refreshData.access}`;

    // Retry original request with new access token
    response = await fetch(endpoint, {
      ...options,
      headers,
    });
  }

  return response;
}

// ======================================
// Logout
// ======================================

function logout() {
  sessionStorage.removeItem("access");
  sessionStorage.removeItem("refresh");
  sessionStorage.removeItem("user_id");

  window.location.href = "/api/accounts/login/";
}
