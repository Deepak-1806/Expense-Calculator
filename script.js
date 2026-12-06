const expenseForm = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");
const totalAmount = document.getElementById("total-amount");
const expenseCount = document.getElementById("expense-count");
const topCategory = document.getElementById("top-category");
const expenseBadge = document.getElementById("expense-badge");
const clearAllButton = document.getElementById("clear-all");
const dateInput = document.getElementById("date");

const expensesStorageKey = "expensioExpenses";
let expenses = JSON.parse(localStorage.getItem(expensesStorageKey));

if (expenses === null) {
    expenses = JSON.parse(localStorage.getItem("pennyPilotExpenses")) || [];
    if (expenses.length > 0) {
        localStorage.setItem(expensesStorageKey, JSON.stringify(expenses));
    }
    localStorage.removeItem("pennyPilotExpenses");
}

dateInput.value = new Date().toISOString().split("T")[0];

expenseForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("expense-name").value.trim();
    const category = document.getElementById("category").value;
    const amount = Number(document.getElementById("amount").value);
    const date = dateInput.value;

    if (name === "" || category === "" || amount <= 0 || date === "") {
        return;
    }

    expenses.unshift({
        id: Date.now(),
        name: name,
        category: category,
        amount: amount,
        date: date
    });

    saveAndDisplay();
    expenseForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
});

clearAllButton.addEventListener("click", function () {
    if (expenses.length > 0 && confirm("Clear all expenses?")) {
        expenses = [];
        saveAndDisplay();
    }
});

function saveAndDisplay() {
    localStorage.setItem(expensesStorageKey, JSON.stringify(expenses));
    renderExpenses();
}

function renderExpenses() {
    expenseList.innerHTML = "";

    if (expenses.length === 0) {
        const emptyRow = document.createElement("tr");
        emptyRow.className = "empty-row";

        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 5;
        emptyCell.textContent = "No expenses yet. Add your first one!";
        emptyRow.appendChild(emptyCell);
        expenseList.appendChild(emptyRow);
    } else {
        expenses.forEach(function (expense) {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = expense.name;
            row.appendChild(nameCell);

            const categoryCell = document.createElement("td");
            const categoryTag = document.createElement("span");
            categoryTag.className = "category-tag";
            categoryTag.textContent = expense.category;
            categoryCell.appendChild(categoryTag);
            row.appendChild(categoryCell);

            const amountCell = document.createElement("td");
            amountCell.className = "amount-cell";
            amountCell.textContent = formatMoney(expense.amount);
            row.appendChild(amountCell);

            const dateCell = document.createElement("td");
            dateCell.textContent = formatDate(expense.date);
            row.appendChild(dateCell);

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-button";
            deleteButton.textContent = "×";
            deleteButton.title = "Delete expense";
            deleteButton.addEventListener("click", function () {
                expenses = expenses.filter(function (item) {
                    return item.id !== expense.id;
                });
                saveAndDisplay();
            });
            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            expenseList.appendChild(row);
        });
    }

    updateSummary();
}

function updateSummary() {
    let total = 0;
    const categoryTotals = {};

    expenses.forEach(function (expense) {
        total += expense.amount;

        if (categoryTotals[expense.category]) {
            categoryTotals[expense.category] += expense.amount;
        } else {
            categoryTotals[expense.category] = expense.amount;
        }
    });

    let biggestCategory = "—";
    let biggestAmount = 0;

    for (const category in categoryTotals) {
        if (categoryTotals[category] > biggestAmount) {
            biggestAmount = categoryTotals[category];
            biggestCategory = category;
        }
    }

    totalAmount.textContent = formatMoney(total);
    expenseCount.textContent = expenses.length;
    topCategory.textContent = biggestCategory;
    expenseBadge.textContent = expenses.length + (expenses.length === 1 ? " entry" : " entries");
}

function formatMoney(amount) {
    return "₹" + amount.toFixed(2);
}

function formatDate(dateString) {
    const date = new Date(dateString + "T00:00:00");
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

renderExpenses();