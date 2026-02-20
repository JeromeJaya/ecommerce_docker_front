import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Home() {
    const [categories, setCategories] = useState([]);
    const [user, setUser] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [categoriesPerPage] = useState(8);
    const navigate = useNavigate();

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

        // Fetch categories
        fetchCategories();
    }, [navigate]);

    const fetchCategories = async () => {
        try {
            setError(null);
            console.log("Fetching categories from: http://localhost:8080/api/categories");
            const res = await axios.get("http://localhost:8080/api/categories");
            console.log("Categories response:", res.data);
            console.log("Response type:", typeof res.data);
            console.log("Is Array:", Array.isArray(res.data));
            
            // Handle different response formats
            let data = [];
            if (Array.isArray(res.data)) {
                data = res.data;
            } else if (res.data && Array.isArray(res.data.content)) {
                data = res.data.content;
            } else if (res.data && typeof res.data === 'object') {
                // Try to find an array in the response
                const possibleArrays = Object.values(res.data).filter(val => Array.isArray(val));
                if (possibleArrays.length > 0) {
                    data = possibleArrays[0];
                }
            }
            
            console.log("Processed categories:", data);
            setCategories(data);
        } catch (err) {
            console.error("Error fetching categories:", err);
            setError("Failed to load categories: " + (err.message || "Unknown error"));
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/signin");
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
        }
    };

    // Pagination logic
    const indexOfLastCategory = currentPage * categoriesPerPage;
    const indexOfFirstCategory = indexOfLastCategory - categoriesPerPage;
    const currentCategories = categories.slice(indexOfFirstCategory, indexOfLastCategory);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Pagination Component
    const Pagination = ({ itemsPerPage, totalItems, paginate, currentPage }) => {
        const pageNumbers = [];
        const totalPages = Math.ceil(totalItems / itemsPerPage);

        for (let i = 1; i <= totalPages; i++) {
            pageNumbers.push(i);
        }

        // Show limited page numbers
        const getVisiblePageNumbers = () => {
            if (totalPages <= 7) return pageNumbers;
            
            if (currentPage <= 4) {
                return [...pageNumbers.slice(0, 5), '...', totalPages];
            } else if (currentPage >= totalPages - 3) {
                return [1, '...', ...pageNumbers.slice(totalPages - 5)];
            } else {
                return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
            }
        };

        const visiblePages = getVisiblePageNumbers();

        return (
            <nav className="mt-5">
                <ul className="pagination justify-content-center flex-wrap">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button 
                            onClick={() => paginate(currentPage - 1)} 
                            disabled={currentPage === 1}
                            className="page-link"
                        >
                            ← Previous
                        </button>
                    </li>
                    {visiblePages.map((number, index) => (
                        <li key={index} className={`page-item ${number === currentPage ? 'active' : ''}`}>
                            {number === '...' ? (
                                <span className="page-link disabled">...</span>
                            ) : (
                                <button 
                                    onClick={() => paginate(number)} 
                                    className="page-link"
                                >
                                    {number}
                                </button>
                            )}
                        </li>
                    ))}
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button 
                            onClick={() => paginate(currentPage + 1)} 
                            disabled={currentPage === totalPages}
                            className="page-link"
                        >
                            Next →
                        </button>
                    </li>
                </ul>
                <p className="text-center text-muted mt-3">
                    Showing {indexOfFirstCategory + 1}-{Math.min(indexOfLastCategory, totalItems)} of {totalItems} categories
                </p>
            </nav>
        );
    };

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
                        <form onSubmit={handleSearch} className="d-flex mx-auto my-2 my-lg-0" style={{maxWidth: '500px', width: '100%'}}>
                            <div className="input-group">
                                <input 
                                    type="text" 
                                    className="form-control"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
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

            {/* Categories Section */}
            <div className="container py-5">
                <div className="text-center mb-5">
                    <h2 className="display-5 fw-bold text-primary mb-3">Shop by Category</h2>
                    <p className="lead text-muted">Explore our wide range of products</p>
                </div>
                {error && (
                    <div className="alert alert-danger rounded-3 shadow-sm">
                        {error}
                    </div>
                )}
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3 text-muted">Loading categories...</p>
                    </div>
                ) : (
                    <>
                        <div className="row g-4">
                            {categories && categories.length > 0 ? currentCategories.map((category) => (
                                <div key={category.id} className="col-12 col-md-6 col-lg-4 col-xl-3">
                                    <Link 
                                        to={`/products?category=${encodeURIComponent(category.name)}`}
                                        className="text-decoration-none"
                                    >
                                        <div className="card h-100 border-0 shadow-sm hover-shadow transition-all">
                                            <div className="card-body text-center p-4">
                                                <div className="bg-primary bg-gradient rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                                                     style={{width: '80px', height: '80px'}}>
                                                    <span className="fs-1 text-white">
                                                        {category.name?.charAt(0)}
                                                    </span>
                                                </div>
                                                <h5 className="card-title fw-bold text-dark mb-2">{category.name}</h5>
                                                <p className="card-text text-muted small">
                                                    {category.description?.substring(0, 60)}...
                                                </p>
                                                <span className="btn btn-outline-primary btn-sm mt-2">
                                                    Explore →
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            )) : (
                                <div className="col-12 text-center py-5">
                                    <p className="text-muted mb-3">No categories found</p>
                                    <button 
                                        onClick={fetchCategories} 
                                        className="btn btn-primary rounded-pill px-4"
                                    >
                                        Retry
                                    </button>
                                </div>
                            )}
                        </div>
                        {categories.length > categoriesPerPage && (
                            <Pagination 
                                itemsPerPage={categoriesPerPage} 
                                totalItems={categories.length} 
                                paginate={paginate}
                                currentPage={currentPage}
                            />
                        )}
                    </>
                )}
            </div>


        </div>
    );
}
