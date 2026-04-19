import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import QRCode from 'qrcode';

@Component({
  selector: 'app-phonepe-style',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './phonepe-style.component.html',
  styleUrls: ['./phonepe-style.component.css']
})
export class PhonePeStyleComponent {
  senderName = '';
  senderPhone = '';
  recipientName = '';
  recipientPhone = '';
  recipientEmail = '';
  amount = 0;

  receiptImage: string | null = null;
  qrCodeDataUrl: string | null = null;
  paymentDate = '';
  uploadedReceiptUrl = '';

  // Loading state
  isGenerating = false;
  generationTime = 0;
  private timerInterval: any;

  @ViewChild('receiptContainer', { static: false }) receiptContainer!: ElementRef;

  /** --- Payment & Receipt --- */
  async sendPayment() {
    if (!this.senderName || !this.senderPhone || !this.recipientName || !this.amount) {
      return alert('Please fill all sender, recipient, and amount details');
    }

    this.paymentDate = new Date().toLocaleString();
    alert(`₹${this.amount} sent successfully to ${this.recipientName}!`);

    // Start loader & timer
    this.isGenerating = true;
    this.generationTime = 0;
    this.timerInterval = setInterval(() => this.generationTime++, 1000);

    await this.generateReceipt();
    await this.uploadReceipt();

    // Stop loader & timer
    clearInterval(this.timerInterval);
    this.isGenerating = false;
  }

  /** --- Generate Receipt & QR --- */
  async generateReceipt() {
    const qrText = `Payment ₹${this.amount} to ${this.recipientName} (${this.recipientPhone || 'N/A'})`;
    this.qrCodeDataUrl = await QRCode.toDataURL(qrText);

    const container = this.receiptContainer.nativeElement as HTMLElement;
    const originalDisplay = container.style.display;
    container.style.display = 'block';

    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(container, { scale: 2 });
    this.receiptImage = canvas.toDataURL('image/png');

    container.style.display = originalDisplay;
  }

  /** --- Download Receipt --- */
  downloadReceipt() {
    if (!this.receiptImage) return;
    const link = document.createElement('a');
    link.href = this.receiptImage;
    link.download = `Receipt_${this.recipientName}.png`;
    link.click();
  }

  /** --- Upload Receipt to imgbb --- */
  private async uploadReceipt(): Promise<string> {
    if (this.uploadedReceiptUrl) return this.uploadedReceiptUrl;
    if (!this.receiptImage) throw new Error('Receipt not generated');

    const base64Data = this.receiptImage.replace(/^data:image\/png;base64,/, '');
    const formData = new FormData();
    formData.append('image', base64Data);

    const apiKey = '1e0cad99c2c37c8d015f45e216a9ab1c'; // Replace with your imgbb API key
    const uploadRes = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: 'POST',
      body: formData
    });

    const data = await uploadRes.json();
    this.uploadedReceiptUrl = data?.success && data?.data?.display_url ? data.data.display_url : '';
    return this.uploadedReceiptUrl;
  }

  /** --- Share WhatsApp --- */
  async shareWhatsApp() {
    if (!this.recipientPhone) return alert('Enter recipient phone first');
    if (!this.uploadedReceiptUrl) await this.uploadReceipt();

    const message = `₹${this.amount} sent to ${this.recipientName} by ${this.senderName} (${this.senderPhone}) on ${this.paymentDate}. Receipt: ${this.uploadedReceiptUrl}`;
    window.open(`https://wa.me/${this.recipientPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
  }

  /** --- Share SMS --- */
  async shareSMS() {
    if (!this.recipientPhone) return alert('Enter recipient phone first');
    if (!this.uploadedReceiptUrl) await this.uploadReceipt();

    const message = `₹${this.amount} sent to ${this.recipientName} by ${this.senderName} (${this.senderPhone}) on ${this.paymentDate}. Receipt: ${this.uploadedReceiptUrl}`;
    window.open(`sms:${this.recipientPhone}?body=${encodeURIComponent(message)}`, '_blank');
  }

  /** --- Send Email --- */
  async sendGmail() {
    if (!this.recipientEmail) return alert('Please enter recipient email');
    if (!this.receiptImage) return alert('Generate receipt first');

    const receiptUrl = await this.uploadReceipt();
    if (!receiptUrl) return alert('Receipt upload failed');

    const subject = 'Payment Receipt';
    const body = `₹${this.amount} sent to ${this.recipientName} (${this.recipientPhone})
by ${this.senderName} (${this.senderPhone})
Date: ${this.paymentDate}

🔗 Receipt Link: ${receiptUrl}`;

    const isMobile = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent);

    if (isMobile) {
      // Mobile → default mail app
      const mailtoLink = `mailto:${this.recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoLink;
    } else {
      // Desktop → Gmail web
      const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(this.recipientEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(gmailLink, '_blank');
    }
  }
}
