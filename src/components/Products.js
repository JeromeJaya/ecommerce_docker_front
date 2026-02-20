import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link, useLocation } from "react-router-dom";

export default function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [productsPerPage] = useState(8);
    const navigate = useNavigate();
    const location = useLocation();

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

        // Parse query parameters
        const params = new URLSearchParams(location.search);
        const categoryParam = params.get("category");
        const searchParam = params.get("search");
        
        // Reset states based on URL params
        if (categoryParam) {
            setSelectedCategory(categoryParam);
        } else {
            setSelectedCategory("");
        }
        
        if (searchParam) {
            setSearchQuery(searchParam);
        } else {
            setSearchQuery("");
        }

        // Fetch categories and products
        fetchCategories();
        fetchProducts(categoryParam, searchParam);
    }, [location.search, navigate]);

    const fetchCategories = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api/categories");
            setCategories(res.data);
        } catch (err) {
            console.error("Error fetching categories:", err);
        }
    };

    const fetchProducts = async (category, search) => {
        setLoading(true);
        try {
            let url;
            
            if (search) {
                // Use Elasticsearch fuzzy search API
                url = `http://localhost:8080/api/search/products?keyword=${encodeURIComponent(search)}`;
            } else if (category) {
                // Use Elasticsearch category filter API
                url = `http://localhost:8080/api/search/products/category/${encodeURIComponent(category)}`;
            } else {
                // Fetch all products from Elasticsearch
                url = "http://localhost:8080/api/search/products/all";
            }
            
            const res = await axios.get(url);
            
            console.log(`Fetched ${res.data.length} products`);
            console.log(`Category: ${category}, Search: ${search}`);
            
            setProducts(res.data);
            setCurrentPage(1); // Reset to first page when filters change
        } catch (err) {
            console.error("Error fetching products:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCategoryClick = (categoryName) => {
        setSelectedCategory(categoryName);
        navigate(`/products?category=${encodeURIComponent(categoryName)}`);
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

    const clearFilters = () => {
        setSelectedCategory("");
        setSearchQuery("");
        setCurrentPage(1);
        navigate("/products");
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const query = searchQuery.trim();
        if (query) {
            setSelectedCategory(""); // Clear category when searching
            navigate(`/products?search=${encodeURIComponent(query)}`);
        } else {
            navigate("/products");
        }
    };

    // Pagination logic
    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Pagination Component
    const Pagination = ({ productsPerPage, totalProducts, paginate, currentPage }) => {
        const pageNumbers = [];
        const totalPages = Math.ceil(totalProducts / productsPerPage);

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
                    Showing {indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, totalProducts)} of {totalProducts} products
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
                        <form onSubmit={handleSearchSubmit} className="d-flex mx-auto my-2 my-lg-0" style={{maxWidth: '500px', width: '100%'}}>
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

            {/* Breadcrumb */}
            <div className="container py-3">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item"><Link to="/home" className="text-decoration-none">Home</Link></li>
                        <li className="breadcrumb-item"><Link to="/products" className="text-decoration-none">Products</Link></li>
                        {selectedCategory && (
                            <li className="breadcrumb-item active">{selectedCategory}</li>
                        )}
                        {searchQuery && (
                            <li className="breadcrumb-item active">Search: "{searchQuery}"</li>
                        )}
                        {!selectedCategory && !searchQuery && (
                            <li className="breadcrumb-item active">All Products</li>
                        )}
                    </ol>
                </nav>
            </div>

            {/* Main Content */}
            <div className="container py-4">
                <div className="row">
                    {/* Sidebar Filters */}
                    <div className="col-lg-3 mb-4">
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-0 pt-4 pb-0">
                                <h5 className="fw-bold text-primary">Categories</h5>
                            </div>
                            <div className="card-body">
                                <div className="list-group list-group-flush">
                                    <button 
                                        className={`list-group-item list-group-item-action border-0 ${!selectedCategory ? 'active' : ''}`}
                                        onClick={clearFilters}
                                    >
                                        All Products
                                    </button>
                                    {categories.map((category) => (
                                        <button 
                                            key={category.id}
                                            className={`list-group-item list-group-item-action border-0 ${selectedCategory === category.name ? 'active' : ''}`}
                                            onClick={() => handleCategoryClick(category.name)}
                                        >
                                            {category.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="col-lg-9">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h4 className="fw-bold text-primary mb-0">
                                {selectedCategory 
                                    ? selectedCategory 
                                    : searchQuery 
                                        ? `Search: "${searchQuery}"`
                                        : "All Products"
                                }
                            </h4>
                            <span className="text-muted">{products.length} results</span>
                        </div>

                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                                <p className="mt-3 text-muted">Loading products...</p>
                            </div>
                        ) : products.length === 0 ? (
                            <div className="text-center py-5 bg-white rounded-3 shadow-sm">
                                <h4 className="text-muted mb-3">No products found</h4>
                                <p className="text-muted mb-3">Try adjusting your filters or search query</p>
                                <button onClick={clearFilters} className="btn btn-primary rounded-pill px-4">
                                    Clear Filters
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="row g-4">
                                    {currentProducts.map((product) => (
                                        <div key={product.id} className="col-12 col-md-6 col-xl-4">
                                            <Link 
                                                to={`/product/${product.id}`}
                                                className="text-decoration-none"
                                            >
                                                <div className="card h-100 border-0 shadow-sm hover-shadow">
                                                    <div className="card-img-top bg-light d-flex align-items-center justify-content-center overflow-hidden" style={{height: '200px'}}>
                                                        {(product.image || product.imageUrl) ? (
                                                            <img 
                                                                src={product.image || product.imageUrl} 
                                                                alt={product.name}
                                                                className="w-100 h-100 object-fit-cover"
                                                                style={{objectFit: 'cover'}}
                                                            />
                                                        ) : (
                                                            <span className="display-4 text-primary">
                                                                {product.name.charAt(0)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="card-body">
                                                        <h5 className="card-title text-dark fw-bold">
                                                            {product.name}
                                                        </h5>
                                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                                            <span className="fs-4 fw-bold text-primary">
                                                                ₹{product.price?.toLocaleString('en-IN') || Math.floor(Math.random() * 5000 + 500)}
                                                            </span>
                                                        </div>
                                                        <p className="card-text text-muted small">
                                                            {product.description?.substring(0, 80)}...
                                                        </p>
                                                        <span className="badge bg-light text-primary">
                                                            {product.categoryName}
                                                        </span>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                                <Pagination 
                                    productsPerPage={productsPerPage} 
                                    totalProducts={products.length} 
                                    paginate={paginate}
                                    currentPage={currentPage}
                                />
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
