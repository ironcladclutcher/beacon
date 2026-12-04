
/* =====================================
   BEACON ADMIN PANEL
   Vanilla JavaScript
===================================== */

document.addEventListener("DOMContentLoaded", () => {

  // PAGE CONFIGURATION

  const pages = {
    overview: {
      title: "Platform Overview",
      description: "Monitor Beacon's platform-wide activity."
    },

    users: {
      title: "User Management",
      description: "Manage account metadata and account status."
    },

    tasks: {
      title: "Task Analytics",
      description: "View aggregate task completion statistics."
    },

    expenses: {
      title: "Expense Analytics",
      description: "Monitor aggregate expense patterns."
    },

    health: {
      title: "System Health",
      description: "Monitor Beacon's architecture and infrastructure."
    },

    feedback: {
      title: "Feedback",
      description: "Review user-submitted feedback."
    },

    audit: {
      title: "Audit Log",
      description: "Review administrative activity."
    },

    settings: {
      title: "Settings",
      description: "Manage administrative configuration."
    }
  };


  // SAMPLE USERS
  // These are fictional accounts.

  let users = [
    {
      name: "Aarav Kumar",
      email: "aarav.k@example.test",
      type: "Hosteller",
      joined: "Nov 18, 2026",
      status: "Active"
    },

    {
      name: "Meera S",
      email: "meera.s@example.test",
      type: "Day Scholar",
      joined: "Nov 21, 2026",
      status: "Active"
    },

    {
      name: "Dev Nair",
      email: "dev.n@example.test",
      type: "PG Resident",
      joined: "Nov 26, 2026",
      status: "Suspended"
    }
  ];


  // ELEMENT REFERENCES

  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".page");

  const title = document.getElementById("page-title");
  const description = document.getElementById("page-description");

  const sidebar = document.getElementById("sidebar");

  const userSearch = document.getElementById("user-search");
  const userStatus = document.getElementById("user-status");

  const usersTable = document.getElementById("users-table");

  const toastElement = document.getElementById("toast");


  // TOAST NOTIFICATION

  function showToast(message) {

    toastElement.textContent = message;

    toastElement.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
      toastElement.classList.remove("show");
    }, 2500);

  }


  // PAGE NAVIGATION

  function openPage(pageName) {

    if (!pages[pageName]) return;

    // Update navigation buttons

    navLinks.forEach(link => {

      link.classList.toggle(
        "active",
        link.dataset.page === pageName
      );

    });


    // Hide all sections

    sections.forEach(section => {

      section.classList.remove("active");

    });


    // Display selected section

    const selectedSection =
      document.getElementById(pageName);

    if (selectedSection) {
      selectedSection.classList.add("active");
    }


    // Update heading

    title.textContent = pages[pageName].title;

    description.textContent =
      pages[pageName].description;


    // Close mobile sidebar

    sidebar.classList.remove("open");


    if (pageName === "users") {
      renderUsers();
    }

  }


  // NAVIGATION EVENT LISTENERS

  navLinks.forEach(link => {

    link.addEventListener("click", () => {

      const page = link.dataset.page;

      openPage(page);

    });

  });


  // MOBILE SIDEBAR

  document
    .getElementById("menu-toggle")
    .addEventListener("click", () => {

      sidebar.classList.toggle("open");

    });


  // RENDER USER TABLE

  function renderUsers() {

    const searchValue =
      userSearch.value.trim().toLowerCase();

    const selectedStatus = userStatus.value;


    // Filter accounts

    const filteredUsers = users.filter(user => {

      const matchesSearch =
        user.name.toLowerCase().includes(searchValue) ||
        user.email.toLowerCase().includes(searchValue);

      const matchesStatus =
        selectedStatus === "all" ||
        user.status === selectedStatus;

      return matchesSearch && matchesStatus;

    });


    // Display accounts

    usersTable.innerHTML = filteredUsers.map(user => {

      const index = users.indexOf(user);

      const initials = user.name
        .split(" ")
        .map(word => word[0])
        .slice(0, 2)
        .join("");

      const statusClass =
        user.status === "Suspended"
          ? "suspended"
          : "";

      const action =
        user.status === "Active"
          ? "Suspend"
          : "Reactivate";

      return `

        <tr>

          <td>
            <strong>${initials} · ${user.name}</strong>
            <br>
            <small>${user.email}</small>
          </td>

          <td>${user.type}</td>

          <td>${user.joined}</td>

          <td>
            <span class="account-status ${statusClass}">
              ${user.status}
            </span>
          </td>

          <td>
            <button
              class="table-action"
              data-user-index="${index}">
              ${action}
            </button>
          </td>

        </tr>

      `;

    }).join("") ||

    `<tr>
      <td colspan="5">No matching accounts found.</td>
    </tr>`;

  }


  // USER SEARCH

  userSearch.addEventListener("input", renderUsers);


  // USER STATUS FILTER

  userStatus.addEventListener("change", renderUsers);


  // SUSPEND / REACTIVATE DEMO ACCOUNT

  usersTable.addEventListener("click", event => {

    const button =
      event.target.closest("[data-user-index]");

    if (!button) return;

    const index = Number(button.dataset.userIndex);

    const user = users[index];

    if (!user) return;


    if (user.status === "Active") {

      user.status = "Suspended";

    } else {

      user.status = "Active";

    }


    renderUsers();

    showToast(
      `${user.name} is now ${user.status}.`
    );

  });


  // GLOBAL SEARCH

  const globalSearch =
    document.getElementById("global-search");

  globalSearch.addEventListener("keydown", event => {

    if (event.key !== "Enter") return;

    const query =
      globalSearch.value.trim().toLowerCase();

    if (!query) return;


    // Search dashboard sections

    const matchingPage = Object.keys(pages).find(key => {

      return (
        key.includes(query) ||
        pages[key].title.toLowerCase().includes(query)
      );

    });


    if (matchingPage) {

      openPage(matchingPage);

    } else {

      // If no section matches, search accounts.

      openPage("users");

      userSearch.value = globalSearch.value;

      renderUsers();

    }

  });


  // DATE RANGE

  const dateRange =
    document.getElementById("date-range");

  dateRange.addEventListener("change", () => {

    const selected =
      dateRange.options[dateRange.selectedIndex].text;

    showToast(
      `Selected ${selected} sample view.`
    );

  });


  // INITIALIZE

  renderUsers();

  openPage("overview");

});
