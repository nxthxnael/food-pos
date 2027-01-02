import { useState } from 'react';
import { Plus, Minus, ShoppingCart, ArrowRight, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import type { Product, CartItem } from '../App';

interface HomePageProps {
  products: Product[];
  cart: CartItem[];
  phoneNumber: string;
  setPhoneNumber: (phone: string) => void;
  addToCart: (product: Product, quantity: number) => void;
  updateCartItemQuantity: (productId: string, quantity: number) => void;
  navigateTo: (page: 'home' | 'checkout' | 'transactions' | 'settings') => void;
}

export function HomePage({
  products,
  cart,
  phoneNumber,
  setPhoneNumber,
  addToCart,
  updateCartItemQuantity,
  navigateTo,
}: HomePageProps) {
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  const selectedProduct = products.find(p => p.id === selectedProductId);
  const itemTotal = selectedProduct ? selectedProduct.price * quantity : 0;
  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  const validatePhoneNumber = (phone: string): boolean => {
    // Kenyan phone number validation: +254 followed by 9 digits
    const kenyanRegex = /^\+254[17]\d{8}$/;
    return kenyanRegex.test(phone);
  };

  const handlePhoneChange = (value: string) => {
    setError('');
    setPhoneNumber(value);
  };

  const handleAddToCart = () => {
    setError('');

    if (!phoneNumber) {
      setError('Please enter customer phone number');
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      setError('Invalid phone number. Please use format: +254XXXXXXXXX');
      return;
    }

    if (!selectedProduct) {
      setError('Please select a product');
      return;
    }

    if (quantity < 1 || quantity > 50) {
      setError('Quantity must be between 1 and 50');
      return;
    }

    addToCart(selectedProduct, quantity);
    setQuantity(1);
  };

  const handleProceedToCheckout = () => {
    setError('');

    if (!phoneNumber) {
      setError('Please enter customer phone number');
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      setError('Invalid phone number. Please use format: +254XXXXXXXXX');
      return;
    }

    if (cart.length === 0) {
      setError('Cart is empty. Please add items to cart first.');
      return;
    }

    navigateTo('checkout');
  };

  const incrementQuantity = () => {
    if (quantity < 50) setQuantity(quantity + 1);
  };

  const decrementQuantity = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  return (
    <>
<main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form Section */}
          <div className="lg:col-span-2">
            <Card className="border-2 border-gray-200">
              <CardHeader>
                <CardTitle style={{ color: '#333333' }}>Process New Sale</CardTitle>
                <CardDescription>Enter customer details and select products</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Phone Number Input */}
                <div className="space-y-2">
                  <Label htmlFor="phone">Customer Phone Number (M-Pesa)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+254712345678"
                    value={phoneNumber}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    className="border-gray-300"
                  />
                  <p className="text-sm text-gray-500">Format: +254XXXXXXXXX</p>
                </div>

                {/* Product Selection */}
                <div className="space-y-3">
                  <Label>Select Product</Label>
                  {products.length === 0 && (
                    <p className="text-sm text-gray-500">
                      No products yet.{' '}
                      <button type="button" className="underline" onClick={() => navigateTo('settings')}>
                        Add your first product in Settings
                      </button>
                    </p>
                  )}
                  <RadioGroup value={selectedProductId} onValueChange={setSelectedProductId}>
                    {products.map((product) => (
                      <div key={product.id} className="flex items-center space-x-2 p-4 border-2 border-gray-200 rounded-lg hover:border-[#FFD700] transition-colors">
                        <RadioGroupItem value={product.id} id={product.id} />
                        <Label htmlFor={product.id} className="flex-1 cursor-pointer">
                          <div className="flex items-center justify-between">
                            <span>{product.name}</span>
                            <span style={{ color: '#FFD700' }}>KSH {product.price}</span>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                {/* Quantity Selector */}
                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <div className="flex items-center space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={decrementQuantity}
                      disabled={quantity <= 1}
                      className="border-gray-300"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 1;
                        setQuantity(Math.min(50, Math.max(1, val)));
                      }}
                      className="w-24 text-center border-gray-300"
                      min={1}
                      max={50}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={incrementQuantity}
                      disabled={quantity >= 50}
                      className="border-gray-300"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-gray-500">Min: 1, Max: 50</p>
                </div>

                {/* Item Total */}
                <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #FFF9E6 0%, #FFFFFF 100%)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Item Total:</span>
                    <span className="text-2xl" style={{ color: '#FFD700' }}>KSH {itemTotal}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleAddToCart}
                    className="flex-1 text-white"
                    style={{ background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' }}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Add to Cart
                  </Button>
                  <Button
                    onClick={handleProceedToCheckout}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    disabled={cart.length === 0}
                  >
                    Proceed to Checkout
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-1">
            <Card className="border-2 sticky top-24" style={{ borderColor: '#FFD700' }}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span style={{ color: '#333333' }}>Cart Summary</span>
                  <Badge className="bg-[#FFD700] text-white">{cart.length} items</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cart.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-2" />
                    <p>Cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.product.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{item.product.name}</p>
                          <p className="text-sm text-gray-500">KSH {item.product.price} × {item.quantity}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <p style={{ color: '#FFD700' }}>KSH {item.product.price * item.quantity}</p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => updateCartItemQuantity(item.product.id, 0)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    <div className="pt-4 border-t-2 border-gray-200">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-lg">Total:</span>
                        <span className="text-2xl" style={{ color: '#FFD700' }}>KSH {cartTotal}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer Quick Links */}
        <footer className="mt-12 py-6 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-6 text-sm">
            <button
              onClick={() => navigateTo('transactions')}
              className="text-gray-600 hover:text-[#FFD700] transition-colors"
            >
              View Transactions
            </button>
            <span className="hidden sm:inline text-gray-300">|</span>
            <button
              onClick={() => navigateTo('settings')}
              className="text-gray-600 hover:text-[#FFD700] transition-colors"
            >
              About Us & Settings
            </button>
          </div>
        </footer>
      </main>
    </>
  );
}
