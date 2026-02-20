import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Signin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleSignin = async (e) => {
        e.preventDefault();

        try {
            const res = await axios.post("http://localhost:8080/auth/login", {
                email,
                password
            });

            console.log("Login response:", res.data);

            // Store token in localStorage - handle different response formats
            const token = res.data.token || res.data.jwt || res.data.accessToken;
            const user = res.data.user || { email: email };
            
            if (token) {
                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(user));
                setMessage("✅ Login successful! Redirecting...");
                // Redirect to home page after successful login
                setTimeout(() => {
                    navigate("/home");
                }, 1000);
            } else {
                setMessage("✅ Login successful but no token received.");
                console.log("Response data:", res.data);
            }
        } catch (err) {
            console.error("Login error:", err);
            setMessage("❌ Error: " + (err.response?.data || "Invalid credentials."));
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-primary" 
             style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
            <div className="container" style={{maxWidth: '450px'}}>
                <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                    <div className="card-header bg-primary text-white text-center py-4 border-0">
                        <h2 className="fw-bold mb-0">Welcome Back</h2>
                        <p className="mb-0 opacity-75">Sign in to your account</p>
                    </div>
                    <div className="card-body p-4 p-md-5">
                        {message && (
                            <div className={`alert ${message.includes('❌') ? 'alert-danger' : 'alert-success'} alert-dismissible fade show rounded-3`}>
                                {message}
                                <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
                            </div>
                        )}

                        <form onSubmit={handleSignin}>
                            <div className="mb-4">
                                <label className="form-label fw-semibold text-secondary">Email Address</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light border-end-0">
                                        <i className="bi bi-envelope"></i>
                                    </span>
                                    <input 
                                        type="email" 
                                        className="form-control bg-light border-start-0 ps-0"
                                        placeholder="Enter your email"
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-semibold text-secondary">Password</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light border-end-0">
                                        <i className="bi bi-lock"></i>
                                    </span>
                                    <input 
                                        type="password" 
                                        className="form-control bg-light border-start-0 ps-0"
                                        placeholder="Enter your password"
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <button className="btn btn-primary w-100 py-3 fw-semibold rounded-3 shadow-sm">
                                Sign In
                            </button>
                        </form>
                        
                        <div className="text-center mt-4">
                            <p className="text-secondary mb-0">
                                Don't have an account?{' '}
                                <Link to="/signup" className="text-primary fw-semibold text-decoration-none">
                                    Create one
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
