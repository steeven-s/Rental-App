
function AdminHeader() {
    const user = JSON.parse(
        sessionStorage.getItem("user") || "{}"
    );

    return (
        <header
            style={{
                minHeight: "70px",
                background: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
                padding: "10px 25px",
                boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
                boxSizing: "border-box"
            }}
        >
            {/* Left Section */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "15px"
                }}
            >
                <img
                    src="/name.webp"
                    alt="SNAC Rentals and Tourism"
                    style={{
                        width: "110px",
                        height: "45px",
                        objectFit: "contain"
                    }}
                />

                <div
                    style={{
                        borderLeft: "1px solid #e5e7eb",
                        paddingLeft: "15px"
                    }}
                >
                    <h3
                        style={{
                            margin: 0,
                            fontSize: "18px",
                            color: "#172033"
                        }}
                    >
                        Admin Panel
                    </h3>
                </div>
            </div>

            {/* Right Section */}
            <span
                style={{
                    fontSize: "14px",
                    color: "#475569",
                    fontWeight: "500"
                }}
            >
                Welcome, {user.name || user.fullName || "Admin"}
            </span>
        </header>
    );
}

export default AdminHeader;
