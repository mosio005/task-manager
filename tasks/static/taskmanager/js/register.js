const registerForm = document.getElementById("register-form");
const registerButton = document.getElementById("register-button");
const registerMessage = document.getElementById("register-message");

registerForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  // Get form values
  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const password2 = document.getElementById("password_2").value;

  // Clear previous messages
  registerMessage.textContent = "";
  registerMessage.className = "message";

  // Check password confirmation
  if (password !== password2) {
    showMessage("Passwords do not match.", "error");
    return;
  }

  // Disable button while submitting
  registerButton.disabled = true;
  registerButton.textContent = "Creating Account...";

  try {
    const response = await fetch("/api/accounts/register/", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        username: username,
        email: email,
        password: password,
        password_2: password2,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage(formatErrors(data), "error");
      return;
    }

    showMessage(
      data.message || "Your account has been created successfully.",
      "success",
    );

    registerForm.reset();

    // Redirect to login page
    setTimeout(() => {
      window.location.href = "/api/accounts/login/";
    }, 1500);
  } catch (error) {
    showMessage("Unable to connect to the server. Please try again.", "error");
  } finally {
    registerButton.disabled = false;
    registerButton.textContent = "Create Account";
  }
});

// Display messages
function showMessage(message, type) {
  registerMessage.textContent = message;
  registerMessage.className = `message ${type}`;
}

// Format DRF validation errors
function formatErrors(errors) {
  if (typeof errors === "string") {
    return errors;
  }

  if (Array.isArray(errors)) {
    return errors.join(" ");
  }

  return Object.entries(errors)
    .map(([field, messages]) => {
      const errorText = Array.isArray(messages)
        ? messages.join(" ")
        : String(messages);

      return `${field}: ${errorText}`;
    })
    .join("\n");
}
