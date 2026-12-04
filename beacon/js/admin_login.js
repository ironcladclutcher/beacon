
const loginForm = document.getElementById("admin-login-form");
const usernameInput = document.getElementById("admin-id");
const passwordInput = document.getElementById("admin-password");
const errorMessage = document.getElementById("error-message");
const loginButton = document.getElementById("login-button");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (username === "admin" && password === "tssk4521") {
        errorMessage.textContent = "";
        loginButton.textContent = "Login successful...";

        window.location.href = "admin.html";
    } else {
        errorMessage.textContent = "Invalid admin username or password.";
        passwordInput.value = "";
    }
});

// Show/hide password
const togglePassword = document.getElementById("toggle-password");

togglePassword.addEventListener("click", function () {
    passwordInput.type =
        passwordInput.type === "password" ? "text" : "password";
});

      
