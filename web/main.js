window.currentUser = null

function initApp() {
    const dashboard = document.getElementById("dashboard");
    if (dashboard) dashboard.style.display = "flex";

    const identifier = sessionStorage.getItem("currentUserIdentifier");

    eel.fetch_user_data(identifier)(function(user) {
        if (user) {
            window.currentUser = {
                username: user.username,
                email: user.email,
                isEmailVerified: !!user.isEmailVerified,
                isMfaOn: !!user.isMfaOn
            };

            // alert(
            //     "User loaded:\n" +
            //     "Username: " + window.currentUser.username + "\n" +
            //     "Email: " + window.currentUser.email + "\n" +
            //     "Email Verified: " + window.currentUser.isEmailVerified + "\n" +
            //     "MFA Enabled: " + window.currentUser.isMfaOn
            // );

            const emailContainer = document.getElementById("verifyEmail");
            if (emailContainer) {
                if (!window.currentUser.isEmailVerified) {
                    emailContainer.style.display = "flex";
                }
            }

            const mfa = document.getElementById("mfaToggle");
            if (mfa) mfa.checked = window.currentUser.isMfaOn;

            const masterUser = document.getElementById("masterUser");
            if (masterUser) masterUser.textContent = window.currentUser.username;

            const masterEmail = document.getElementById("masterEmail");
            if (masterEmail) masterEmail.textContent = window.currentUser.email;

            renderCategoriesDashboard();
            renderCategoriesSearch();
            populateCategoryDropdown();
        }
    });
}

function togglePassword(imgElement) {
    const input = imgElement.previousElementSibling;

    if (!input) return;

    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';

    imgElement.src = isHidden
        ? 'https://img.icons8.com/material-rounded/50/visible.png'
        : 'https://img.icons8.com/material-rounded/50/hide.png';
}

function isAccountNameValid(name) {
    if (!name) {
        alert("Please enter account name.");
        return false;
    }
    return true;
}

function isUsernameValid(username) {
    if (username.length < 5) {
        alert("Username must be at least 5 characters long.", "Invalid Username");
        return false;
    }

    if (!/\d/.test(username)) {
        alert("Username must contain at least 1 number.", "Invalid Username");
        return false;
    }

    if (/\s/.test(username)) {
        alert("Username must not contain spaces.", "Invalid Username");
        return false;
    }

    return true;
}

function isEmailValid(email) {
    const pattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

    if (!pattern.test(email)) {
        alert("Please enter a valid email address.", "Invalid Email");
        return false;
    }

    return true;
}

function isPasswordValid(password) {
    if (password.length < 6) {
        alert("Password must be at least 6 characters long.", "Invalid Password");
        return false;
    }

    if (!/[A-Z]/.test(password)) {
        alert("Password must contain at least 1 uppercase letter.", "Invalid Password");
        return false;
    }

    if (!/\d/.test(password)) {
        alert("Password must contain at least 1 number.", "Invalid Password");
        return false;
    }

    return true;
}

function isPasswordMatch(password, confirmPassword) {
    if (password !== confirmPassword) {
        alert("Passwords do not match.", "Password Error");
        return false;
    }

    return true;
}

function signup() {
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmpassword = document.getElementById("confirmPassword").value;

    attemptSignup(username, email, password, confirmpassword);
}

async function attemptSignup(username, email, password, confirmpassword) {
    if (!username || !email || !password || !confirmpassword) {
        alert("Please enter username, email, and password.");
        return;
    }

    if (
        !isUsernameValid(username) ||
        !isEmailValid(email) ||
        !isPasswordValid(password) ||
        !isPasswordMatch(password, confirmpassword)
    ) {
        return;
    }

    const result = await eel.create_account_exposed(username, email, password)();

    if (result.success) {
        alert("Account created successfully! You can verify your email now or later.");
        window.location.href = "email_verification.html";
    } else {
        alert("Signup failed: " + result.message);
    }
}

function login() {
    const identifier = document.getElementById("identifier").value;
    const password = document.getElementById("password").value;

    attemptLogin(identifier, password);
}

