
const form = document.getElementById("transaction-form");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");
const list = document.getElementById("transaction-list");

const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expense");
const balanceDisplay = document.getElementById("balance");

const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const message = document.getElementById("form-message");
const filter = document.getElementById("filter");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editingId = null;

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function updateSummary() {
    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpense;

    incomeDisplay.textContent = `₹${totalIncome.toFixed(2)}`;
    expenseDisplay.textContent = `₹${totalExpense.toFixed(2)}`;
    balanceDisplay.textContent = `₹${balance.toFixed(2)}`;
}

function displayTransactions() {
    list.innerHTML = "";

    const filteredTransactions = transactions.filter(item => {
        return filter.value === "all" || item.type === filter.value;
    });

    if (filteredTransactions.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found.";
        list.appendChild(empty);
        return;
    }

    filteredTransactions.forEach(item => {
        const li = document.createElement("li");

        li.className = item.type === "income"
            ? "income-item"
            : "expense-item";

        const details = document.createElement("div");
        details.textContent =
            `${item.description} | ${item.category} | ${item.date} | ₹${item.amount.toFixed(2)}`;

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.addEventListener("click", () => editTransaction(item.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteTransaction(item.id));

        li.append(details, editBtn, deleteBtn);
        list.appendChild(li);
    });
}

function addOrUpdateTransaction(event) {
    event.preventDefault();

    const descriptionValue = description.value.trim();
    const amountValue = Number(amount.value);
    const categoryValue = category.value.trim();
    const dateValue = date.value;

    if (!descriptionValue || !categoryValue || !dateValue ||
        !Number.isFinite(amountValue) || amountValue <= 0) {
        message.textContent = "Please enter valid details and a positive amount.";
        return;
    }

    const transaction = {
        id: editingId || Date.now(),
        description: descriptionValue,
        amount: amountValue,
        type: type.value,
        category: categoryValue,
        date: dateValue
    };

    if (editingId !== null) {
        transactions = transactions.map(item =>
            item.id === editingId ? transaction : item
        );
    } else {
        transactions.push(transaction);
    }

    saveTransactions();
    updateSummary();
    displayTransactions();
    resetForm();
}

function deleteTransaction(id) {
    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();
    updateSummary();
    displayTransactions();

    if (editingId === id) {
        resetForm();
    }
}

function editTransaction(id) {
    const item = transactions.find(item => item.id === id);

    if (!item) return;

    description.value = item.description;
    amount.value = item.amount;
    type.value = item.type;
    category.value = item.category;
    date.value = item.date;

    editingId = id;
    submitBtn.textContent = "Update Transaction";
    cancelBtn.hidden = false;
    message.textContent = "Editing transaction.";
}

function resetForm() {
    form.reset();
    editingId = null;
    submitBtn.textContent = "Add Transaction";
    cancelBtn.hidden = true;
    message.textContent = "";
}

form.addEventListener("submit", addOrUpdateTransaction);

cancelBtn.addEventListener("click", resetForm);

filter.addEventListener("change", displayTransactions);

updateSummary();
displayTransactions();
