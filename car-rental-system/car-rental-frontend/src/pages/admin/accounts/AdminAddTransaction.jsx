
import { useState } from "react";
import accountService from "../../../services/AccountService";
import "./AdminAddTransaction.css";

function AdminAddTransaction() {
    const [transactionType, setTransactionType] = useState("INCOME");

    const [incomeData, setIncomeData] = useState({
        amount: "",
        description: "",
        transactionDate: new Date().toISOString().split("T")[0]
    });

    const [expenseData, setExpenseData] = useState({
        driverName: "",
        driverAmount: "0",
        fuelAmount: "0",
        otherAmount: "0",
        description: "",
        transactionDate: new Date().toISOString().split("T")[0]
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const totalExpense =
        Number(expenseData.driverAmount || 0) +
        Number(expenseData.fuelAmount || 0) +
        Number(expenseData.otherAmount || 0);

    const handleIncomeChange = (event) => {
        const { name, value } = event.target;

        setIncomeData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleExpenseChange = (event) => {
        const { name, value } = event.target;

        setExpenseData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setError("");

        if (transactionType === "INCOME" && Number(incomeData.amount) <= 0) {
            setError("Income amount must be greater than zero.");
            return;
        }

        if (transactionType === "EXPENSE" && totalExpense <= 0) {
            setError("Total expense must be greater than zero.");
            return;
        }

        if (
            transactionType === "EXPENSE" &&
            Number(expenseData.driverAmount) > 0 &&
            !expenseData.driverName.trim()
        ) {
            setError("Driver name is required when driver amount is entered.");
            return;
        }

        try {
            setLoading(true);

            if (transactionType === "INCOME") {
                await accountService.addIncome({
                    amount: Number(incomeData.amount),
                    description: incomeData.description.trim(),
                    transactionDate: incomeData.transactionDate
                });

                setIncomeData(prev => ({
                    ...prev,
                    amount: "",
                    description: ""
                }));
            } else {
                await accountService.addExpense({
                    driverName: expenseData.driverName.trim() || null,
                    driverAmount: Number(expenseData.driverAmount || 0),
                    fuelAmount: Number(expenseData.fuelAmount || 0),
                    otherAmount: Number(expenseData.otherAmount || 0),
                    description: expenseData.description.trim(),
                    transactionDate: expenseData.transactionDate
                });

                setExpenseData(prev => ({
                    ...prev,
                    driverName: "",
                    driverAmount: "0",
                    fuelAmount: "0",
                    otherAmount: "0",
                    description: ""
                }));
            }

            setMessage(
                `${transactionType === "INCOME" ? "Income" : "Expense"} transaction added successfully.`
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add transaction. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="account-page">
            <div className="account-page-header">
                <h1>Add Transaction</h1>
                <p>Record income and expenses for your business.</p>
            </div>

            <div className="account-transaction-card">
                <div className="account-type-tabs">
                    <button
                        type="button"
                        className={transactionType === "INCOME" ? "active income-tab" : ""}
                        onClick={() => {
                            setTransactionType("INCOME");
                            setMessage("");
                            setError("");
                        }}
                    >
                        Income
                    </button>

                    <button
                        type="button"
                        className={transactionType === "EXPENSE" ? "active expense-tab" : ""}
                        onClick={() => {
                            setTransactionType("EXPENSE");
                            setMessage("");
                            setError("");
                        }}
                    >
                        Expense
                    </button>
                </div>

                {message && (
                    <div className="account-alert success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="account-alert error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {transactionType === "INCOME" ? (
                        <>
                            <div className="account-form-group">
                                <label>Income Amount (₹)</label>
                                <input
                                    type="number"
                                    name="amount"
                                    min="0.01"
                                    step="0.01"
                                    value={incomeData.amount}
                                    onChange={handleIncomeChange}
                                    placeholder="Enter income amount"
                                    required
                                />
                            </div>

                            <div className="account-form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    maxLength="500"
                                    value={incomeData.description}
                                    onChange={handleIncomeChange}
                                    placeholder="Enter income description"
                                    required
                                />
                            </div>

                            <div className="account-form-group">
                                <label>Transaction Date</label>
                                <input
                                    type="date"
                                    name="transactionDate"
                                    value={incomeData.transactionDate}
                                    onChange={handleIncomeChange}
                                    required
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="account-form-group">
                                <label>Driver Name</label>
                                <input
                                    type="text"
                                    name="driverName"
                                    maxLength="150"
                                    value={expenseData.driverName}
                                    onChange={handleExpenseChange}
                                    placeholder="Enter driver name (if applicable)"
                                />
                            </div>

                            <div className="account-form-grid">
                                <div className="account-form-group">
                                    <label>Driver Amount (₹)</label>
                                    <input
                                        type="number"
                                        name="driverAmount"
                                        min="0"
                                        step="0.01"
                                        value={expenseData.driverAmount}
                                        onChange={handleExpenseChange}
                                        required
                                    />
                                </div>

                                <div className="account-form-group">
                                    <label>Fuel Amount (₹)</label>
                                    <input
                                        type="number"
                                        name="fuelAmount"
                                        min="0"
                                        step="0.01"
                                        value={expenseData.fuelAmount}
                                        onChange={handleExpenseChange}
                                        required
                                    />
                                </div>

                                <div className="account-form-group">
                                    <label>Other Amount (₹)</label>
                                    <input
                                        type="number"
                                        name="otherAmount"
                                        min="0"
                                        step="0.01"
                                        value={expenseData.otherAmount}
                                        onChange={handleExpenseChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="account-expense-total">
                                <span>Total Expense</span>
                                <strong>
                                    ₹{totalExpense.toLocaleString("en-IN", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </strong>
                            </div>

                            <div className="account-form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    maxLength="500"
                                    value={expenseData.description}
                                    onChange={handleExpenseChange}
                                    placeholder="Enter expense description"
                                    required
                                />
                            </div>

                            <div className="account-form-group">
                                <label>Transaction Date</label>
                                <input
                                    type="date"
                                    name="transactionDate"
                                    value={expenseData.transactionDate}
                                    onChange={handleExpenseChange}
                                    required
                                />
                            </div>
                        </>
                    )}

                    <button
                        type="submit"
                        className="account-submit-btn"
                        disabled={loading}
                    >
                        {loading
                            ? "Saving..."
                            : `Add ${transactionType === "INCOME" ? "Income" : "Expense"}`}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AdminAddTransaction;