async function attemptLogin(identifier, password) {
    if (!identifier || !password) {
        alert("Please enter both your username/email and password.");
        return;
    }

    const result = await eel.login_account_exposed(identifier, password)();

    if (result.success) {
        sessionStorage.setItem("currentUserIdentifier", identifier);
        initApp()
        alert(`Login successful. Welcome ${identifier}!`);
        window.location.href = "main.html";
    } else if (result.mfa_required) {
        sessionStorage.setItem("currentUserIdentifier", identifier);
        initApp()
        alert(result.message);
        sendCode();
    } else {
        alert("Login failed: " + result.message);
    }
}

function verify() {
    const email = document.getElementById("email").value;

    attemptVerify(email);
}

async function attemptVerify(email) {
    if (!email) {
        alert("Please enter your email.");
        return;
    }

    const result = await eel.verify_mail_exposed(email)();

    if (result.success) {
        alert("Email recognized. Sending OTP...");
        sendCode();
    } else {
        alert("Error: " + result.message);
    }
}

function forgot() {
    const email = document.getElementById("email").value;

    attemptForgot(email);
}

async function attemptForgot(email) {
    if (!email) {
        alert("Please enter your email.");
        return;
    }

    const result = await eel.reset_mail_exposed(email)();

    if (result.success) {
        alert("Email recognized. Sending OTP...");
        sendCode();
    } else {
        if (result.message === "Email is not yet verified.") {
            alert("Please verify your email first.");
            window.location.href = "email_verification.html";
        } else {
            alert("Error: " + result.message);
        }
    }
}

function sendCode() {
    alert("OTP sent to your email.");
    const identifierField = document.getElementById("identifierField");
    if (identifierField) identifierField.style.display = "none";

    const passwordField = document.getElementById("passwordField");
    if (passwordField) passwordField.style.display = "none";

    const linkLabel = document.getElementById("linkLabel");
    if (linkLabel) linkLabel.style.display = "none";

    const loginBtn = document.getElementById("loginBtn");
    if (loginBtn) loginBtn.style.display = "none";

    const signupLabel = document.getElementById("signupLabel");
    if (signupLabel) signupLabel.style.display = "none";

    const emailField = document.getElementById("emailField");
    if (emailField) emailField.style.display = "none";

    const sendCodeBtn = document.getElementById("sendCodeBtn");
    if (sendCodeBtn) sendCodeBtn.style.display = "none";

    const codeField = document.getElementById("codeField");
    if (codeField) codeField.style.display = "block";

    const resendCode = document.getElementById("resendCode");
    if (resendCode) resendCode.style.display = "block";

    const verifyCodeBtn = document.getElementById("verifyCodeBtn");
    if (verifyCodeBtn) verifyCodeBtn.style.display = "block";
}

function verifyLoginCode() {
    const email = window.currentUser.email;
    const code = document.getElementById("code").value;

    if (!code) {
        alert("Please enter the OTP.");
        return;
    }

    const result = eel.verify_code_exposed(email, code)(function(result) {
        if (result.success) {
            const identifier = sessionStorage.getItem("currentUserIdentifier");

            alert(`OTP verified. Login succesful. Welcome ${identifier}!`);
            window.location.href = "main.html";
        } else {
            alert("Error: " + result.message);
        }
    });
}

async function verifyCode() {
    const email = document.getElementById("email").value;
    const code = document.getElementById("code").value;

    if (!code) {
        alert("Please enter the OTP.");
        return;
    }

    const result = await eel.verify_code_exposed(email, code)();

    if (result.success) {
        const purpose = document.getElementById("verifyCodeBtn").dataset.purpose;
        if (purpose === "verify") {
            const result = await eel.update_verification_exposed(email)();

            if (result.success) {
                alert("Email verified successfully!");
                window.location.href = "log_in.html";
            } else {
                alert("Failed to verify email: " + result.message)
            }
        } else if (purpose === "reset") {
            alert("OTP verified. You may now reset your password.");

            document.getElementById("codeField").style.display = "none";
            document.getElementById("verifyCodeBtn").style.display = "none";
            document.getElementById("resendCode").style.display = "none";

            document.getElementById("newPassword").parentElement.style.display = "block";
            document.getElementById("confirmPassword").parentElement.style.display = "block";
            document.getElementById("resetPassBtn").style.display = "block";
        }
    } else {
        alert("OTP verification failed: " + result.message);
    }
}

