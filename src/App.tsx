import { useState, useEffect } from "react";
import { LoginPage } from "./components/LoginPage";
import { HomePage } from "./components/HomePage";
import { CheckoutPage } from "./components/CheckoutPage";
import { TransactionsPage } from "./components/TransactionsPage";
import { SettingsPage } from "./components/SettingsPage";

export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: string;
  date: string;
  phoneNumber: string;
  items: CartItem[];
  total: number;
  status: "Paid" | "Pending" | "Failed";
}

type Page = "login" | "home" | "checkout" | "transactions" | "settings";

function load<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key);
  if (!saved) return fallback;
  try {
    return JSON.parse(saved);
  } catch {
    // keep the unreadable copy, because the next save overwrites this key
    localStorage.setItem(`${key}_unreadable`, saved);
    return fallback;
  }
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("snax_auth") === "true",
  );
  const [currentPage, setCurrentPage] = useState<Page>(
    isAuthenticated ? "home" : "login",
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    load("snax_transactions", []),
  );
  const [products, setProducts] = useState<Product[]>(() =>
    load("snax_products", [
      { id: "1", name: "Original Roll", price: 25 },
      { id: "2", name: "Chilli Roll", price: 45 },
    ]),
  );

  // Save to localStorage whenever something changes
  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem("snax_transactions", JSON.stringify(transactions));
      localStorage.setItem("snax_products", JSON.stringify(products));
      localStorage.setItem("snax_auth", "true");
    }
  }, [transactions, products, isAuthenticated]);

  const handleLogin = (username: string, password: string) => {
    // Simple authentication (in production, this would be server-side)
    if (username === "admin" && password === "admin123") {
      setIsAuthenticated(true);
      localStorage.setItem("snax_auth", "true");
      setCurrentPage("home");
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("snax_auth");
    setCurrentPage("login");
    setCart([]);
    setPhoneNumber("");
  };

  const addToCart = (product: Product, quantity: number) => {
    const existingItem = cart.find((item) => item.product.id === product.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        ),
      );
    } else {
      setCart([...cart, { product, quantity }]);
    }
  };

  const updateCartItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(cart.filter((item) => item.product.id !== productId));
    } else {
      setCart(
        cart.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item,
        ),
      );
    }
  };

  const clearCart = () => {
    setCart([]);
    setPhoneNumber("");
  };

  const addTransaction = (transaction: Transaction) => {
    setTransactions([transaction, ...transactions]);
  };

  const updateProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
  };

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <>
      {currentPage === "home" && (
        <HomePage
          products={products}
          cart={cart}
          phoneNumber={phoneNumber}
          setPhoneNumber={setPhoneNumber}
          addToCart={addToCart}
          updateCartItemQuantity={updateCartItemQuantity}
          navigateTo={navigateTo}
          onLogout={handleLogout}
        />
      )}
      {currentPage === "checkout" && (
        <CheckoutPage
          cart={cart}
          phoneNumber={phoneNumber}
          navigateTo={navigateTo}
          addTransaction={addTransaction}
          clearCart={clearCart}
        />
      )}
      {currentPage === "transactions" && (
        <TransactionsPage
          transactions={transactions}
          navigateTo={navigateTo}
          onLogout={handleLogout}
        />
      )}
      {currentPage === "settings" && (
        <SettingsPage
          products={products}
          updateProducts={updateProducts}
          navigateTo={navigateTo}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
