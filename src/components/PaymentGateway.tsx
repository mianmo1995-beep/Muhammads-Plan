import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import BankTransferPayment from './BankTransferPayment';
import { useAuth } from '../utils/supabase/auth-context';
import { api } from '../utils/api';
import * as Analytics from '../utils/google-analytics';

interface PaymentGatewayProps {
  userRole?: 'vendor' | 'client' | null;
  navigate?: (page: string) => void;
}

interface Milestone {
  name: string;
  amount: number;
  status: string;
  date: string;
}

interface NextPayment {
  amount: number;
  dueDate: string;
}

interface NextPayout {
  amount: number;
  date: string;
}

interface Transaction {
  id: number;
  vendor?: string;
  client?: string;
  service: string;
  total: number;
  paid?: number;
  received?: number;
  status: string;
  milestones: Milestone[];
  nextPayment?: NextPayment | null;
  nextPayout?: NextPayout | null;
}

export default function PaymentGateway({ userRole, navigate }: PaymentGatewayProps) {
  const { user, session } = useAuth();
  const [selectedTransaction, setSelectedTransaction] = useState<number | null>(null);
  const [showBankTransfer, setShowBankTransfer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const clientTransactions: Transaction[] = [
    {
      id: 1,
      vendor: 'Ayesha Khan Photography',
      service: 'Wedding Photography',
      total: 350000,
      paid: 175000,
      status: 'in-progress',
      milestones: [
        { name: 'Booking Confirmation', amount: 175000, status: 'paid', date: '2024-06-15' },
        { name: 'Day of Event', amount: 175000, status: 'pending', date: '2024-08-15' }
      ],
      nextPayment: { amount: 175000, dueDate: '2024-08-15' }
    },
    {
      id: 2,
      vendor: 'Rose Garden Marquee',
      service: 'Venue Rental',
      total: 500000,
      paid: 250000,
      status: 'in-progress',
      milestones: [
        { name: 'Deposit', amount: 250000, status: 'paid', date: '2024-06-01' },
        { name: 'Final Payment', amount: 250000, status: 'pending', date: '2024-08-10' }
      ],
      nextPayment: { amount: 250000, dueDate: '2024-08-10' }
    },
    {
      id: 3,
      vendor: 'Royal Catering Services',
      service: 'Wedding Catering',
      total: 225000,
      paid: 225000,
      status: 'completed',
      milestones: [
        { name: 'Deposit', amount: 112500, status: 'paid', date: '2024-05-20' },
        { name: 'Final Payment', amount: 112500, status: 'paid', date: '2024-07-15' }
      ],
      nextPayment: null
    }
  ];

  const vendorEarnings: Transaction[] = [
    {
      id: 1,
      client: 'Fatima & Ahmed Khan',
      service: 'Wedding Photography',
      total: 350000,
      received: 175000,
      status: 'in-progress',
      milestones: [
        { name: 'Booking Confirmation', amount: 175000, status: 'received', date: '2024-06-15' },
        { name: 'Day of Event', amount: 175000, status: 'pending', date: '2024-08-15' }
      ],
      nextPayout: { amount: 175000, date: '2024-08-16' }
    },
    {
      id: 2,
      client: 'Zainab & Hassan Ali',
      service: 'Engagement Session',
      total: 80000,
      received: 80000,
      status: 'completed',
      milestones: [
        { name: 'Full Payment', amount: 80000, status: 'received', date: '2024-07-01' }
      ],
      nextPayout: null
    }
  ];

  const transactions = userRole === 'vendor' ? vendorEarnings : clientTransactions;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handlePayNow = (transaction: Transaction) => {
    const paymentAmount = userRole === 'vendor' 
      ? transaction.nextPayout?.amount || 0
      : transaction.nextPayment?.amount || 0;
    
    setSelectedPayment({
      ...transaction,
      amount: paymentAmount
    });
    setShowBankTransfer(true);
    
    // Track payment initiation
    Analytics.trackPaymentInitiated(
      transaction.id.toString(), 
      paymentAmount, 
      'bank_transfer'
    );
  };

  const handlePaymentSubmit = async (receiptData: {
    receiptFile: File;
    transactionId: string;
    transferDate: string;
    notes?: string;
  }) => {
    try {
      setLoading(true);
      
      // Here you would upload the file and create the payment record
      console.log('Payment submitted:', {
        transactionId: selectedPayment?.id,
        receiptData: {
          ...receiptData,
          fileName: receiptData.receiptFile.name,
          fileSize: receiptData.receiptFile.size,
          fileType: receiptData.receiptFile.type
        }
      });

      // Track payment completion
      Analytics.trackPaymentCompleted(
        selectedPayment?.id.toString(),
        selectedPayment?.amount || 0
      );

      // Simulate upload and backend processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setShowBankTransfer(false);
      setSelectedPayment(null);
      
      // Show success message
      alert('Payment submitted successfully! We will verify your transfer and update your booking status.');
      
    } catch (error) {
      console.error('Payment submission error:', error);
      alert('Failed to submit payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (showBankTransfer && selectedPayment) {
    return (
      <BankTransferPayment
        amount={selectedPayment.amount}
        currency="PKR"
        vendorDetails={{
          name: selectedPayment.vendor || selectedPayment.client || 'CLKDIT',
          bankName: 'Habib Bank Limited (HBL)',
          accountNumber: '****1234',
          routingNumber: '002500003',
          accountHolderName: 'CLKDIT Events (Pvt) Ltd',
          swiftCode: 'HABBPKKA'
        }}
        onPaymentSubmit={handlePaymentSubmit}
        onCancel={() => {
          setShowBankTransfer(false);
          setSelectedPayment(null);
        }}
      />
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalAmount = transactions.reduce((sum, t) => sum + (t.total || 0), 0);
  const totalPaid = transactions.reduce((sum, t) => {
    if (userRole === 'vendor') {
      return sum + (t.received || 0);
    } else {
      return sum + (t.paid || 0);
    }
  }, 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1>{userRole === 'vendor' ? 'Earnings' : 'Payments'}</h1>
            <p className="text-muted-foreground">
              {userRole === 'vendor' 
                ? 'Track your income and payouts' 
                : 'Manage payments and milestones'
              }
            </p>
          </div>
          <Button variant="ghost" size="sm">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Total {userRole === 'vendor' ? 'Earnings' : 'Contracted'}</p>
            <p className="text-2xl">{formatCurrency(totalAmount)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-muted-foreground mb-1">{userRole === 'vendor' ? 'Received' : 'Paid'}</p>
            <p className="text-2xl text-green-600">{formatCurrency(totalPaid)}</p>
          </Card>
        </div>

        {/* Quick Stats */}
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="flex items-center justify-between mb-3">
            <h3>{userRole === 'vendor' ? 'This Month' : 'Upcoming Payments'}</h3>
            <Badge className="bg-blue-100 text-blue-800">
              {userRole === 'vendor' ? '+12%' : '2 due'}
            </Badge>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg">{userRole === 'vendor' ? formatCurrency(425000) : formatCurrency(425000)}</p>
              <p className="text-xs text-muted-foreground">{userRole === 'vendor' ? 'Earned' : 'Due Soon'}</p>
            </div>
            <div>
              <p className="text-lg">{userRole === 'vendor' ? '8' : '3'}</p>
              <p className="text-xs text-muted-foreground">{userRole === 'vendor' ? 'Projects' : 'Vendors'}</p>
            </div>
            <div>
              <p className="text-lg">4.9</p>
              <p className="text-xs text-muted-foreground">Avg Rating</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="p-6 space-y-4">
        {/* Payment Method */}
        {userRole === 'client' && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3>Payment Method</h3>
              <Button variant="outline" size="sm">Update</Button>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-6 bg-blue-600 rounded flex items-center justify-center">
                <span className="text-white text-xs">VISA</span>
              </div>
              <div>
                <p className="text-sm">•••• •••• •••• 4567</p>
                <p className="text-xs text-muted-foreground">Expires 12/26</p>
              </div>
            </div>
          </Card>
        )}

        {/* Transactions */}
        <div className="space-y-3">
          {transactions.map((transaction) => {
            const transactionTotal = transaction.total || 0;
            const transactionPaid = userRole === 'vendor' ? (transaction.received || 0) : (transaction.paid || 0);
            const progressValue = transactionTotal > 0 ? (transactionPaid / transactionTotal) * 100 : 0;
            
            return (
              <Card key={transaction.id} className="p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedTransaction(transaction.id)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="mb-1">
                      {userRole === 'vendor' ? transaction.client : transaction.vendor}
                    </h3>
                    <p className="text-sm text-muted-foreground">{transaction.service}</p>
                  </div>
                  <div className="text-right">
                    <p className="">{formatCurrency(transactionTotal)}</p>
                    <Badge className={getStatusColor(transaction.status)}>
                      {transaction.status.replace('-', ' ')}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex justify-between text-sm">
                    <span>{userRole === 'vendor' ? 'Received' : 'Paid'}</span>
                    <span>{formatCurrency(transactionPaid)} / {formatCurrency(transactionTotal)}</span>
                  </div>
                  <Progress 
                    value={progressValue} 
                    className="h-2" 
                  />
                </div>

                {(userRole === 'vendor' ? transaction.nextPayout : transaction.nextPayment) && (
                  <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-sm">
                        {userRole === 'vendor' ? 'Next payout' : 'Next payment'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-sm">
                          {formatCurrency(userRole === 'vendor' 
                            ? (transaction.nextPayout?.amount || 0) 
                            : (transaction.nextPayment?.amount || 0)
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {userRole === 'vendor' 
                            ? (transaction.nextPayout?.date || '') 
                            : (transaction.nextPayment?.dueDate || '')
                          }
                        </p>
                      </div>
                      {userRole === 'client' && transaction.nextPayment && (
                        <Button 
                          size="sm" 
                          className="clkdit-button-gradient"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePayNow(transaction);
                          }}
                        >
                          Pay Now
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Bank Transfer Info */}
        <Card className="p-4 bg-gray-50">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="mb-1">Secure Bank Transfer Payments</h4>
              <p className="text-sm text-muted-foreground">
                {userRole === 'vendor' 
                  ? 'Receive payments directly to your bank account. Upload your bank details in settings to get paid faster.'
                  : 'Pay vendors securely via bank transfer. Upload your transfer receipt for verification and faster processing.'
                }
              </p>
            </div>
          </div>
        </Card>

        {/* Payment Methods */}
        {userRole === 'client' && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3>Available Payment Methods</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 border rounded-lg bg-clkdit-purple/5 border-clkdit-purple/20">
                <div className="w-8 h-8 bg-clkdit-purple rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="font-medium">Bank Transfer</p>
                  <p className="text-sm text-muted-foreground">Upload receipt for verification</p>
                </div>
                <Badge className="bg-green-100 text-green-800">Recommended</Badge>
              </div>
            </div>
          </Card>
        )}

        {/* Tax Information */}
        {userRole === 'vendor' && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3>Tax Information</h3>
              <Button variant="outline" size="sm">Download 1099</Button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">YTD Earnings</p>
                <p className="">$28,750</p>
              </div>
              <div>
                <p className="text-muted-foreground">Tax ID</p>
                <p className="">***-**-1234</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}