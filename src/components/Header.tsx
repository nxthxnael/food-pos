import { ShoppingBag, LogOut, Menu } from "lucide-react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

interface HeaderProps {
  onLogout: () => void;
  navigateTo: (page: "home" | "checkout" | "transactions" | "settings") => void;
  currentPage?: string;
}

export function Header({ onLogout, navigateTo, currentPage }: HeaderProps) {
  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <div
      className={
        mobile
          ? "flex flex-col space-y-4"
          : "hidden md:flex items-center space-x-6"
      }
    >
      <button
        onClick={() => navigateTo("home")}
        className={`transition-colors ${currentPage === "home" ? "text-[#FFD700]" : "text-gray-600 hover:text-[#FFD700]"}`}
      >
        Dashboard
      </button>
      <button
        onClick={() => navigateTo("transactions")}
        className={`transition-colors ${currentPage === "transactions" ? "text-[#FFD700]" : "text-gray-600 hover:text-[#FFD700]"}`}
      >
        Transactions
      </button>
      <button
        onClick={() => navigateTo("settings")}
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
                Snax Delights POS
              </h1>
              <p className="text-sm text-gray-500">Point of Sale System</p>
            </div>
          </div>

          <NavLinks />

          <div className="flex items-center space-x-2">
            <Button
              onClick={onLogout}
              variant="outline"
              className="hidden md:flex items-center space-x-2 border-gray-300 hover:border-[#FFD700] hover:text-[#FFD700]"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </Button>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="flex flex-col space-y-6 mt-8">
                  <NavLinks mobile />
                  <Button
                    onClick={onLogout}
                    variant="outline"
                    className="flex items-center justify-center space-x-2 w-full"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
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
