import { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { SetupPage } from "./components/SetupPage";
import { UnlockPage } from "./components/UnlockPage";
import { HomePage } from "./components/HomePage";
import { CheckoutPage } from "./components/CheckoutPage";
import { TransactionsPage } from "./components/TransactionsPage";
import { SettingsPage } from "./components/SettingsPage";
import { type Backup, mergeById, salesToRestore } from "./lib/backup";
import type { Business } from "./lib/business";
import { load, newestFirst, onOtherWindowSave, save } from "./lib/db";
import { checkPin, createPin, type Pin } from "./lib/pin";
import { type PromptKeys, relayUrl } from "./lib/prompt";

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
  mpesaCode?: string;
  /** Set while a prompt may still be paid. */
  promptId?: string;
}

// chromium only, so typescript does not know it
type InstallPrompt = Event & { prompt: () => Promise<unknown> };

type Page = "home" | "checkout" | "transactions" | "settings";

export default function App() {
  // a reload in the same tab stays unlocked, a new tab or window asks for the pin
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem("unlocked") === "true");
  const [business, setBusiness] = useState<Business>();
  const [pin, setPin] = useState<Pin>();
  const [promptKeys, setPromptKeys] = useState<PromptKeys>();
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt>();
  const [oldRecordsMoved, setOldRecordsMoved] = useState(true);
  const [loading, setLoading] = useState<"loading" | "ready" | "failed">("loading");

  /** Also gives the cart the new prices, and drops deleted products from it. */
  const showProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
    setCart((current) =>
      current.flatMap((item) => {
        const product = newProducts.find((p) => p.id === item.product.id);
        return product ? [{ ...item, product }] : [];
      }),
    );
  };

  useEffect(() => {
    const loadRecords = () =>
      load()
        .then(({ sales, settings, oldRecordsMoved }) => {
          setTransactions(sales);
          showProducts(settings.products ?? []);
          setBusiness(settings.business);
          setPin(settings.pin);
          setPromptKeys(settings.promptKeys);
          setOldRecordsMoved(oldRecordsMoved);
          setLoading("ready");
        })
        .catch((error) => {
          console.error(error);
          setLoading("failed");
        });
    loadRecords();
    onOtherWindowSave(loadRecords);
  }, []);

  useEffect(() => {
    const keepPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    };
    const forgetPrompt = () => setInstallPrompt(undefined);
    window.addEventListener("beforeinstallprompt", keepPrompt);
    window.addEventListener("appinstalled", forgetPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", keepPrompt);
      window.removeEventListener("appinstalled", forgetPrompt);
    };
  }, []);

  const install = async () => {
    await installPrompt?.prompt();
    setInstallPrompt(undefined); // the browser allows each prompt to be shown once
  };

  const unlock = () => {
    sessionStorage.setItem("unlocked", "true");
    setUnlocked(true);
  };

  const handleUnlock = async (typed: string) => {
    const correct = pin !== undefined && (await checkPin(typed, pin));
    if (correct) unlock();
    return correct;
  };

  const handleLock = () => {
    sessionStorage.removeItem("unlocked");
    setUnlocked(false);
    setCurrentPage("home");
    clearCart();
  };

  const saveBusiness = async (newBusiness: Business, typedPin?: string) => {
    const newPin = typedPin ? await createPin(typedPin) : pin;
    await save([], { business: newBusiness, pin: newPin });
    setBusiness(newBusiness);
    setPin(newPin);
    unlock();
    // asks the browser not to clear the records when space runs low
    navigator.storage?.persist?.();
  };

  const savePromptKeys = async (keys?: PromptKeys) => {
    await save([], { promptKeys: keys });
    setPromptKeys(keys);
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

  const saveSale = async (sale: Transaction) => {
    const stored = await save([sale]);
    setTransactions((current) => newestFirst(mergeById(current, stored)));
  };

  const updateProducts = async (newProducts: Product[]) => {
    await save([], { products: newProducts });
    showProducts(newProducts);
  };

  const restore = async (backup: Backup) => {
    const newProducts = mergeById(backup.products, products);
    const newSales = salesToRestore(transactions, backup.sales);
    const stored = await save(newSales, {
      products: newProducts,
      ...(backup.business && { business: backup.business }),
    });
    setProducts(newProducts);
    setBusiness(backup.business ?? business);
    setTransactions((current) => newestFirst(mergeById(current, stored)));
  };

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
  };

  if (!window.isSecureContext) {
    return (
      <p role="alert" className="p-8 text-center text-gray-600">
        Open this app with an https:// address. Browsers block the PIN and offline use without it.
      </p>
    );
  }

  if (loading !== "ready") {
    return (
      <p role="status" className="p-8 text-center text-gray-600">
        {loading === "loading"
          ? "Loading your records..."
          : "This browser is blocking storage, so sales cannot be saved. Leave private browsing or allow site data, then reload."}
      </p>
    );
  }

  if (!business || !pin) {
    return <SetupPage business={business} onSave={saveBusiness} restore={restore} />;
  }

  if (!unlocked) {
    return <UnlockPage businessName={business.name} onUnlock={handleUnlock} />;
  }

  const usableKeys = relayUrl ? promptKeys : undefined;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        businessName={business.name}
        onLock={handleLock}
        onInstall={installPrompt && install}
        navigateTo={navigateTo}
        currentPage={currentPage}
      />
      {!oldRecordsMoved && (
        <p role="alert" className="p-4 text-center text-red-600">
          Some records from an older version could not be read. They are not shown here or in
          backups, but they are still on this device.
        </p>
      )}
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
          business={business}
          transactions={transactions}
          promptKeys={usableKeys}
          navigateTo={navigateTo}
          saveSale={saveSale}
          clearCart={clearCart}
        />
      )}
      {currentPage === "transactions" && (
        <TransactionsPage
          transactions={transactions}
          business={business}
          promptKeys={usableKeys}
          saveSale={saveSale}
        />
      )}
      {currentPage === "settings" && (
        <SettingsPage
          products={products}
          updateProducts={updateProducts}
          transactions={transactions}
          business={business}
          saveBusiness={saveBusiness}
          promptKeys={promptKeys}
          savePromptKeys={savePromptKeys}
          restore={restore}
        />
      )}
    </div>
  );
}
