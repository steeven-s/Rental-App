
import { useEffect, useState } from "react";
import accountService from "../../../services/AccountService";
import "./AdminAllTransactions.css";

function AdminAllTransactions() {
    const [transactions, setTransactions] = useState([]);
    const [currentBalance, setCurrentBalance] = useState(0);

    const [transactionType, setTransactionType] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(0);
    const [size] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN");
    };

    const loadBalance = async () => {
        try {
            const response = await accountService.getCurrentBalance();
            setCurrentBalance(response.currentBalance);
        } catch (err) {
            console.error("Failed to load account balance:", err);
        }
    };

    const loadTransactions = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await accountService.getTransactions({
                transactionType: transactionType || undefined,
                fromDate: fromDate || undefined,
                toDate: toDate || undefined,
                search: search.trim() || undefined,
                page,
                size
            });

            setTransactions(response.content || []);
            setTotalPages(response.totalPages || 0);
            setTotalElements(response.totalElements || 0);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load transactions. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBalance();
    }, []);

    useEffect(() => {
        loadTransactions();
    }, [transactionType, fromDate, toDate, page]);

    const handleSearch = (event) => {
        event.preventDefault();
        setPage(0);
        loadTransactions();
    };

    const handleReset = () => {
        setTransactionType("");
        setFromDate("");
        setToDate("");
        setSearch("");
        setPage(0);
    };

    const renderTransactionAmount = (transaction) => {
        if (transaction.transactionType === "INCOME") {
            return (
                <span className="transaction-income">
                    +{formatCurrency(transaction.amount)}
                </span>
            );
        }

        return (
            <span className="transaction-expense">
                -{formatCurrency(transaction.totalExpense)}
            </span>
        );
    };

    return (
        <div className="account-page">

            <div className="account-page-header">
                <h1>All Transactions</h1>
                <p>View and manage your business account transaction history.</p>
            </div>

            {/* Current balance */}
            <div className="account-balance-card">
                <div>
                    <span className="account-balance-label">
                        Current Account Balance
                    </span>

                    <h2>{formatCurrency(currentBalance)}</h2>
                </div>

                <button
                    type="button"
                    className="account-refresh-btn"
                    onClick={() => {
                        loadBalance();
                        loadTransactions();
                    }}
                >
                    ↻ Refresh
                </button>
            </div>

            {/* Filters */}
            <form
                className="account-filter-card"
                onSubmit={handleSearch}
            >
                <div className="account-filter-grid">

                    <div className="account-form-group">
                        <label>Transaction Type</label>

                        <select
                            value={transactionType}
                            onChange={(event) => {
                                setTransactionType(event.target.value);
                                setPage(0);
                            }}
                        >
                            <option value="">All Transactions</option>
                            <option value="INCOME">Income</option>
                            <option value="EXPENSE">Expense</option>
                            </select>
                    </div>

                    <div className="account-form-group">
                        <label>From Date</label>

                        <input
                            type="date"
                            value={fromDate}
                            onChange={(event) => {
                                setFromDate(event.target.value);
                                setPage(0);
                            }}
                        />
                    </div>

                    <div className="account-form-group">
                        <label>To Date</label>

                        <input
                            type="date"
                            value={toDate}
                            onChange={(event) => {
                                setToDate(event.target.value);
                                setPage(0);
                            }}
                        />
                    </div>

                    <div className="account-form-group">
                        <label>Search</label>

                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Description or driver"
                        />
                    </div>

                </div>

                <div className="account-filter-actions">
                    <button
                        type="submit"
                        className="account-filter-btn"
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        className="account-reset-btn"
                        onClick={handleReset}
                    >
                        Reset Filters
                    </button>
                </div>
            </form>

            {/* Transaction table */}
            <div className="account-table-card">

                <div className="account-table-header">
                    <h3>Transaction History</h3>

                    <span>
                        {totalElements} transactions
                    </span>
                </div>

                {error && (
                    <div className="account-alert error">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="account-table-message">
                        Loading transactions...
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="account-table-message">
                        No transactions found.
                    </div>
                ) : (
                    <div className="account-table-wrapper">
                        <table className="account-transactions-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Description</th>
                                    <th>Expense Breakdown</th>
                                    <th>Amount</th>
                                    <th>Balance After</th>
                                </tr>
                            </thead>

                            <tbody>
                                {transactions.map((transaction) => (
                                    <tr key={transaction.id}>
                                        <td>
                                            {formatDate(transaction.transactionDate)}
                                        </td>

                                        <td>
                                            <span
                                                className={`transaction-type-badge ${
                                                    transaction.transactionType === "INCOME"
                                                        ? "income-badge"
                                                        : "expense-badge"
                                                }`}
                                            >
                                                {transaction.transactionType}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="transaction-description">
                                                {transaction.description}
                                            </div>

                                            {transaction.driverName && (
                                                <div className="transaction-driver">
                                                    Driver: {transaction.driverName}
                                                </div>
                                            )}
                                        </td>

                                        <td>
                                            {transaction.transactionType === "EXPENSE" ? (
                                                <div className="expense-breakdown">
                                                    <div>
                                                        Driver: {formatCurrency(transaction.driverAmount)}
                                                    </div>

                                                    <div>
                                                        Fuel: {formatCurrency(transaction.fuelAmount)}
                                                    </div>

                                                    <div>
                                                        Other: {formatCurrency(transaction.otherAmount)}
                                                    </div>

                                                    <strong>
                                                        {formatCurrency(transaction.driverAmount)}
                                                        {" + "}
                                                        {formatCurrency(transaction.fuelAmount)}
                                                        {" + "}
                                                        {formatCurrency(transaction.otherAmount)}
                                                        {" = "}
                                                        {formatCurrency(transaction.totalExpense)}
                                                    </strong>
                                                </div>
                                            ) : (
                                                <span className="transaction-muted">
                                                    —
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            {renderTransactionAmount(transaction)}
                                        </td>

                                        <td>
                                            <strong>
                                                {formatCurrency(transaction.balanceAfter)}
                                            </strong>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && totalPages > 0 && (
                    <div className="account-pagination">

                        <span>
                            Page {page + 1} of {totalPages}
                        </span>

                        <div className="account-pagination-buttons">
                            <button
                                type="button"
                                disabled={page === 0}
                                onClick={() => setPage(prev => prev - 1)}
                            >
                                Previous
                            </button>

                            <button
                                type="button"
                                disabled={page >= totalPages - 1}
                                onClick={() => setPage(prev => prev + 1)}
                            >
                                Next
                            </button>
                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}

export default AdminAllTransactions;
