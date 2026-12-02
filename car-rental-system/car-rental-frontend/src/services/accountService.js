
import axiosInstance from "../api/axiosInstance";
const ACCOUNT_BASE_URL = "/admin/accounts";

const accountService = {
    // Add income transaction
    addIncome: async (incomeData) => {
        const response = await axiosInstance.post(
            `${ACCOUNT_BASE_URL}/income`,
            incomeData
        );
        return response.data;
    },
    

    // Add expense transaction
    addExpense: async (expenseData) => {
        const response = await axiosInstance.post(
            `${ACCOUNT_BASE_URL}/expense`,
            expenseData
        );
        return response.data;
    },

    // Get current account balance
    getCurrentBalance: async () => {
        const response = await axiosInstance.get(
            `${ACCOUNT_BASE_URL}/balance`
        );
        return response.data;
    },

    // Get transactions with optional filters and pagination
    getTransactions: async ({
        transactionType,
        fromDate,
        toDate,
        search,
        page = 0,
        size = 10
    } = {}) => {
        const params = {
            page,
            size
        };

        if (transactionType) {
            params.transactionType = transactionType;
        }

        if (fromDate) {
            params.fromDate = fromDate;
        }

        if (toDate) {
            params.toDate = toDate;
        }

        if (search?.trim()) {
            params.search = search.trim();
        }

        const response = await axiosInstance.get(
            `${ACCOUNT_BASE_URL}/transactions`,
            { params }
        );

        return response.data;
    }
};

export default accountService;
