import { useState } from 'react';
import { Search, Download, Calendar, Phone, Filter } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { PromptPanel } from './PromptPanel';
import type { Business } from '../lib/business';
import type { PromptKeys } from '../lib/prompt';
import { PaymentForm } from './PaymentForm';
import { toCsv } from '../lib/csv';
import { download, localDay } from '../lib/download';
import type { Transaction } from '../App';

interface TransactionsPageProps {
  transactions: Transaction[];
  business: Business;
  promptKeys?: PromptKeys;
  saveSale: (sale: Transaction) => Promise<void>;
}

// older versions marked every sale as paid without asking for a code
const needsPayment = (sale: Transaction) => sale.status !== 'Paid' || !sale.mpesaCode;

export function TransactionsPage({
  transactions,
  business,
  promptKeys,
  saveSale,
}: TransactionsPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [toPay, setToPay] = useState<Transaction>();
  const [dateFilter, setDateFilter] = useState('');
  const [shownCount, setShownCount] = useState(50);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = 
      transaction.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.mpesaCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.items.some(item => 
        item.product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;

    const matchesDate = !dateFilter || localDay(transaction.date) === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });
  // drawing thousands of rows freezes a phone
  const shownTransactions = filteredTransactions.slice(0, shownCount);

  const handleExportCSV = () => {
    const csvContent = toCsv([
      ['Transaction ID', 'Date', 'Phone Number', 'Products', 'Total', 'Status', 'M-Pesa Code'],
      ...filteredTransactions.map(t => [
        t.id,
        new Date(t.date).toLocaleString(),
        t.phoneNumber,
        t.items.map(i => `${i.product.name} (${i.quantity})`).join('; '),
        t.total.toFixed(2),
        t.status,
        t.mpesaCode ?? '',
      ])
    ]);

    // the leading mark makes excel read utf-8
    download(`transactions-${localDay(new Date())}.csv`, 'text/csv', '\uFEFF', csvContent);
  };

  const getStatusColor = (status: Transaction['status']) => {
    switch (status) {
      case 'Paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const payByHand = (sale: Transaction) => (
    <PaymentForm
      sale={sale}
      sales={transactions}
      saveSale={saveSale}
      unpaid="Failed"
      onSaved={() => setToPay(undefined)}
    />
  );

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <Card className="border-2 border-gray-200">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle style={{ color: '#333333' }}>Transaction History</CardTitle>
                <CardDescription>View and manage all sales transactions</CardDescription>
              </div>
              <Button
                onClick={handleExportCSV}
                className="text-white"
                style={{ background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' }}
                disabled={filteredTransactions.length === 0}
              >
                <Download className="w-4 h-4 mr-2" />
                Download CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by phone, ID, or product..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-gray-300"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="border-gray-300">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <Input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="pl-10 border-gray-300"
                />
              </div>
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing {shownTransactions.length} of {filteredTransactions.length} matches from {transactions.length} transactions
              </p>
              {(searchTerm || statusFilter !== 'all' || dateFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                    setDateFilter('');
                  }}
                  className="text-gray-500 hover:text-[#FFD700]"
                >
                  Clear Filters
                </Button>
              )}
            </div>

            {/* Transactions Table - Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-400">
                        No transactions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    shownTransactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="font-mono text-sm">{transaction.id}</TableCell>
                        <TableCell>
                          {new Date(transaction.date).toLocaleString('en-KE', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Phone className="w-3 h-3 mr-2 text-gray-400" />
                            {transaction.phoneNumber || 'No phone'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {transaction.items.map((item, idx) => (
                              <div key={idx} className="text-sm">
                                {item.product.name} × {item.quantity}
                              </div>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell style={{ color: '#FFD700' }}>
                          KSH {transaction.total.toFixed(2)}
                        </TableCell>
                        <TableCell className="space-y-2">
                          <Badge className={getStatusColor(transaction.status)}>
                            {transaction.status}
                          </Badge>
                          {transaction.mpesaCode && (
                            <div className="font-mono text-sm">{transaction.mpesaCode}</div>
                          )}
                          {needsPayment(transaction) && (
                            <Button variant="outline" size="sm" onClick={() => setToPay(transaction)}>
                              Record payment
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Transactions Cards - Mobile */}
            <div className="md:hidden space-y-4">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  No transactions found
                </div>
              ) : (
                shownTransactions.map((transaction) => (
                  <Card key={transaction.id} className="border-2 border-gray-200">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm text-gray-500">{transaction.id}</span>
                        <Badge className={getStatusColor(transaction.status)}>
                          {transaction.status}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          {new Date(transaction.date).toLocaleString('en-KE', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </div>
                        <div className="flex items-center text-gray-600">
                          <Phone className="w-4 h-4 mr-2" />
                          {transaction.phoneNumber || 'No phone'}
                        </div>
                      </div>
                      <div className="pt-2 border-t border-gray-200">
                        {transaction.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-sm py-1">
                            <span>{item.product.name} × {item.quantity}</span>
                            <span className="text-gray-500">KSH {(item.product.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t-2 border-gray-200">
                        <span>Total:</span>
                        <span className="text-xl" style={{ color: '#FFD700' }}>
                          KSH {transaction.total.toFixed(2)}
                        </span>
                      </div>
                      {transaction.mpesaCode && (
                        <p className="font-mono text-sm">{transaction.mpesaCode}</p>
                      )}
                      {needsPayment(transaction) && (
                        <Button variant="outline" size="sm" onClick={() => setToPay(transaction)}>
                          Record payment
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
            {shownTransactions.length < filteredTransactions.length && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShownCount(shownCount + 50)}
              >
                Show more
              </Button>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={!!toPay} onOpenChange={() => setToPay(undefined)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
            <DialogDescription>
              KSH {toPay?.total} for sale {toPay?.id}
            </DialogDescription>
          </DialogHeader>
          {toPay &&
            (promptKeys && toPay.phoneNumber && toPay.status !== 'Paid' ? (
              <PromptPanel
                sale={toPay}
                business={business}
                keys={promptKeys}
                saveSale={saveSale}
                onPaid={() => setToPay(undefined)}
              >
                {payByHand}
              </PromptPanel>
            ) : (
              payByHand(toPay)
            ))}
        </DialogContent>
      </Dialog>
    </>
  );
}
