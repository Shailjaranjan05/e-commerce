import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Product() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load products");
        }

        const selectedProduct = data.products.find(
          (item) => String(item.id) === id
        );

        setProduct(selectedProduct || null);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  async function addToCart() {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    if (!currentUser) {
      alert("Please login first!");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: currentUser.id,
          productId: product.id,
          quantity: Number(quantity),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add product");
      }

      alert("Product added to cart!");

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  }

  if (loading) {
    return <p className="p-10">Loading product...</p>;
  }

  if (!product) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <button
          onClick={() => navigate("/")}
          className="mt-5 bg-orange-500 text-white px-6 py-3 rounded-lg"
        >
          Back to Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-5 py-12">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-sm p-8 grid md:grid-cols-2 gap-10">

        <div>
          <img
            src={product.image || "https://placehold.co/500x500?text=Product"}
            onError={(event) => {
              event.currentTarget.src =
                "https://placehold.co/500x500?text=Product";
            }}
            alt={product.name}
            className="w-full h-96 object-contain rounded-lg"
          />
        </div>

        <div className="flex flex-col justify-center">

          <p className="text-orange-500 uppercase font-bold text-sm">
            {product.category}
          </p>

          <h1 className="text-3xl font-black mt-3">
            {product.name}
          </h1>

          <p className="text-3xl font-bold mt-6">
            ₹{product.price}
          </p>

          <p className="text-gray-500 mt-4">
            Discover this product at ShopEase. Add it to your cart and continue shopping.
          </p>

          <div className="mt-8">
            <label className="font-semibold">Quantity</label>

            <input
              type="number"
              min="1"
              max="10"
              value={quantity}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (value >= 1 && value <= 10) {
                  setQuantity(value);
                }
              }}
              className="block border rounded-lg p-3 mt-2 w-24"
            />
          </div>

          <button
            onClick={addToCart}
            className="bg-[#ffd814] hover:bg-[#f7ca00] py-3 rounded-full font-bold mt-8"
          >
            Add to Cart
          </button>

          <button
            onClick={() => navigate("/")}
            className="text-gray-600 hover:text-orange-500 mt-5"
          >
            ← Continue Shopping
          </button>

        </div>
      </div>
    </div>
  );
}

export default Product;