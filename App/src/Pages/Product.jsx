import React, { useEffect, useState } from "react";
import axios from "axios";

import { useDispatch } from "react-redux";
import { addToCart } from "../store/cartSlice";

import { useNavigate } from "react-router-dom";

function Products() {
  const [products, setProducts] = useState([]);

  const dispatch = useDispatch();

  const navigate = useNavigate();

  // Backend API URL
  const API_URL = "http://localhost:8000/api/product/get-All-Products";

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      const response = await axios.get(API_URL);

      console.log("FULL RESPONSE:", response.data);

      // If backend returns array directly
      if (Array.isArray(response.data)) {
        setProducts(response.data);
      }

      // If backend returns object with products key
      else if (Array.isArray(response.data.products)) {
        setProducts(response.data.products);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Add to cart function
  const handleAddToCart = (product) => {
    console.log("ADDING PRODUCT:", product);

    dispatch(addToCart(product));

    alert("Added To Cart");
  };

  return (
    <div style={{ padding: "20px", background: "#f5f5f5" }}>
      
      {/* TOP BUTTONS */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          ← Back To Home
        </button>

        <button
          onClick={() => navigate("/cart")}
          style={{
            backgroundColor: "black",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          🛒 Go To Cart
        </button>
      </div>

      {/* TITLE */}
      <h1
        style={{
          textAlign: "center",
          marginBottom: "30px",
          fontSize: "40px",
          color: "#222",
        }}
      >
        All Products
      </h1>

      {/* PRODUCTS GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "20px",
        }}
      >
        {Array.isArray(products) &&
          products.map((product) => (
            <div
              key={product._id}
              style={{
                border: "1px solid #ddd",
                padding: "15px",
                borderRadius: "12px",
                backgroundColor: "white",
                boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
                transition: "0.3s",
              }}
            >
              <img
                src={product.image}
                alt={product.name}
                style={{
                  width: "100%",
                  height: "220px",
                  objectFit: "cover",
                  borderRadius: "10px",
                }}
              />

              <h2 style={{ marginTop: "15px", color: "#111" }}>
                {product.name}
              </h2>

              <p>
                <b>Category:</b> {product.category}
              </p>

              <p>
                <b>Brand:</b> {product.brand}
              </p>

              <p>
                <b>Price:</b> ₹{product.price}
              </p>

              <p>
                <b>Stock:</b> {product.stock}
              </p>

              <p>
                <b>Rating:</b> ⭐ {product.rating}
              </p>

              <button
                onClick={() => handleAddToCart(product)}
                style={{
                  backgroundColor: "#16a34a",
                  color: "white",
                  border: "none",
                  padding: "12px 15px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  width: "100%",
                  marginTop: "10px",
                  fontWeight: "bold",
                  fontSize: "16px",
                }}
              >
                Add To Cart
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}

export default Products;