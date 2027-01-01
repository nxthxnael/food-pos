import { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { LoginPage } from "./components/LoginPage";
import { HomePage } from "./components/HomePage";
import { CheckoutPage } from "./components/CheckoutPage";
import { TransactionsPage } from "./components/TransactionsPage";
import { SettingsPage } from "./components/SettingsPage";
import { type Backup, mergeById } from "./lib/backup";
import { load, newestFirst, save } from "./lib/db";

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

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("snax_auth") === "true",
  );
  const [currentPage, setCurrentPage] = useState<Page>(
    isAuthenticated ? "home" : "login",
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([
    { id: "1", name: "Original Roll", price: 25 },
    { id: "2", name: "Chilli Roll", price: 45 },
  ]);
  const [loading, setLoading] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    load()
      .then(({ sales, settings }) => {
        setTransactions(sales);
        if (settings.products) setProducts(settings.products);
        setLoading("ready");
      })
      .catch((error) => {
        console.error(error);
        setLoading("failed");
      });
  }, []);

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

  const addTransaction = async (transaction: Transaction) => {
    await save([transaction]);
    setTransactions((current) => [transaction, ...current]);
  };

  const updateProducts = async (newProducts: Product[]) => {
    await save([], { products: newProducts });
    setProducts(newProducts);
  };

  const restore = async (backup: Backup) => {
    const newProducts = mergeById(products, backup.products);
    await save(backup.sales, { products: newProducts });
    setProducts(newProducts);
    setTransactions(newestFirst(mergeById(transactions, backup.sales)));
  };

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
  };

  if (loading !== "ready") {
    return (
      <p role="status" className="p-8 text-center text-gray-600">
        {loading === "loading"
          ? "Loading your records..."
          : "This browser is blocking storage, so sales cannot be saved. Leave private browsing or allow site data, then reload."}
      </p>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onLogout={handleLogout} navigateTo={navigateTo} currentPage={currentPage} />
      {currentPage === "home" && (
        <HomePage
          products={products}
          cart={cart}
          phoneNumber={phoneNumber}
          setPhoneNumber={setPhoneNumber}
          addToCart={addToCart}
          updateCartItemQuantity={updateCartItemQuantity}
          navigateTo={navigateTo}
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
        />
      )}
      {currentPage === "settings" && (
        <SettingsPage
          products={products}
          updateProducts={updateProducts}
          transactions={transactions}
          restore={restore}
        />
      )}
    </div>
  );
}
