import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link, useParams } from "react-router-dom";

export default function ProductDetail() {
    const [product, setProduct] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        // Check if user is logged in
        const token = localStorage.getItem("token");
        const userData = localStorage.getItem("user");
        
        if (!token) {
            navigate("/signin");
            return;
        }

        if (userData) {
            setUser(JSON.parse(userData));
        }

        // Fetch product details
        fetchProduct();
    }, [id, navigate]);

    const fetchProduct = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await axios.get(`http://localhost:8080/api/products/${id}`);
            setProduct(res.data);
        } catch (err) {
            console.error("Error fetching product:", err);
            setError("Failed to load product details");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/signin");
    };

    if (loading) {
        return (
            <div className="product-detail-page">
                <div className="loading">Loading product details...</div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="product-detail-page">
                <div className="error-container">
                    <h2>{error || "Product not found"}</h2>
                    <Link to="/products" className="back-btn">← Back to Products</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-vh-100 bg-light">
            {/* Modern Navbar */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm sticky-top">
                <div className="container">
                    <Link to="/home" className="navbar-brand d-flex align-items-center">
                        <span className="fs-3 me-2">🏠</span>
                        <span className="fw-bold">E-Shop</span>
                    </Link>
                    
                    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    
                    <div className="collapse navbar-collapse" id="navbarNav">
                        <form onSubmit={(e) => { e.preventDefault(); navigate('/products'); }} 
                              className="d-flex mx-auto my-2 my-lg-0" style={{maxWidth: '500px', width: '100%'}}>
                            <div className="input-group">
                                <input 
                                    type="text" 
                                    className="form-control"
                                    placeholder="Search products..."
                                    onClick={() => navigate('/products')}
                                    readOnly
                                />
                                <button type="submit" className="btn btn-warning">
                                    🔍
                                </button>
                            </div>
                        </form>
                        
                        <ul className="navbar-nav ms-auto align-items-center">
                            <li className="nav-item">
                                <Link to="/products" className="btn btn-outline-light btn-sm me-3">
                                    All Products
                                </Link>
                            </li>
                            <li className="nav-item d-flex align-items-center">
                                <span className="badge bg-light text-primary rounded-circle p-2 me-2">
                                    {user?.name?.charAt(0) || 'G'}
                                </span>
                                <span className="text-white me-3 d-none d-lg-inline">{user?.name || 'Guest'}</span>
                            </li>
                            <li className="nav-item">
                                <button className="btn btn-danger btn-sm" onClick={handleLogout}>
                                    Sign Out
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>

            {/* Breadcrumb */}
            <div className="container py-3">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item"><Link to="/home" className="text-decoration-none">Home</Link></li>
                        <li className="breadcrumb-item"><Link to="/products" className="text-decoration-none">Products</Link></li>
                        <li className="breadcrumb-item"><Link to={`/products?category=${encodeURIComponent(product.categoryName)}`} className="text-decoration-none">{product.categoryName}</Link></li>
                        <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
                    </ol>
                </nav>
            </div>

            {/* Product Detail */}
            <div className="container py-4">
                <div className="row g-4">
                    {/* Product Image */}
                    <div className="col-lg-5">
                        <div className="card border-0 shadow-sm">
                            <div className="card-body p-0 overflow-hidden" style={{minHeight: '400px'}}>
                                {(product.image || product.imageUrl) ? (
                                    <img 
                                        src={product.image || product.imageUrl} 
                                        alt={product.name}
                                        className="w-100 h-100"
                                        style={{objectFit: 'cover', minHeight: '400px'}}
                                    />
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center h-100 bg-light">
                                        <span className="display-1 text-primary">
                                            {product.name.charAt(0)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="col-lg-7">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body p-4">
                                <div className="d-flex align-items-center gap-3 mb-3">
                                    <span className="badge bg-primary">{product.categoryName}</span>
                                    <small className="text-muted">ID: {product.id}</small>
                                </div>
                                
                                <h1 className="display-5 fw-bold text-dark mb-4">{product.name}</h1>

                                <div className="mb-4">
                                    <span className="text-muted fs-5">₹</span>
                                    <span className="display-4 fw-bold text-primary">{product.price?.toLocaleString('en-IN') || Math.floor(Math.random() * 5000 + 500)}</span>
                                </div>

                                <div className="mb-4">
                                    <h5 className="fw-bold text-dark mb-3">Description</h5>
                                    <p className="text-muted lead">{product.description}</p>
                                </div>

                                <div className="d-flex gap-3 mt-auto">
                                    <button className="btn btn-primary btn-lg px-5">Buy Now</button>
                                    <Link to="/products" className="btn btn-outline-secondary btn-lg">
                                        ← Back to Products
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Additional Info */}
                <div className="row mt-4">
                    <div className="col-12">
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-0 pt-4">
                                <h5 className="fw-bold text-primary mb-0">Product Information</h5>
                            </div>
                            <div className="card-body">
                                <table className="table table-borderless">
                                    <tbody>
                                        <tr>
                                            <td className="text-muted" style={{width: '200px'}}>Category</td>
                                            <td className="fw-semibold">{product.categoryName}</td>
                                        </tr>
                                        <tr>
                                            <td className="text-muted">Product ID</td>
                                            <td className="fw-semibold">{product.id}</td>
                                        </tr>
                                        <tr>
                                            <td className="text-muted">Added On</td>
                                            <td className="fw-semibold">{product.insertDate ? new Date(product.insertDate).toLocaleDateString() : 'N/A'}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
