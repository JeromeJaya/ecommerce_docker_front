import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPass, setConfirmPass] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const validateEmail = (email) => {
        return /\S+@\S+\.\S+/.test(email);
    };

    const handleSignup = async (e) => {
        e.preventDefault();

        if (!name || !email || !password || !confirmPass) {
            setMessage("❌ All fields are required.");
            return;
        }

        if (!validateEmail(email)) {
            setMessage("❌ Invalid email format.");
            return;
        }

        if (password !== confirmPass) {
            setMessage("❌ Password and Confirm Password must match.");
            return;
        }

        try {
            const res = await axios.post("/auth/signup", {
                name,
                email,
                password
            }, {
                headers: {
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });

            setMessage("✅ " + (res.data.message || res.data) + " Redirecting to login...");
            setTimeout(() => {
                navigate("/signin");
            }, 1500);
        } catch (err) {
            console.error("Signup error:", err);
            setMessage("❌ Error: " + (err.response?.data?.message || err.message || "Could not signup"));
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center" 
             style={{background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'}}>
            <div className="container" style={{maxWidth: '450px'}}>
                <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                    <div className="card-header bg-danger text-white text-center py-4 border-0">
                        <h2 className="fw-bold mb-0">Create Account</h2>
                        <p className="mb-0 opacity-75">Join us today</p>
                    </div>
                    <div className="card-body p-4 p-md-5">
                        {message && (
                            <div className={`alert ${message.includes('❌') ? 'alert-danger' : 'alert-success'} alert-dismissible fade show rounded-3`}>
                                {message}
                                <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
                            </div>
                        )}

                        <form onSubmit={handleSignup}>
                            <div className="mb-3">
                                <label className="form-label fw-semibold text-secondary">Full Name</label>
                                <input 
                                    type="text" 
                                    className="form-control bg-light border-0 py-2"
                                    placeholder="Enter your name"
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold text-secondary">Email Address</label>
                                <input 
                                    type="email" 
                                    className="form-control bg-light border-0 py-2"
                                    placeholder="Enter your email"
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold text-secondary">Password</label>
                                <input 
                                    type="password" 
                                    className="form-control bg-light border-0 py-2"
                                    placeholder="Create password"
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-semibold text-secondary">Confirm Password</label>
                                <input 
                                    type="password" 
                                    className="form-control bg-light border-0 py-2"
                                    placeholder="Confirm password"
                                    onChange={(e) => setConfirmPass(e.target.value)}
                                    required
                                />
                            </div>

                            <button className="btn btn-danger w-100 py-3 fw-semibold rounded-3 shadow-sm">
                                Create Account
                            </button>
                        </form>
                        
                        <div className="text-center mt-4">
                            <p className="text-secondary mb-0">
                                Already have an account?{' '}
                                <Link to="/signin" className="text-danger fw-semibold text-decoration-none">
                                    Sign in
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