async function resetPassword() {
    const email = document.getElementById("email").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!newPassword || !confirmPassword) {
        alert("Please enter both password fields.");
        return;
    }

    if (!isPasswordValid(newPassword)) {
        return;
    }

    if (!isPasswordMatch(newPassword, confirmPassword)) {
        return;
    }

    const result = await eel.update_password_exposed(email, newPassword)();

    if (result.success) {
        alert("Password reset successful! You may now log in.");
        window.location.href = "log_in.html";
    } else {
        alert("Failed to reset password: " + result.message);
    }
}

function navigate(section) {
    const sections = [
        'dashboard',
        'search',
        'account',
        'settings'
    ];

    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.style.display = 'none';
            el.style.height = '100vh';
            el.style.paddingBottom = "60px"
        }
    });

    const target = document.getElementById(section);
    if (target) {
        target.style.display = 'flex';
        if (section === 'settings') {
            target.style.height = 'max-content';
            target.style.paddingBottom = "70px";
        }
    }

    document.querySelectorAll('.nav-icon').forEach(el => el.classList.remove('active'));
    const activeIcon = document.getElementById(`nav-${section}`);
    if (activeIcon) activeIcon.classList.add('active');

    const titles = {
        dashboard: "SecureSync - Dashboard",
        search: "SecureSync - Search Accounts",
        account: "SecureSync - Account Information",
        settings: "SecureSync - Settings"
    };
    document.title = titles[section] || "SecureSync";
}

function openModal() {
    document.getElementById("addCategoryModal").style.display = "block";
}

function closeModal() {
    document.getElementById("addCategoryModal").style.display = "none";
}

function renderCategoriesDashboard() {
    const currentUsername = window.currentUser?.username;
    if (!currentUsername) return;

    eel.get_categories_exposed(currentUsername)(function (categories) {
        const container = document.querySelector(".category-grid");
        const addAccountBtn = document.querySelector(".btn");

        if (!container || !addAccountBtn) return;

        container.innerHTML = "";

        categories.forEach(category => {
            const div = document.createElement("div");
            div.className = "category-item";

            const img = document.createElement("img");
            img.src = category.icon !== "N/A"
                ? category.icon
                : "https://img.icons8.com/fluency/48/question-mark--v1.png";
            img.alt = category.name;

            const span = document.createElement("span");
            span.textContent = category.name;

            div.onclick = function () {
                eel.get_accounts_by_category_exposed(currentUsername, category.name)(function (accounts) {
                    showAccountsModal(category.name, accounts);
                });
            };

            div.appendChild(img);
            div.appendChild(span);
            container.appendChild(div);
        });

        const addDiv = document.createElement("div");
        addDiv.className = "category-item";
        addDiv.onclick = openModal;

        const addImg = document.createElement("img");
        addImg.src = "https://img.icons8.com/fluency/48/add--v1.png";
        addImg.alt = "Add Category";

        const addSpan = document.createElement("span");
        addSpan.textContent = "Add Category";

        addDiv.appendChild(addImg);
        addDiv.appendChild(addSpan);
        container.appendChild(addDiv);

        addAccountBtn.style.display = categories.length > 0 ? "block" : "none";
    });
}

