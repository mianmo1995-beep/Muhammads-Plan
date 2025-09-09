import { projectId, publicAnonKey } from './supabase/info';

export interface TwilioMessage {
  to: string;
  body: string;
  from?: string;
}

export interface TwilioResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

class TwilioService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-7e25cd44`;
  }

  /**
   * Send SMS notification via Twilio
   */
  async sendSMS(message: TwilioMessage): Promise<TwilioResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/notifications/sms`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(message)
      });

      if (!response.ok) {
        throw new Error(`SMS API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('SMS sending failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Send booking confirmation SMS
   */
  async sendBookingConfirmation(phone: string, bookingDetails: {
    vendorName: string;
    serviceName: string;
    eventDate: string;
    bookingId: string;
  }): Promise<TwilioResponse> {
    const message = `Hi! Your booking with ${bookingDetails.vendorName} for ${bookingDetails.serviceName} on ${bookingDetails.eventDate} has been confirmed. Booking ID: ${bookingDetails.bookingId}. Visit CLKDIT app for details.`;
    
    return this.sendSMS({
      to: phone,
      body: message
    });
  }

  /**
   * Send booking update SMS
   */
  async sendBookingUpdate(phone: string, status: string, bookingId: string): Promise<TwilioResponse> {
    const statusMessages = {
      confirmed: 'Your booking has been confirmed!',
      cancelled: 'Your booking has been cancelled.',
      completed: 'Your booking is complete. Please leave a review!',
      updated: 'Your booking details have been updated.'
    };

    const message = `CLKDIT Update: ${statusMessages[status as keyof typeof statusMessages] || 'Your booking status has changed.'} Booking ID: ${bookingId}`;
    
    return this.sendSMS({
      to: phone,
      body: message
    });
  }

  /**
   * Send payment reminder SMS
   */
  async sendPaymentReminder(phone: string, amount: number, dueDate: string): Promise<TwilioResponse> {
    const message = `Payment Reminder: Your payment of $${amount} is due on ${dueDate}. Please upload your bank transfer receipt in the CLKDIT app.`;
    
    return this.sendSMS({
      to: phone,
      body: message
    });
  }

  /**
   * Send vendor notification SMS
   */
  async sendVendorNotification(phone: string, message: string): Promise<TwilioResponse> {
    return this.sendSMS({
      to: phone,
      body: `CLKDIT Vendor: ${message}`
    });
  }
}

export const twilioService = new TwilioService();