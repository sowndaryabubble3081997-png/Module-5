import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeFromCart } from "../store/cartSlice";

function Cart() {
  const cartItems = useSelector((state) => state.cart.cartItems);

  const dispatch = useDispatch();
  console.log("CART ITEMS:", cartItems);

  // Remove product
  const handleRemove = (id) => {
    dispatch(removeFromCart(id));
  };

  // Total Price
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price,
    0
  );

  return (
    <div style={{ padding: "20px" }}>
      <h1>Cart Page</h1>

      <h2>Total Items: {cartItems.length}</h2>

      <h2>Total Price: ₹ {totalPrice}</h2>

      {cartItems.length === 0 ? (
        <h2>Your Cart is Empty</h2>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "20px",
            marginTop: "20px",
          }}
        >
          {cartItems.map((item) => (
            <div
              key={item._id}
              style={{
                border: "1px solid gray",
                padding: "15px",
                borderRadius: "10px",
              }}
            >
              <img
                src={item.image}
                alt={item.name}
                style={{
                  width: "100%",
                  height: "200px",
                  objectFit: "cover",
                  borderRadius: "10px",
                }}
              />

              <h2>{item.name}</h2>

              <p>
                <b>Category:</b> {item.category}
              </p>

              <p>
                <b>Brand:</b> {item.brand}
              </p>

              <p>
                <b>Price:</b> ₹ {item.price}
              </p>

              <button
                onClick={() => handleRemove(item._id)}
                style={{
                  backgroundColor: "red",
                  color: "white",
                  border: "none",
                  padding: "10px 15px",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
              <button onClick={() => console.log(cartItems)}>
  Check Cart
</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Cart;