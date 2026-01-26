import { useState } from 'react';
import { ArrowLeft, CreditCard, CheckCircle, AlertCircle } from 'lucide-react';
import { Header } from './Header';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Separator } from './ui/separator';
import type { CartItem, Transaction } from '../App';

interface CheckoutPageProps {
  cart: CartItem[];
  phoneNumber: string;
  navigateTo: (page: 'home' | 'checkout' | 'transactions' | 'settings') => void;
  addTransaction: (transaction: Transaction) => void;
  clearCart: () => void;
}

export function CheckoutPage({
  cart,
  phoneNumber,
  navigateTo,
  addTransaction,
  clearCart,
}: CheckoutPageProps) {
  const [discount, setDiscount] = useState(0);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'processing' | 'success' | 'failed'>('processing');
  const [transactionId, setTransactionId] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const tax = subtotal * 0.16; // 16% VAT
  const discountAmount = subtotal * (discount / 100);
  const grandTotal = subtotal + tax - discountAmount;

  const handleInitiatePayment = () => {
    setShowPaymentModal(true);
    setPaymentStatus('processing');

    // Simulate M-Pesa STK push
    setTimeout(() => {
      // Randomly succeed or fail for demo purposes (90% success rate)
      const success = Math.random() > 0.1;
      
      if (success) {
        const txId = `TX${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        setTransactionId(txId);
        setPaymentStatus('success');

        // Create transaction record
        const transaction: Transaction = {
          id: txId,
          date: new Date().toISOString(),
          phoneNumber,
          items: cart,
          total: grandTotal,
          status: 'Paid',
        };
        addTransaction(transaction);
      } else {
        setPaymentStatus('failed');
      }
    }, 3000);
  };

  const handleNewSale = () => {
    clearCart();
    setShowPaymentModal(false);
    setDiscount(0);
    navigateTo('home');
  };

  const handleViewTransactions = () => {
    setShowPaymentModal(false);
    navigateTo('transactions');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onLogout={() => navigateTo('home')} navigateTo={navigateTo} currentPage="checkout" />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Button
            onClick={() => navigateTo('home')}
            variant="ghost"
            className="mb-6 text-gray-600 hover:text-[#FFD700]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>

          <Card className="border-2 border-gray-200">
            <CardHeader>
              <CardTitle style={{ color: '#333333' }}>Order Summary</CardTitle>
              <CardDescription>Review your order before payment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Customer Info */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <Label className="text-sm text-gray-500">Customer Phone Number</Label>
                <p className="text-lg mt-1">{phoneNumber}</p>
              </div>

              {/* Order Items */}
              <div className="space-y-3">
                <Label>Order Items</Label>
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between p-4 border-2 border-gray-200 rounded-lg">
                    <div className="flex-1">
                      <p>{item.product.name}</p>
                      <p className="text-sm text-gray-500">
                        KSH {item.product.price} × {item.quantity}
                      </p>
                    </div>
                    <p style={{ color: '#FFD700' }}>
                      KSH {item.product.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              {/* Discount Field */}
              <div className="space-y-2">
                <Label htmlFor="discount">Discount (%)</Label>
                <Input
                  id="discount"
                  type="number"
                  placeholder="0"
                  value={discount || ''}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setDiscount(Math.min(100, Math.max(0, val)));
                  }}
                  className="border-gray-300"
                  min={0}
                  max={100}
                />
              </div>

              <Separator />

              {/* Price Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>KSH {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>VAT (16%):</span>
                  <span>KSH {tax.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex items-center justify-between text-green-600">
                    <span>Discount ({discount}%):</span>
                    <span>- KSH {discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex items-center justify-between text-xl">
                  <span>Grand Total:</span>
                  <span style={{ color: '#FFD700' }}>KSH {grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button
                  onClick={() => navigateTo('home')}
                  variant="outline"
                  className="flex-1 border-gray-300"
                >
                  Edit Order
                </Button>
                <Button
                  onClick={handleInitiatePayment}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Initiate M-Pesa Payment
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Payment Modal */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="sm:max-w-md" aria-describedby="payment-description">
          <DialogHeader>
            <DialogTitle id="payment-title">
              {paymentStatus === 'processing' ? 'Processing Payment' : 
               paymentStatus === 'success' ? 'Payment Successful!' : 
               paymentStatus === 'failed' ? 'Payment Failed' : 'Payment'}
            </DialogTitle>
            <DialogDescription id="payment-description">
              {paymentStatus === 'processing' ? 'Please check your phone for M-Pesa STK push...' :
               paymentStatus === 'success' ? 'Your transaction has been completed successfully.' :
               paymentStatus === 'failed' ? 'Payment could not be processed. Please try again.' : 
               'Processing your payment...'}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center justify-center py-8">
            {paymentStatus === 'processing' && (
              <div className="w-16 h-16 border-4 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
            )}
            {paymentStatus === 'success' && (
              <>
                <CheckCircle className="w-20 h-20 text-green-500 mb-4" />
                <div className="text-center space-y-2">
                  <p className="text-sm text-gray-500">Transaction ID</p>
                  <p className="text-lg" style={{ color: '#FFD700' }}>{transactionId}</p>
                  <p className="text-2xl mt-4">KSH {grandTotal.toFixed(2)}</p>
                </div>
              </>
            )}
            {paymentStatus === 'failed' && (
              <AlertCircle className="w-20 h-20 text-red-500" />
            )}
          </div>

          {paymentStatus === 'success' && (
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleNewSale}
                className="w-full text-white"
                style={{ background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' }}
              >
                New Sale
              </Button>
              <Button
                onClick={handleViewTransactions}
                variant="outline"
                className="w-full"
              >
                View Transactions
              </Button>
            </div>
          )}

          {paymentStatus === 'failed' && (
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleInitiatePayment}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                Retry Payment
              </Button>
              <Button
                onClick={() => setShowPaymentModal(false)}
                variant="outline"
                className="w-full"
              >
                Cancel
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
