import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Home() {
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchParams] = useSearchParams();

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Could not load products");
        }

        setAllProducts(data.products);
        setFilteredProducts(data.products);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // search products
  useEffect(() => {
    const searchTerm = searchParams.get("search")?.toLowerCase().trim() || "";

    const results = allProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );

    setFilteredProducts(results);
  }, [searchParams, allProducts]);

  // category 
  function filterCategory(category) {
    if (category === "All") {
      setFilteredProducts(allProducts);
    } else {
      const results = allProducts.filter(
        (product) =>
          product.category.toLowerCase() === category.toLowerCase()
      );

      setFilteredProducts(results);
    }

    document.getElementById("shop")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  // add to cart
  async function addToCart(productId) {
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
          productId: productId,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add product");
      }

      alert("Product added to cart!");

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  }

  const categories = [
    "Clothing",
    "Electronics",
    "Accessories",
    "Footwear",
  ];

  return (
    <div className="bg-gray-100 text-gray-900 min-h-screen">

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-5 mt-6">
        <div className="bg-[#dbeafe] rounded-xl min-h-75 flex flex-col md:flex-row items-center justify-between p-10 overflow-hidden">

          <div className="max-w-lg">
            <p className="text-orange-600 font-bold uppercase tracking-widest text-sm">
              Shop smarter
            </p>

            <h1 className="text-4xl md:text-5xl font-black mt-3">
              Everything you need, all in one place.
            </h1>


            <button
              onClick={() =>
                document.getElementById("shop")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="bg-[#131921] text-white px-7 py-3 rounded-lg mt-6 hover:bg-orange-500 transition"
            >
              Shop Now
            </button>
          </div>

        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-5 mt-10">

        <h2 className="text-2xl font-black mb-5">
          Shop by Category
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">

          {categories.map((category) => (
            <button
              key={category}
              onClick={() => filterCategory(category)}
              className="bg-white p-7 rounded-xl shadow-sm hover:shadow-md transition text-center"
            >
              <h3 className="font-bold">{category}</h3>
            </button>
          ))}

        </div>
      </section>

      {/* Products */}
      <section
        id="shop"
        className="max-w-7xl mx-auto px-5 py-12"
      >

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black">
            Today's Deals
          </h2>

          <button
            onClick={() => filterCategory("All")}
            className="text-sm text-orange-600 hover:underline"
          >
            Show All
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-gray-500">No products found.</p>
        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition"
              >

                <Link to={`/product/${product.id}`}>
                  <img
                    src={
                      product.image ||
                      "https://placehold.co/400x400?text=Product"
                    }
                    onError={(event) => {
                      event.currentTarget.src =
                        "https://placehold.co/400x400?text=Product";
                    }}
                    alt={product.name}
                    className="w-full h-56 object-cover"
                  />
                </Link>

                <div className="p-5">

                  <p className="text-xs text-orange-500 font-bold uppercase">
                    {product.category}
                  </p>

                  <Link to={`/product/${product.id}`}>
                    <h3 className="font-bold text-lg mt-2 hover:text-orange-500">
                      {product.name}
                    </h3>
                  </Link>

                  <p className="text-xl font-black mt-3">
                    ₹{product.price}
                  </p>

                  <button
                    onClick={() => addToCart(product.id)}
                    className="w-full bg-[#ffd814] hover:bg-[#f7ca00] py-3 rounded-full font-semibold mt-5"
                  >
                    Add to Cart
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* Footer */}
      <footer className="bg-[#131921] text-white text-center py-8">
        <h2 className="text-xl font-bold">
          <span className="text-orange-400">Amazon</span>
        </h2>

        <p className="text-gray-400 text-sm mt-3">
          Your everyday shopping destination.
        </p>

        <p className="text-gray-500 text-xs mt-5">
          © 2026 Amazon. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Home;