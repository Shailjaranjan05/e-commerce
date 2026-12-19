
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentUser = JSON.parse(localStorage.getItem("user"));

  async function fetchCart() {
    if (!currentUser) {
      setCartItems([]);
      setLoading(false);
      return;
    }

    try {
      const [cartResponse, productsResponse] = await Promise.all([
        fetch(`${API_URL}/cart/${currentUser.id}`),
        fetch(`${API_URL}/products`)
      ]);

      const cartData = await cartResponse.json();
      const productsData = await productsResponse.json();

      if (!cartResponse.ok || !productsResponse.ok) {
        throw new Error("Unable to load cart");
      }

      const products = productsData.products;

      const items = cartData.cart.items.map(item => {
        const product = products.find(
          product => Number(product.id) === Number(item.productId)
        );

        return product
          ? { ...product, quantity: item.quantity }
          : null;
      }).filter(Boolean);

      setCartItems(items);
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCart();
  }, []);

  async function updateQuantity(productId, quantity) {
    if (quantity < 1 || quantity > 10) return;

    try {
      const response = await fetch(
        `${API_URL}/cart/${currentUser.id}/${productId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ quantity })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update quantity");
      }

      await fetchCart();
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      alert(error.message);
    }
  }

  async function removeItem(productId) {
    try {
      const response = await fetch(
        `${API_URL}/cart/${currentUser.id}/${productId}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove product");
      }

      await fetchCart();
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      alert(error.message);
    }
  }

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (loading) {
    return <p className="p-10">Loading cart...</p>;
  }

  if (!currentUser) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">Please login first</h2>
        <Link to="/login" className="text-orange-500 mt-4 inline-block">
          Login to continue
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-5 py-12">
      <main className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-black mb-8">My Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-xl text-center py-16">
            <h2 className="text-2xl font-bold">Your cart is empty!</h2>
            <p className="text-gray-500 mt-2">
              Looks like you haven't added anything yet.
            </p>
            <Link
              to="/"
              className="inline-block bg-orange-500 text-white px-6 py-3 rounded-lg mt-6"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {cartItems.map(item => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-5 flex flex-col sm:flex-row gap-6 items-center"
                >
                  <img
                    src={item.image || "https://placehold.co/200x200?text=Product"}
                    alt={item.name}
                    className="w-32 h-32 object-contain"
                  />

                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className="text-orange-500 font-bold mt-2">
                      ₹{item.price}
                    </p>

                    <div className="flex items-center gap-3 mt-4">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className="border rounded px-3 py-1 disabled:opacity-40"
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= 10}
                        className="border rounded px-3 py-1 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 text-sm mt-4 hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  <p className="font-bold">
                    ₹{item.price * item.quantity}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span>₹{total}</span>
              </div>

              <p className="text-gray-500 text-sm mt-2">
                Taxes and delivery charges are not included.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Cart;
