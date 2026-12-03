
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();

app.use(cors());
app.use(express.json());

let pin = "1234";
let balance = 10000;
let history = [];
let activeToken = null;

function authenticate(req, res, next) {
    const auth = req.headers.authorization;
    if (!activeToken || auth !== `Bearer ${activeToken}`) {
        return res.status(401).json({ message: "Please login again!" });
    }
    next();
}

// Login
app.post("/api/login", (req, res) => {
    const { pin: enteredPin } = req.body;

    if (enteredPin !== pin) {
        return res.status(401).json({ message: "Incorrect PIN!" });
    }

    activeToken = crypto.randomBytes(24).toString("hex");

    res.json({
        message: "Login successful!",
        token: activeToken
    });
});

// Check Balance
app.get("/api/balance", authenticate, (req, res) => {
    res.json({ balance });
});

// Deposit
app.post("/api/deposit", authenticate, (req, res) => {
    const amount = Number(req.body.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({ message: "Invalid amount!" });
    }

    balance += amount;

    history.unshift({
        type: "Deposit",
        amount,
        date: new Date().toLocaleString()
    });

    res.json({ message: `₹${amount} deposited successfully!` });
});

// Withdraw
app.post("/api/withdraw", authenticate, (req, res) => {
    const amount = Number(req.body.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({ message: "Invalid amount!" });
    }

    if (amount > balance) {
        return res.status(400).json({ message: "Insufficient balance!" });
    }

    balance -= amount;

    history.unshift({
        type: "Withdrawal",
        amount,
        date: new Date().toLocaleString()
    });

    res.json({ message: `₹${amount} withdrawn successfully!` });
});

// Mini Statement
app.get("/api/history", authenticate, (req, res) => {
    res.json({ history: history.slice(0, 10) });
});

// Change PIN
app.post("/api/change-pin", authenticate, (req, res) => {
    const { oldPin, newPin } = req.body;

    if (oldPin !== pin) {
        return res.status(400).json({ message: "Incorrect current PIN!" });
    }

    if (!/^\d{4}$/.test(newPin)) {
        return res.status(400).json({ message: "PIN must be 4 digits!" });
    }

    pin = newPin;

    res.json({ message: "PIN changed successfully!" });
});

app.listen(5000, () => {
    console.log("ATM Backend running at http://localhost:5000");
    console.log("Demo PIN: 1234");
});
