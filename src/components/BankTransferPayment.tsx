import React, { useState } from 'react';
import { Camera, Upload, Check, X, AlertCircle, FileText, Phone, MessageCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface BankTransferPaymentProps {
  amount: number;
  currency?: string;
  vendorDetails: {
    name: string;
    bankName: string;
    accountNumber: string;
    routingNumber?: string;
    accountHolderName: string;
    swiftCode?: string;
    jazzCashNumber?: string;
    easyPaisaNumber?: string;
  };
  onPaymentSubmit: (receiptData: {
    receiptFile: File;
    transactionId: string;
    transferDate: string;
    paymentMethod: string;
    notes?: string;
  }) => void;
  onCancel: () => void;
}

interface ReceiptData {
  receiptFile: File | null;
  transactionId: string;
  transferDate: string;
  paymentMethod: string;
  notes: string;
}

export default function BankTransferPayment({
  amount,
  currency = 'PKR',
  vendorDetails,
  onPaymentSubmit,
  onCancel
}: BankTransferPaymentProps) {
  const [receiptData, setReceiptData] = useState<ReceiptData>({
    receiptFile: null,
    transactionId: '',
    transferDate: '',
    paymentMethod: 'bank_transfer',
    notes: ''
  });
  
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        setErrors({...errors, receipt: 'Please upload a valid image (JPEG, PNG) or PDF file'});
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setErrors({...errors, receipt: 'File size must be less than 10MB'});
        return;
      }

      setReceiptData({...receiptData, receiptFile: file});
      setErrors({...errors, receipt: ''});
      
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!receiptData.receiptFile) {
      newErrors.receipt = 'Please upload a receipt or transfer confirmation';
    }

    if (!receiptData.transactionId.trim()) {
      newErrors.transactionId = 'Transaction ID is required';
    }

    if (!receiptData.transferDate) {
      newErrors.transferDate = 'Transfer date is required';
    }

    if (!receiptData.paymentMethod) {
      newErrors.paymentMethod = 'Please select payment method';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onPaymentSubmit({
        receiptFile: receiptData.receiptFile!,
        transactionId: receiptData.transactionId,
        transferDate: receiptData.transferDate,
        paymentMethod: receiptData.paymentMethod,
        notes: receiptData.notes
      });
    } catch (error) {
      console.error('Payment submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold mb-2">Payment - Pakistan</h1>
          <p className="text-gray-600">Complete your payment via mobile or bank transfer</p>
        </div>

        {/* Amount Card */}
        <Card className="p-4 mb-6 bg-clkdit-purple text-white">
          <div className="text-center">
            <p className="text-sm opacity-90 mb-1">Amount to Pay</p>
            <h2 className="text-3xl font-bold">{formatAmount(amount)}</h2>
          </div>
        </Card>

        {/* Payment Methods Card */}
        <Card className="p-4 mb-6">
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-clkdit-purple" />
            Payment Methods - Pakistan
          </h3>
          
          <div className="space-y-4">
            {/* Mobile Payment Options */}
            <div className="grid grid-cols-2 gap-3">
              <div 
                className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                  receiptData.paymentMethod === 'jazzcash' ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-green-50/30'
                }`}
                onClick={() => setReceiptData({...receiptData, paymentMethod: 'jazzcash'})}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm text-green-800">JazzCash</h4>
                  {receiptData.paymentMethod === 'jazzcash' && <Check className="w-4 h-4 text-green-600" />}
                </div>
                <p className="text-xs text-green-700">
                  {vendorDetails.jazzCashNumber || '03XX-XXXXXXX'}
                </p>
              </div>
              
              <div 
                className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                  receiptData.paymentMethod === 'easypaisa' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-blue-50/30'
                }`}
                onClick={() => setReceiptData({...receiptData, paymentMethod: 'easypaisa'})}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm text-blue-800">EasyPaisa</h4>
                  {receiptData.paymentMethod === 'easypaisa' && <Check className="w-4 h-4 text-blue-600" />}
                </div>
                <p className="text-xs text-blue-700">
                  {vendorDetails.easyPaisaNumber || '03XX-XXXXXXX'}
                </p>
              </div>
            </div>

            {/* Bank Transfer Option */}
            <div 
              className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                receiptData.paymentMethod === 'bank_transfer' ? 'border-clkdit-purple bg-purple-50' : 'border-gray-200 bg-gray-50'
              }`}
              onClick={() => setReceiptData({...receiptData, paymentMethod: 'bank_transfer'})}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-sm">Bank Transfer</h4>
                {receiptData.paymentMethod === 'bank_transfer' && <Check className="w-4 h-4 text-clkdit-purple" />}
              </div>
              <div className="space-y-1 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Account:</span>
                  <span className="font-mono">{vendorDetails.accountNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bank:</span>
                  <span>{vendorDetails.bankName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Title:</span>
                  <span>{vendorDetails.accountHolderName}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-orange-50 rounded-lg">
            <p className="text-sm text-orange-800 mb-2">
              <AlertCircle className="w-4 h-4 inline mr-2" />
              Payment Instructions:
            </p>
            <ul className="text-sm text-orange-800 space-y-1">
              <li>• Include booking reference in transfer description</li>
              <li>• Take clear screenshot of successful transaction</li>
              <li>• Payment verified within 2 hours (business hours)</li>
              <li>• For assistance: <MessageCircle className="w-3 h-3 inline mx-1" />WhatsApp 0300-1234567</li>
            </ul>
          </div>
        </Card>

        {/* Upload Receipt Section */}
        <Card className="p-4 mb-6">
          <h3 className="text-lg font-semibold mb-3">Upload Payment Proof</h3>
          
          {/* Payment Method Selection Error */}
          {errors.paymentMethod && (
            <p className="text-red-600 text-sm mb-3">{errors.paymentMethod}</p>
          )}
          
          {/* File Upload */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Receipt/Transfer Screenshot *
            </label>
            
            <div className={`border-2 border-dashed rounded-lg p-4 text-center ${
              errors.receipt ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}>
              {!receiptData.receiptFile ? (
                <div>
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-2">
                    Upload payment receipt or screenshot
                  </p>
                  <p className="text-xs text-gray-400 mb-3">
                    Supported: JPEG, PNG, PDF (Max 10MB)
                  </p>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="receipt-upload"
                  />
                  <label
                    htmlFor="receipt-upload"
                    className="inline-block px-4 py-2 bg-clkdit-purple text-white rounded-lg cursor-pointer hover:bg-opacity-90"
                  >
                    Choose File
                  </label>
                </div>
              ) : (
                <div>
                  <Check className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-green-700 mb-2">
                    {receiptData.receiptFile.name}
                  </p>
                  {previewUrl && (
                    <div className="mt-3 mb-3">
                      <ImageWithFallback
                        src={previewUrl}
                        alt="Receipt preview"
                        className="max-w-full h-32 object-cover rounded border mx-auto"
                      />
                    </div>
                  )}
                  <button
                    onClick={() => {
                      setReceiptData({...receiptData, receiptFile: null});
                      setPreviewUrl(null);
                    }}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Remove File
                  </button>
                </div>
              )}
            </div>
            {errors.receipt && (
              <p className="text-red-600 text-sm mt-1">{errors.receipt}</p>
            )}
          </div>

          {/* Transaction ID */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transaction ID/Reference *
            </label>
            <input
              type="text"
              value={receiptData.transactionId}
              onChange={(e) => setReceiptData({...receiptData, transactionId: e.target.value})}
              placeholder="Enter transaction reference number"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-clkdit-purple focus:border-transparent ${
                errors.transactionId ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.transactionId && (
              <p className="text-red-600 text-sm mt-1">{errors.transactionId}</p>
            )}
          </div>

          {/* Transfer Date */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transfer Date *
            </label>
            <input
              type="date"
              value={receiptData.transferDate}
              onChange={(e) => setReceiptData({...receiptData, transferDate: e.target.value})}
              max={new Date().toISOString().split('T')[0]}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-clkdit-purple focus:border-transparent ${
                errors.transferDate ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.transferDate && (
              <p className="text-red-600 text-sm mt-1">{errors.transferDate}</p>
            )}
          </div>

          {/* Notes */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={receiptData.notes}
              onChange={(e) => setReceiptData({...receiptData, notes: e.target.value})}
              placeholder="Any additional information about the transfer..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-clkdit-purple focus:border-transparent resize-none"
            />
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full clkdit-button-gradient py-3 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Submitting Payment...
              </div>
            ) : (
              'Submit Payment Proof'
            )}
          </Button>

          <Button
            onClick={onCancel}
            variant="outline"
            className="w-full py-3 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
        </div>

        {/* Security Note */}
        <div className="mt-6 p-4 bg-gray-100 rounded-lg">
          <p className="text-xs text-gray-600 text-center">
            🔒 Your payment information is secure and encrypted. CLKDIT team will verify your payment within 2 hours during business hours (9 AM - 6 PM PKT).
          </p>
        </div>
      </div>
    </div>
  );
}