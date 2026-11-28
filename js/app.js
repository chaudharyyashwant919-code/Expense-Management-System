// ==========================================
// EXPENSE MANAGEMENT SYSTEM
// ExpenseFlow - Mini Project
// ==========================================


// 1. SAMPLE RECEIPT DATA
const samples = [
    {
        merchant: "Amazon",
        amount: 2499,
        category: "Electronics",
        date: "2026-11-24",
        notes: "Sample receipt: keyboard"
    },
    {
        merchant: "Dominos",
        amount: 599,
        category: "Food",
        date: "2026-11-22",
        notes: "Sample receipt: team lunch"
    },
    {
        merchant: "Uber",
        amount: 420,
        category: "Travel",
        date: "2026-11-20",
        notes: "Sample receipt: cab fare"
    }
];


// 2. LOAD EXPENSE DATA
let data = JSON.parse(
    localStorage.getItem("ef-data") || "null"
) || [
    { id: 1, ...samples[0], status: "Pending" },
    { id: 2, ...samples[1], status: "Approved" },
    { id: 3, ...samples[2], status: "Rejected" }
];

const $ = id => document.getElementById(id);


// 3. FORMAT CURRENCY
function money(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 0
    });
}


// 4. PREVENT HTML INJECTION
function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// 5. SAVE DATA
function saveData() {
    localStorage.setItem("ef-data", JSON.stringify(data));
    render();
}


// 6. GENERATE EXPENSE TABLE
function createTable(expenses) {

    if (expenses.length === 0) {
        return "<p>No expenses found.</p>";
    }

    return `
        <table>
            <tr>
                <th>MERCHANT</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
            </tr>

            ${expenses.map(expense => `
                <tr>
                    <td>${escapeHTML(expense.merchant)}</td>
                    <td>${escapeHTML(expense.category)}</td>
                    <td>${escapeHTML(expense.date)}</td>
                    <td>${money(expense.amount)}</td>
                    <td>
                        <span class="badge ${expense.status}">
                            ${expense.status}
                        </span>
                    </td>
                </tr>
            `).join("")}

        </table>
    `;
}


// 7. UPDATE DASHBOARD AND ALL SECTIONS
function render() {

    const total = data.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    const pending = data.filter(
        expense => expense.status === "Pending"
    );

    const approved = data.filter(
        expense => expense.status === "Approved"
    );

    const rejected = data.filter(
        expense => expense.status === "Rejected"
    );

    const approvedAmount = approved.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );


    // Dashboard statistics
    $("total").textContent = money(total);
    $("pending").textContent = pending.length;
    $("approved").textContent = money(approvedAmount);
    $("rejected").textContent = rejected.length;


    // Recent expenses
    $("recent").innerHTML = createTable(
        [...data].reverse().slice(0, 5)
    );


    // All expenses with search
    const search = $("search").value.toLowerCase();

    const filtered = data.filter(expense =>
        expense.merchant.toLowerCase().includes(search)
    );

    $("all").innerHTML = createTable(filtered);


    // Approval workflow
    renderApprovalList("Pending", pending);
    renderApprovalList("Approved", approved);
    renderApprovalList("Rejected", rejected);


    // Reports
    $("reportSummary").textContent =
        `${data.length} claims recorded | Total ${money(total)} | Approved ${approved.length} claims`;


    // Category summary
    const categories = {};

    data.forEach(expense => {
        categories[expense.category] =
            (categories[expense.category] || 0) +
            Number(expense.amount);
    });

    $("categories").innerHTML =
        Object.entries(categories).map(([name, amount]) => `
            <p>
                ${escapeHTML(name)}:
                <b>${money(amount)}</b>
            </p>
        `).join("");
}


// 8. APPROVAL WORKFLOW
function renderApprovalList(status, expenses) {

    const container = $(status.toLowerCase() + "List");

    container.innerHTML = expenses.map(expense => `

        <div class="claim">

            <b>${escapeHTML(expense.merchant)}</b>

            <p>${escapeHTML(expense.date)}</p>

            <strong>${money(expense.amount)}</strong>

            ${status === "Pending" ? `

                <br><br>

                <button onclick="updateExpenseStatus(
                    ${expense.id}, 'Approved'
                )">
                    Approve
                </button>

                <button onclick="updateExpenseStatus(
                    ${expense.id}, 'Rejected'
                )">
                    Reject
                </button>

            ` : ""}

        </div>

    `).join("") || "<p>No expenses available.</p>";
}


// 9. APPROVE OR REJECT EXPENSE
window.updateExpenseStatus = function(id, newStatus) {

    const expense = data.find(item => item.id === id);

    if (!expense) {
        return;
    }

    expense.status = newStatus;

    saveData();

};


// 10. OPEN EXPENSE FORM
function openForm() {

    $("modal").classList.remove("hidden");

    $("date").value = new Date()
        .toISOString()
        .slice(0, 10);

}


// 11. CLOSE EXPENSE FORM
function closeForm() {

    $("modal").classList.add("hidden");

    $("merchant").value = "";
    $("amount").value = "";
    $("notes").value = "";
    $("sample").value = "";

}


// 12. SIMULATE RECEIPT EXTRACTION
$("sample").innerHTML += samples.map((sample, index) => `
    <option value="${index}">
        ${sample.merchant} Sample
    </option>
`).join("");


window.simulate = function() {

    if ($("sample").value === "") {
        alert("Please select a sample receipt.");
        return;
    }

    const receipt = samples[Number($("sample").value)];

    $("merchant").value = receipt.merchant;
    $("amount").value = receipt.amount;
    $("category").value = receipt.category;
    $("date").value = receipt.date;
    $("notes").value = receipt.notes;

    alert(
        "Sample receipt data extracted successfully!"
    );

};


// 13. ADD NEW EXPENSE
window.addExpense = function(event) {

    event.preventDefault();

    const newExpense = {

        id: Date.now(),

        merchant: $("merchant").value.trim(),

        amount: Number($("amount").value),

        category: $("category").value,

        date: $("date").value,

        notes: $("notes").value,

        status: "Pending"

    };

    data.push(newExpense);

    saveData();

    closeForm();

    navigate("expenses");

};


// 14. DELETE EXPENSE
window.deleteExpense = function(id) {

    if (!confirm("Are you sure you want to delete this expense?")) {
        return;
    }

    data = data.filter(expense => expense.id !== id);

    saveData();

};


// 15. NAVIGATION BETWEEN PAGES
function navigate(page) {

    document.querySelectorAll(".page").forEach(section => {

        section.classList.toggle(
            "hidden",
            section.id !== page
        );

    });

    $("heading").textContent =
        page.charAt(0).toUpperCase() + page.slice(1);

}


// Navigation buttons
document.querySelectorAll("[data-page]").forEach(button => {

    button.addEventListener("click", () => {

        navigate(button.dataset.page);

    });

});


// 16. SEARCH EXPENSES
$("search").addEventListener("input", render);


// 17. EXPORT EXPENSE REPORT AS CSV
window.exportCsv = function() {

    const headings = [
        "Merchant",
        "Date",
        "Category",
        "Amount",
        "Status"
    ];

    const rows = data.map(expense => [
        expense.merchant,
        expense.date,
        expense.category,
        expense.amount,
        expense.status
    ]);

    const csv = [headings, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\n");

    const blob = new Blob(
        [csv],
        { type: "text/csv" }
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "expense-report.csv";

    link.click();

    URL.revokeObjectURL(link.href);

};


// 18. INITIALIZE APPLICATION
render();