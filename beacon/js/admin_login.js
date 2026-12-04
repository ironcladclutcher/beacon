
const loginForm = document.getElementById("admin-login-form");
const adminIdInput = document.getElementById("admin-id");
const passwordInput = document.getElementById("admin-password");

const errorMessage = document.getElementById("error-message");
const loginButton = document.getElementById("login-button");
const togglePassword = document.getElementById("toggle-password");

// Show / hide password
togglePassword.addEventListener("click", function () {

    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.textContent = isPassword ? "Hide" : "Show";

    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );

});

// Admin login
loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const adminId = adminIdInput.value.trim();
    const password = passwordInput.value;

    errorMessage.textContent = "";

    if (!adminId || !password) {
        errorMessage.textContent = "Please enter both fields.";
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Verifying...";

    try {

        // TODO: Connect this to backend authentication.
        // Never verify real admin credentials using
        // hardcoded frontend JavaScript.

        throw new Error("Authentication not configured.");

    } catch (error) {

        errorMessage.textContent =
            "Admin authentication is not configured yet.";

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Sign In";

    }

});
