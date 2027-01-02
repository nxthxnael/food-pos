import { useState } from "react";
import { ShoppingBag, Download, Lock, Menu } from "lucide-react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

interface HeaderProps {
  businessName: string;
  onLock: () => void;
  /** Set only when the browser can install the app now. */
  onInstall?: () => void;
  navigateTo: (page: "home" | "checkout" | "transactions" | "settings") => void;
  currentPage?: string;
}

export function Header({ businessName, onLock, onInstall, navigateTo, currentPage }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const openPage: HeaderProps["navigateTo"] = (page) => {
    setMenuOpen(false);
    navigateTo(page);
  };

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <div
      className={
        mobile
          ? "flex flex-col space-y-4"
          : "hidden md:flex items-center space-x-6"
      }
    >
      <button
        onClick={() => openPage("home")}
        className={`transition-colors ${currentPage === "home" ? "text-[#FFD700]" : "text-gray-600 hover:text-[#FFD700]"}`}
      >
        Dashboard
      </button>
      <button
        onClick={() => openPage("transactions")}
        className={`transition-colors ${currentPage === "transactions" ? "text-[#FFD700]" : "text-gray-600 hover:text-[#FFD700]"}`}
      >
        Transactions
      </button>
      <button
        onClick={() => openPage("settings")}
        className={`transition-colors ${currentPage === "settings" ? "text-[#FFD700]" : "text-gray-600 hover:text-[#FFD700]"}`}
      >
        Settings
      </button>
    </div>
  );

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
              }}
            >
              <ShoppingBag className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl" style={{ color: "#333333" }}>
                {businessName}
              </h1>
              <p className="text-sm text-gray-500">Food POS</p>
            </div>
          </div>

          <NavLinks />

          <div className="flex items-center space-x-2">
            {onInstall && (
              <Button onClick={onInstall} variant="outline" className="border-gray-300">
                <Download className="w-4 h-4" />
                Install
              </Button>
            )}
            <Button
              onClick={onLock}
              variant="outline"
              className="hidden md:flex items-center space-x-2 border-gray-300 hover:border-[#FFD700] hover:text-[#FFD700]"
            >
              <Lock className="w-4 h-4" />
              <span>Lock</span>
            </Button>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="flex flex-col space-y-6 mt-8">
                  <NavLinks mobile />
                  <Button
                    onClick={onLock}
                    variant="outline"
                    className="flex items-center justify-center space-x-2 w-full"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Lock</span>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
