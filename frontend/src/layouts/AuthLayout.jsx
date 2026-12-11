import "./AuthLayout.css";

export function AuthLayout({ children }) {
    return (
        <div className="auth-page">
            <div className="auth-container">
                <h1 className="auth-airline"> Cloud Airlines </h1>
                {children}
            </div>
        </div>
    );
}