function renderCategoriesSearch() {
    const currentUsername = window.currentUser?.username;
    if (!currentUsername) return;

    eel.get_categories_exposed(currentUsername)(function (categories) {
        const container = document.querySelector(".search-content");
        if (!container) return;

        const searchBarWrapper = container.querySelector(".search-bar-wrapper");
        container.innerHTML = "";
        if (searchBarWrapper) container.appendChild(searchBarWrapper);

        categories.forEach(category => {
            const contentItem = document.createElement("div");
            contentItem.className = "content-item";

            const img = document.createElement("img");
            img.src = category.icon !== "N/A"
                ? category.icon
                : "https://img.icons8.com/fluency/48/question-mark--v1.png";
            img.alt = category.name;

            const title = document.createElement("h3");
            title.textContent = category.name;

            contentItem.appendChild(img);
            contentItem.appendChild(title);

            contentItem.onclick = function () {
                eel.get_accounts_by_category_exposed(currentUsername, category.name)(function (accounts) {
                    showAccountsModal(category.name, accounts);
                });
            };

            container.appendChild(contentItem);
        });
    });
}

document.querySelector(".search-btn").addEventListener("click", handleSearch);
document.querySelector(".search-bar").addEventListener("keypress", function (e) {
    if (e.key === "Enter") handleSearch();
});

function handleSearch() {
    const query = document.querySelector(".search-bar").value.trim().toLowerCase();
    const currentUsername = window.currentUser?.username;
    if (!query || !currentUsername) return;

    eel.search_accounts_trie_exposed(currentUsername, query)(function (matchedAccounts) {
        if (matchedAccounts.length > 0) {
            showAccountsModal("Search Results", matchedAccounts);
        } else {
            alert("No matching accounts found.");
        }
    });
}

function showAccountsModal(categoryName, accounts) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";

    const modalContent = document.createElement("div");
    modalContent.className = "modal-content";

    const title = document.createElement("h2");
    title.textContent = `Accounts in '${categoryName}'`;
    modalContent.appendChild(title);

    if (accounts.length === 0) {
        const noAccounts = document.createElement("p");
        noAccounts.textContent = "No accounts found in this category.";
        modalContent.appendChild(noAccounts);
    } else {
        accounts.forEach(account => {
            const box = document.createElement("div");
            box.className = "account-box";

            const name = document.createElement("h3");
            name.textContent = account.account_name;

            const infoGrid = document.createElement("div");
            infoGrid.className = "account-table";

            const usernameLabel = document.createElement("label");
            usernameLabel.textContent = "Username";

            const usernameValue = document.createElement("span");
            usernameValue.textContent = account.account_username;

            const passwordLabel = document.createElement("label");
            passwordLabel.textContent = "Password";

            const passwordCell = document.createElement("div");
            passwordCell.className = "password-cell";

            const encrypted = document.createElement("span");
            encrypted.textContent = "********";
            encrypted.dataset.encrypted = account.account_password;

            const toggleImg = document.createElement("img");
            toggleImg.src = "https://img.icons8.com/material-rounded/50/hide.png";
            toggleImg.alt = "Toggle";
            toggleImg.className = "toggle-password";
            toggleImg.onclick = function () {
                toggleAccountPassword(toggleImg, encrypted);
            };

            passwordCell.appendChild(encrypted);
            passwordCell.appendChild(toggleImg);

            infoGrid.appendChild(usernameLabel);
            infoGrid.appendChild(usernameValue);

            infoGrid.appendChild(passwordLabel);
            infoGrid.appendChild(passwordCell);

            box.appendChild(name);
            box.appendChild(infoGrid);
            modalContent.appendChild(box);
        });
    }

    const close = document.createElement("button");
    close.className = "close-modal";
    close.textContent = "Close";
    close.onclick = () => document.body.removeChild(modal);

    modalContent.appendChild(close);
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
}

function toggleAccountPassword(img, passwordSpan) {
    if (passwordSpan.textContent === "********") {
        eel.decrypt_password_exposed(passwordSpan.dataset.encrypted)(decrypted => {
            passwordSpan.textContent = decrypted;
            img.src = "https://img.icons8.com/material-rounded/50/visible.png";
        });
    } else {
        passwordSpan.textContent = "********";
        img.src = "https://img.icons8.com/material-rounded/50/hide.png";
    }
}

