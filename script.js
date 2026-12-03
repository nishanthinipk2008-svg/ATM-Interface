
const API = "http://localhost:5000/api";

let token = "";

async function request(endpoint, method = "GET", data = {}) {
    try {
        const response = await fetch(`${API}${endpoint}`, {
            method,
            headers: {
                "Content-Type": "application/json",
                ...(token ? { "Authorization": `Bearer ${token}` } : {})
            },
            ...(method !== "GET" ? {
                body: JSON.stringify(data)
            } : {})
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        return result;

    } catch (error) {
        document.getElementById("message").textContent =
            error.message || "Server connection failed!";
        return null;
    }
}

// LOGIN
async function login() {
    const pin = document.getElementById("pin").value;

    if (!/^\d{4}$/.test(pin)) {
        document.getElementById("login-message").textContent =
            "Enter a valid 4-digit PIN!";
        return;
    }

    const result = await request("/login", "POST", { pin });

    if (result) {
        token = result.token;

        document.getElementById("login-section").classList.add("hidden");
        document.getElementById("dashboard").classList.remove("hidden");
        document.getElementById("pin").value = "";

        document.getElementById("message").textContent =
            "Login Successful!";
    }
}

// CHECK BALANCE
async function checkBalance() {
    const result = await request("/balance");

    if (result) {
        document.getElementById("message").textContent =
            `Available Balance: ₹${result.balance}`;

        document.getElementById("transaction-area").innerHTML = "";
    }
}

// SHOW TRANSACTION
function showTransaction(type) {
    const area = document.getElementById("transaction-area");

    document.getElementById("message").textContent = "";

    if (type === "pin") {
        area.innerHTML = `
            <h3>Change PIN</h3>
            <input type="password" id="oldPin"
            placeholder="Current PIN" maxlength="4">

            <input type="password" id="newPin"
            placeholder="New 4-digit PIN" maxlength="4">

            <button onclick="changePin()">Update PIN</button>
        `;
        return;
    }

    const label = type === "deposit"
        ? "Deposit Amount"
        : "Withdraw Amount";

    area.innerHTML = `
        <h3>${label}</h3>

        <input type="number" id="amount"
        placeholder="Enter Amount" min="1">

        <button onclick="makeTransaction('${type}')">
        Confirm
        </button>
    `;
}

// DEPOSIT AND WITHDRAW
async function makeTransaction(type) {
    const amount = Number(document.getElementById("amount").value);

    if (!Number.isFinite(amount) || amount <= 0) {
        document.getElementById("message").textContent =
            "Enter a valid amount!";
        return;
    }

    const result = await request(`/${type}`, "POST", { amount });

    if (result) {
        document.getElementById("message").textContent =
            result.message;

        document.getElementById("transaction-area").innerHTML = "";
    }
}

// MINI STATEMENT
async function getHistory() {
    const result = await request("/history");

    if (result) {
        const area = document.getElementById("transaction-area");

        area.innerHTML = "<h3>Mini Statement</h3>";

        if (result.history.length === 0) {
            area.innerHTML += "<p>No transactions yet.</p>";
        } else {
            result.history.forEach(item => {
                const p = document.createElement("p");

                p.textContent =
                    `${item.type} - ₹${item.amount} (${item.date})`;

                area.appendChild(p);
            });
        }
    }
}

// CHANGE PIN
async function changePin() {
    const oldPin = document.getElementById("oldPin").value;
    const newPin = document.getElementById("newPin").value;

    if (!/^\d{4}$/.test(newPin)) {
        document.getElementById("message").textContent =
            "New PIN must contain 4 digits!";
        return;
    }

    const result = await request("/change-pin", "POST", {
        oldPin,
        newPin
    });

    if (result) {
        document.getElementById("message").textContent =
            result.message;

        document.getElementById("transaction-area").innerHTML = "";
    }
}

// LOGOUT
function logout() {
    token = "";

    document.getElementById("dashboard").classList.add("hidden");

    document.getElementById("login-section").classList.remove("hidden");

    document.getElementById("transaction-area").innerHTML = "";

    document.getElementById("message").textContent = "";

    document.getElementById("login-message").textContent = "";
}
