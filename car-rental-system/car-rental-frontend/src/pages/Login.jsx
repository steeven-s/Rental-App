
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import authService from "../services/authService";
import "./Login.css";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        identifier: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const validateIdentifier = (value) => {
        const identifier = value.trim();

        if (identifier.includes("@")) {
            const emailRegex =
                /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

            return emailRegex.test(identifier);
        }

        const phone = identifier.replace(/[\s\-()]/g, "");
        const phoneRegex = /^\+?[1-9]\d{9,14}$/;

        return phoneRegex.test(phone);
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const identifier = formData.identifier.trim();

        if (!identifier || !formData.password) {
            setError("Please enter your email or phone number and password.");
            return;
        }

        if (!validateIdentifier(identifier)) {
            setError("Please enter a valid email or phone number.");
            return;
        }

        try {
            setLoading(true);

            const response = await authService.login({
                identifier,
                password: formData.password
            });

            if (response.role === "ADMIN") {
                navigate("/admin/dashboard", { replace: true });
            } else {
                const requestedPage = location.state?.from;

                const isValidCustomerRoute =
                    typeof requestedPage === "string" &&
                    requestedPage.startsWith("/customer/") &&
                    !requestedPage.startsWith("//");

                if (isValidCustomerRoute) {
                    navigate(requestedPage, { replace: true });
                } else {
                    navigate("/customer/dashboard", { replace: true });
                }
            }
        } catch (err) {
            if (err.response?.status === 401) {
                setError("Invalid email/phone number or password.");
            } else if (err.response?.status === 403) {
                setError(
                    "Your account is disabled. Contact the administrator."
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to login. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <div className="auth-brand">
                    <img
                        src="/name.webp"
                        alt="SCAN Rentals and Tourism"
                        className="auth-logo"
                    />
                </div>

                <h2>Welcome Back!</h2>
                <p className="auth-subtitle">
                    Sign in to your account
                </p>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Email or Phone Number</label>
                        <input
                            type="text"
                            name="identifier"
                            placeholder="Enter email or phone number"
                            value={formData.identifier}
                            onChange={handleChange}
                            autoComplete="username"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Login"}
                    </button>

                </form>

                <p className="register-link">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        state={location.state}
                    >
                        Register
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Login;