function addNewCategory() {
    const nameInput = document.getElementById("newCategoryName").value;
    let icon = document.getElementById("newCategoryIcon").value;

    if (!nameInput) {
        alert("Category name is required.");
        return;
    }

    if (!icon) {
        icon = "N/A";
    }

    const currentUsername = window.currentUser?.username;

    if (!currentUsername) {
        alert("User not logged in.");
        return;
    }

    eel.add_category_exposed(currentUsername, nameInput, icon)(function(result) {
        if (result.success) {
            alert(result.message);
            closeModal();
            location.reload();
        } else {
            alert("Error: " + result.message);
        }
    });
}

function populateCategoryDropdown() {
    const currentUsername = window.currentUser?.username;
    if (!currentUsername) return;

    eel.get_categories_exposed(currentUsername)(function (categories) {
        const dropdown = document.getElementById("categoryDropdown");
        if (!dropdown) return;

        dropdown.innerHTML = `<option value="Default">Select account category</option>`;

        categories.forEach(category => {
            const option = document.createElement("option");
            option.value = category.name;
            option.textContent = category.name;
            dropdown.appendChild(option);
        });
    });
}

function addAccount() {
    const accountName = document.getElementById("accountName").value;
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const category = document.getElementById("categoryDropdown").value;

    attemptAddAccount(accountName, username, password, confirmPassword, category);
}

async function attemptAddAccount(accountName, username, password, confirmPassword, category) {
    if (!accountName || !username || !password || !confirmPassword) {
        alert("Please fill out all fields.");
        return;
    }

    if (
        !isAccountNameValid(accountName) ||
        !isUsernameValid(username) ||
        !isPasswordValid(password) ||
        !isPasswordMatch(password, confirmPassword)
    ) {
        return;
    }

    if (category === "Default") {
        alert("Please select a category.");
        return;
    }

    const currentUsername = window.currentUser.username;

    if (!currentUsername) {
        alert("User not logged in.");
        return;
    }

    const result = await eel.add_account_exposed(currentUsername, accountName, username, password, category)();
    console.log("Result from backend:", result);

    if (result.success) {
        alert(result.message);
        window.location.href = "main.html";
    } else {
        alert("Error: " + result.message);
    }
}

function changeEmail() {
    const newEmail = document.getElementById("newEmail").value;

    if (!newEmail) {
        alert("Please enter new email.");
        return;
    }

    if (!isEmailValid(newEmail)) {
        return;
    }

    const confirmChange = confirm("Do you want to change your email?");
    if (confirmChange) {
        const currentEmail = window.currentUser.email

        eel.update_email_exposed(currentEmail, newEmail)(function(result) {
            if (result.success) {
                alert(result.message);
                window.location.href = "email_verification.html";
            } else {
                alert("Error: " + result.message);
            }
        });
    }
}

function changePassword() {
    const confirmChange = confirm("Do you want to change your password?");
    if (confirmChange) {
        window.location.href = "forgot_password.html";
    }
}

function toggleMFA() {
    const currentEmail = window.currentUser.email

    eel.toggle_mfa_exposed(currentEmail)(function(result) {
        if (result.success) {
            const statusText = result.newStatus ? "enabled" : "disabled";
            alert("MFA has been " + statusText + ".");
        } else {
            alert("Error: " + result.message);
        }
    });
}

function logout() {
    const confirmLogout = confirm("Are you sure you want to log out?");
    if (confirmLogout) {
        sessionStorage.clear();
        window.currentUser = null;
        window.location.href = "log_in.html";
    }
}

function deleteAccount() {
    const confirmDelete = confirm("Are you sure you want to delete your account? This action cannot be undone.");
    if (confirmDelete) {
        eel.delete_account_exposed(window.currentUser.username)(function(result) {
            if (result.success) {
                alert("Your account has been deleted.");
                sessionStorage.clear();
                window.currentUser = null;
                window.location.href = "log_in.html";
            } else {
                alert("Failed to delete account: " + result.message);
            }
        });
    }
}