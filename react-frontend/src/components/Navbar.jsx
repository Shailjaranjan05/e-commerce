import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Navbar() {
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);

  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user"));

  async function loadCartCount() {
    if (!currentUser) {
      setCartCount(0);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/cart/${currentUser.id}`);
      const data = await response.json();

      if (response.ok) {
        const total = data.cart.items.reduce(
          (sum, item) => sum + item.quantity,
          0
        );

        setCartCount(total);
      }
    } catch (error) {
      console.error("Cart count error:", error);
    }
  }

  useEffect(() => {
    loadCartCount();

    window.addEventListener("cartUpdated", loadCartCount);

    return () => {
      window.removeEventListener("cartUpdated", loadCartCount);
    };
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    navigate(`/?search=${encodeURIComponent(search)}`);
  }

  return (
    <header className="sticky top-0 z-50 bg-[#131921] text-white">
      <div className="max-w-7xl mx-auto px-5 py-4 flex flex-wrap items-center gap-6">

        <Link to="/" className="text-3xl font-black">
          <span className="text-orange-400">Amazon</span>
        </Link>

        <div className="text-sm hidden md:block">
          <p className="text-gray-300">Deliver to</p>
          <p className="font-bold">India</p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-1 min-w-55">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search ShopEase"
            className="w-full px-4 py-3 rounded-l-md text-gray-900 outline-none"
          />

          <button
            type="submit"
            className="bg-orange-400 hover:bg-orange-500 px-5 rounded-r-md text-black"
          >
            Search
          </button>
        </form>

        <Link to="/login" className="text-sm hover:text-orange-400">
          <p>Hello, sign in</p>
          <p className="font-bold">Account & Lists</p>
        </Link>

        <Link to="/cart" className="font-bold hover:text-orange-400">
          Cart  <span>{cartCount}</span>
        </Link>

      </div>
    </header>
  );
}

export default Navbar;