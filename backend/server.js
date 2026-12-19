const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

const productsFile = path.join(__dirname, "data", "products.json");
const usersFile = path.join(__dirname, "data", "users.json");
const cartsFile = path.join(__dirname, "data", "carts.json");


app.use(cors());
app.use(express.json());



app.get("/api/products", (req, res) => {
    const products = JSON.parse(fs.readFileSync(productsFile, "utf-8"));

    res.json({
        success: true,
        products: products
    });
});

app.post("/api/products", (req, res) => {
    const { name, price, category, image } = req.body;

    
    if (!name || !price || !category || !image) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    if (Number(price) <= 0 || isNaN(Number(price))) {
        return res.status(400).json({
            success: false,
            message: "Price must be greater than zero"
        });
    }

    const products = JSON.parse(fs.readFileSync(productsFile, "utf-8"));

    const newProduct = {
        id: Date.now(),
        name,
        price: Number(price),
        category,
        image
    };

    products.push(newProduct);

    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));

    res.status(201).json({
        success: true,
        message: "Product added successfully",
        product: newProduct
    });
});

app.put("/api/products/:id", (req, res) => {
    const products = JSON.parse(fs.readFileSync(productsFile, "utf-8"));

    const productId = Number(req.params.id);

    const productIndex = products.findIndex(
        product => product.id === productId
    );

    if (productIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Product not found"
        });
    }

    products[productIndex] = {
        ...products[productIndex],
        ...req.body
    };

    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));

    res.json({
        success: true,
        message: "Product updated successfully",
        product: products[productIndex]
    });
});

app.delete("/api/products/:id", (req, res) => {
    const products = JSON.parse(fs.readFileSync(productsFile, "utf-8"));

    const productId = Number(req.params.id);

    const updatedProducts = products.filter(
        product => product.id !== productId
    );

    if (products.length === updatedProducts.length) {
        return res.status(404).json({
            success: false,
            message: "Product not found"
        });
    }

    fs.writeFileSync(productsFile, JSON.stringify(updatedProducts, null, 2));

    res.json({
        success: true,
        message: "Product deleted successfully"
    });
});

app.post("/api/auth/register", (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    const users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        return res.status(409).json({
            success: false,
            message: "Email already registered"
        });
    }

    const newUser = {
        id: Date.now(),
        name,
        email,
        password
    };

    users.push(newUser);

    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

    res.status(201).json({
        success: true,
        message: "Registration successful",
        user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email
        }
    });
});

app.post("/api/auth/login", (req, res) => {
    

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));

    const user = users.find(
        user => user.email === email && user.password === password
    );

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password"
        });
    }

    res.json({
        success: true,
        message: "Login successful",
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    });
});

app.post("/api/cart", (req, res) => {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId || !quantity || quantity <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid cart details"
        });
    }

    const carts = JSON.parse(fs.readFileSync(cartsFile, "utf-8"));

    let cart = carts.find(cart => cart.userId === userId);

    if (!cart) {
        cart = {
            userId,
            items: []
        };

        carts.push(cart);
    }

    const existingItem = cart.items.find(
        item => item.productId === productId
    );

    if (existingItem) {
        existingItem.quantity += Number(quantity);
    } else {
        cart.items.push({
            productId,
            quantity: Number(quantity)
        });
    }

    fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));

    res.status(201).json({
        success: true,
        message: "Product added to cart",
        cart
    });
});


app.get("/api/cart/:userId", (req, res) => {
    const carts = JSON.parse(fs.readFileSync(cartsFile, "utf-8"));

    const userId = Number(req.params.userId);

    const cart = carts.find(cart => cart.userId === userId);

    // Return an empty cart if the user hasn't added anything
    if (!cart) {
        return res.json({
            success: true,
            cart: {
                userId: userId,
                items: []
            }
        });
    }

    res.json({
        success: true,
        cart
    });
});


app.put("/api/cart/:userId/:productId", (req, res) => {
    const carts = JSON.parse(fs.readFileSync(cartsFile, "utf-8"));

    const userId = Number(req.params.userId);
    const productId = Number(req.params.productId);
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
            success: false,
            message: "Quantity must be a positive number"
        });
    }

    const cart = carts.find(cart => cart.userId === userId);

    if (!cart) {
        return res.status(404).json({
            success: false,
            message: "Cart not found"
        });
    }

    const item = cart.items.find(
        item => item.productId === productId
    );

    if (!item) {
        return res.status(404).json({
            success: false,
            message: "Product not found in cart"
        });
    }

    item.quantity = quantity;

    fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));

    res.json({
        success: true,
        message: "Cart quantity updated",
        cart
    });
});

app.delete("/api/cart/:userId/:productId", (req, res) => {
  const carts = JSON.parse(fs.readFileSync(cartsFile, "utf-8"));

  const userId = Number(req.params.userId);
  const productId = Number(req.params.productId);

  const cart = carts.find(cart => cart.userId === userId);

  if (!cart) {
    return res.status(404).json({
      success: false,
      message: "Cart not found"
    });
  }

  cart.items = cart.items.filter(
    item => item.productId !== productId
  );

  fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));

  res.json({
    success: true,
    message: "Product removed from cart"
  });
});



const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});