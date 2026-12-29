const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateInvoicePDF = async (booking, outputPath = null) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers = [];

      doc.on('data', (buffer) => buffers.push(buffer));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        if (outputPath) {
          fs.writeFileSync(outputPath, pdfData);
        }
        resolve(pdfData);
      });

      // --- Header with Branding ---
      doc
        .rect(0, 0, doc.page.width, 100)
        .fill('#0f766e'); // Teal-700 branding

      doc
        .fillColor('#ffffff')
        .fontSize(26)
        .font('Helvetica-Bold')
        .text('WAYGOQUEST', 40, 32);

      doc
        .fontSize(10)
        .font('Helvetica')
        .text('Luxury Travel & Hotel Booking Platform', 40, 64)
        .text('support@waygoquest.com | www.waygoquest.com', 40, 78);

      doc
        .fillColor('#ffffff')
        .fontSize(18)
        .font('Helvetica-Bold')
        .text('OFFICIAL TAX INVOICE', 350, 40, { align: 'right', width: 200 });

      // --- Metadata Grid ---
      doc.y = 120;
      doc
        .fillColor('#1e293b')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('INVOICE DETAILS:', 40, 120);

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#475569')
        .text(`Invoice No: INV-${booking.bookingNumber}`, 40, 136)
        .text(`Booking Reference: ${booking.bookingNumber}`, 40, 150)
        .text(`Date of Issue: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`, 40, 164)
        .text(`Payment Status: ${booking.paymentStatus ? booking.paymentStatus.toUpperCase() : 'PAID'}`, 40, 178);

      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#1e293b')
        .text('BILLED TO (GUEST DETAILS):', 340, 120);

      const guest = booking.guestDetails || {};
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#475569')
        .text(`Name: ${guest.fullName || 'Valued Traveler'}`, 340, 136)
        .text(`Email: ${guest.email || 'N/A'}`, 340, 150)
        .text(`Phone: ${guest.phone || 'N/A'}`, 340, 164)
        .text(`Guests: ${booking.guests ? booking.guests.adults : 2} Adults, ${booking.guests ? booking.guests.children : 0} Children`, 340, 178);

      // Divider
      doc.moveTo(40, 204).lineTo(555, 204).strokeColor('#cbd5e1').lineWidth(1).stroke();

      // --- Reservation Summary Card ---
      doc
        .rect(40, 215, 515, 80)
        .fillAndStroke('#f8fafc', '#e2e8f0');

      const hotelName = booking.hotel ? booking.hotel.name : 'Luxury Stay';
      const hotelAddress = booking.hotel ? booking.hotel.address : '';
      const checkInStr = new Date(booking.checkIn).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
      const checkOutStr = new Date(booking.checkOut).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

      doc
        .fillColor('#0f766e')
        .fontSize(12)
        .font('Helvetica-Bold')
        .text(hotelName, 55, 226);

      doc
        .fontSize(9)
        .font('Helvetica')
        .fillColor('#64748b')
        .text(hotelAddress, 55, 242)
        .text(`Room Type: ${booking.roomType ? booking.roomType.name : 'Deluxe Room'} (${booking.numberOfRooms || 1} Room(s))`, 55, 256);

      doc
        .fillColor('#0f172a')
        .font('Helvetica-Bold')
        .fontSize(9)
        .text('Check-In:', 350, 226)
        .text('Check-Out:', 350, 242)
        .text('Duration:', 350, 258);

      doc
        .font('Helvetica')
        .fillColor('#334155')
        .text(checkInStr, 420, 226)
        .text(checkOutStr, 420, 242)
        .text(`${booking.nights} Night(s)`, 420, 258);

      // --- Itemized Pricing Table ---
      const tableTop = 320;
      doc
        .rect(40, tableTop, 515, 24)
        .fill('#0f766e');

      doc
        .fillColor('#ffffff')
        .fontSize(9)
        .font('Helvetica-Bold')
        .text('ITEM DESCRIPTION', 50, tableTop + 7)
        .text('RATE / NIGHT', 280, tableTop + 7)
        .text('QTY / NIGHTS', 390, tableTop + 7)
        .text('AMOUNT (INR)', 480, tableTop + 7, { align: 'right', width: 65 });

      let currentY = tableTop + 32;

      // Row 1: Room charges
      doc
        .fillColor('#1e293b')
        .font('Helvetica')
        .fontSize(9)
        .text(`${booking.roomType ? booking.roomType.name : 'Deluxe Room'} Accommodation`, 50, currentY)
        .text(`Rs. ${(booking.roomPrice || 0).toLocaleString('en-IN')}`, 280, currentY)
        .text(`${booking.numberOfRooms || 1} Room x ${booking.nights} Nights`, 390, currentY)
        .font('Helvetica-Bold')
        .text(`Rs. ${(booking.subtotal || 0).toLocaleString('en-IN')}`, 480, currentY, { align: 'right', width: 65 });

      currentY += 24;
      doc.moveTo(40, currentY).lineTo(555, currentY).strokeColor('#f1f5f9').lineWidth(1).stroke();

      currentY += 12;
      // Row 2: Taxes & Tourism Service Fee (12%)
      doc
        .font('Helvetica')
        .text('Government GST & Hospitality Service Fee (12%)', 50, currentY)
        .text('Standard', 280, currentY)
        .text('12%', 390, currentY)
        .font('Helvetica-Bold')
        .text(`Rs. ${(booking.taxesAndFees || 0).toLocaleString('en-IN')}`, 480, currentY, { align: 'right', width: 65 });

      currentY += 30;
      doc.moveTo(40, currentY).lineTo(555, currentY).strokeColor('#cbd5e1').lineWidth(1.5).stroke();

      // Total Breakdown box
      currentY += 15;
      const totalBoxY = currentY;

      doc
        .rect(340, totalBoxY, 215, 75)
        .fillAndStroke('#f0fdfa', '#0d9488');

      doc
        .fillColor('#0f766e')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Subtotal:', 355, totalBoxY + 10)
        .text(`Rs. ${(booking.subtotal || 0).toLocaleString('en-IN')}`, 460, totalBoxY + 10, { align: 'right', width: 85 })
        .text('Taxes (12%):', 355, totalBoxY + 26)
        .text(`Rs. ${(booking.taxesAndFees || 0).toLocaleString('en-IN')}`, 460, totalBoxY + 26, { align: 'right', width: 85 })
        .fontSize(12)
        .text('TOTAL PAID:', 355, totalBoxY + 46)
        .text(`Rs. ${(booking.totalAmount || 0).toLocaleString('en-IN')}`, 460, totalBoxY + 46, { align: 'right', width: 85 });

      // Transaction info on left
      doc
        .fillColor('#334155')
        .fontSize(9)
        .font('Helvetica-Bold')
        .text('Payment Transaction Record:', 40, totalBoxY + 10)
        .font('Helvetica')
        .text(`Payment Method: ${booking.paymentDetails?.method || 'Razorpay Gateway'}`, 40, totalBoxY + 26)
        .text(`Transaction ID: ${booking.paymentDetails?.paymentId || 'PAY-' + booking.bookingNumber}`, 40, totalBoxY + 40)
        .text(`Payment Mode: ${booking.paymentDetails?.isMock ? 'Mock Demonstration (Verified)' : 'Online Card/UPI'}`, 40, totalBoxY + 54);

      // Stamp badge
      doc
        .roundedRect(40, 520, 140, 34, 4)
        .lineWidth(2)
        .strokeColor(booking.paymentStatus === 'paid' ? '#16a34a' : '#d97706')
        .fillAndStroke(booking.paymentStatus === 'paid' ? '#dcfce7' : '#fef3c7', booking.paymentStatus === 'paid' ? '#16a34a' : '#d97706');

      doc
        .fillColor(booking.paymentStatus === 'paid' ? '#15803d' : '#b45309')
        .fontSize(12)
        .font('Helvetica-Bold')
        .text(booking.paymentStatus === 'paid' ? 'PAID & CONFIRMED' : 'PAYMENT PENDING', 45, 532, { width: 130, align: 'center' });

      // Terms & Footer
      doc
        .fillColor('#64748b')
        .fontSize(8)
        .font('Helvetica')
        .text('Terms & Conditions:', 40, 600)
        .text('1. Minimum stay requirement of 2 nights fulfilled for this reservation.', 40, 614)
        .text('2. Check-in starts at 14:00 PM. Please present a government photo ID upon arrival.', 40, 626)
        .text('3. Cancellation requests submitted at least 48 hours before check-in receive full refund eligibility.', 40, 638)
        .text('4. This is a computer-generated tax invoice. No signature required.', 40, 650);

      doc
        .fontSize(8)
        .fillColor('#94a3b8')
        .text('Thank you for choosing WayGoQuest! Wishing you unforgettable travels.', 40, 750, { align: 'center', width: 515 });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = {
  generateInvoicePDF,
};
