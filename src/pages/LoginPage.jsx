import "./LoginPage.css";

export function LoginPage() {
    return (
        <div className="login-page">
            <div className="login-container">

                <h2 className="login-airline">Cloud Airlines</h2>

                <h1>Welcome back</h1>

                <p className="login-description"> Sign in to your Cloud Airlines account to manage your bookings and e-tickets. </p>

                <form className="login-form">

                    <label>
                        Passenger ID or Email
                        <input type="text" name="identifier" placeholder="Enter your passenger ID or email" autoComplete="username" required />
                    </label>

                    <label>
                        Password
                        <input type="password" name="password" placeholder="Enter your password" autoComplete="current-password" required />
                    </label>

                    <div className="login-options">

                        <label className="remember-me">
                            <input type="checkbox" name="rememberMe" />
                            Remember me
                        </label>

                        <button type="button" className="forgot-password-button" > Forgot password? </button>

                    </div>

                    <button type="submit" className="login-button" > Sign In </button>

                </form>

                <div className="login-divider">
                    <span>or</span>
                </div>

                <button type="button" className="guest-button" > Continue as Guest </button>

                <div className="create-account-section">
                    <span>Don't have an account?</span>
                    <button type="button" className="create-account-button" > Create account </button>
                </div>

            </div>
        </div>
    );
}