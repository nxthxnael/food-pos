import { useState } from 'react';
import { ArrowLeft, CheckCircle, Clock, MessageSquare, Smartphone } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Separator } from './ui/separator';
import { PromptPanel } from './PromptPanel';
import type { PromptKeys } from '../lib/prompt';
import { PaymentForm } from './PaymentForm';
import type { Business } from '../lib/business';
import { newSaleId, payTo, smsRequest } from '../lib/payment';
import { calculateTotals } from '../lib/totals';
import type { CartItem, Transaction } from '../App';

interface CheckoutPageProps {
  cart: CartItem[];
  phoneNumber: string;
  business: Business;
  transactions: Transaction[];
  promptKeys?: PromptKeys;
  navigateTo: (page: 'home' | 'checkout' | 'transactions' | 'settings') => void;
  saveSale: (sale: Transaction) => Promise<void>;
  clearCart: () => void;
}

export function CheckoutPage({
  cart,
  phoneNumber,
  business,
  transactions,
  promptKeys,
  navigateTo,
  saveSale,
  clearCart,
}: CheckoutPageProps) {
  const [discount, setDiscount] = useState(0);
  // one id per checkout, so pressing a button twice cannot record the sale twice
  const [saleId] = useState(newSaleId);
  const [prompting, setPrompting] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<Transaction>();

  const { subtotal, discount: discountAmount, tax, total: grandTotal } = calculateTotals(cart, discount, business.vatPercent);
  const rounding = grandTotal - (subtotal - discountAmount + tax);

  const sale: Transaction = {
    id: saleId,
    date: new Date().toISOString(),
    phoneNumber,
    items: cart,
    total: grandTotal,
    status: 'Pending',
  };
  const canPrompt = promptKeys && phoneNumber;

  const startPrompt = async () => {
    try {
      await saveSale(sale);
      setPrompting(true);
      setSaved(sale);
    } catch {
      setError('Could not save this sale. Free some space on this device, then try again.');
    }
  };

  const finish = (page: 'home' | 'transactions') => {
    clearCart();
    navigateTo(page);
  };

  return (
    <>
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
                <p className="text-lg mt-1">{phoneNumber || 'Not given'}</p>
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
                      KSH {(item.product.price * item.quantity).toFixed(2)}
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
                {discount > 0 && (
                  <div className="flex items-center justify-between text-green-600">
                    <span>Discount ({discount}%):</span>
                    <span>- KSH {discountAmount.toFixed(2)}</span>
                  </div>
                )}
                {business.vatPercent > 0 && (
                  <div className="flex items-center justify-between text-gray-600">
                    <span>VAT ({business.vatPercent}%):</span>
                    <span>KSH {tax.toFixed(2)}</span>
                  </div>
                )}
                {Math.abs(rounding) >= 0.005 && (
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Rounding:</span>
                    <span>KSH {rounding.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex items-center justify-between text-xl">
                  <span>Grand Total:</span>
                  <span style={{ color: '#FFD700' }}>KSH {grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Payment */}
              <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-center space-y-2">
                <p className="text-gray-600">Ask the customer to pay</p>
                <p className="text-2xl">KSH {grandTotal}</p>
                <p className="text-lg">{payTo(business)}</p>
                <p className="text-gray-600">{business.name}</p>
                {phoneNumber && (
                  <Button asChild variant="outline">
                    <a href={smsRequest(business, phoneNumber, grandTotal)}>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Send request by SMS
                    </a>
                  </Button>
                )}
              </div>
              {error && (
                <p role="alert" className="text-center text-red-600">
                  {error}
                </p>
              )}
              {canPrompt && grandTotal > 0 && (
                <Button
                  onClick={startPrompt}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  <Smartphone className="w-4 h-4 mr-2" />
                  Send {promptKeys.live ? 'M-Pesa' : 'TEST'} prompt to {phoneNumber}
                </Button>
              )}
              {grandTotal > 0 ? (
                <PaymentForm
                  sale={sale}
                  sales={transactions}
                  saveSale={saveSale}
                  unpaid="Pending"
                  onSaved={setSaved}
                />
              ) : (
                <p className="text-center text-gray-500">There is nothing to pay on this order.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Closing this any way starts a new sale, because this one is already recorded */}
      <Dialog open={!!saved} onOpenChange={() => finish('home')}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{saved?.status === 'Paid' ? 'Payment recorded' : 'Saved as pending'}</DialogTitle>
            <DialogDescription>
              {saved?.status === 'Paid'
                ? `M-Pesa code ${saved.mpesaCode}`
                : 'You can close this and finish the payment later from Transactions.'}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-8">
            {saved?.status === 'Paid' ? (
              <CheckCircle className="w-20 h-20 text-green-500 mb-4" />
            ) : (
              <Clock className="w-20 h-20 text-yellow-500 mb-4" />
            )}
            <p className="text-2xl">KSH {saved?.total}</p>
            <p className="text-sm text-gray-500">{saved?.id}</p>
            {prompting && !promptKeys?.live && (
              <p role="alert" className="text-red-600">
                Test mode: no real money is paid. Switch to Live in Settings.
              </p>
            )}
          </div>
          {saved?.status === 'Pending' && canPrompt && (
            <PromptPanel
              sale={saved}
              business={business}
              keys={promptKeys}
              saveSale={saveSale}
              onPaid={setSaved}
              startNow={prompting}
            />
          )}
          <div className="flex flex-col gap-2">
            <Button
              onClick={() => finish('home')}
              className="w-full text-white"
              style={{ background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' }}
            >
              New Sale
            </Button>
            <Button onClick={() => finish('transactions')} variant="outline" className="w-full">
              View Transactions
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
