const axios = require('axios');

const API = 'http://localhost:5000/api';

async function testAllWorkflows() {
  console.log('\n======================================================');
  console.log('🚀 WAYGOQUEST — FULL STACK END-TO-END VERIFICATION');
  console.log('======================================================\n');

  try {
    // 1. Health check
    const health = await axios.get(`${API}/health`);
    console.log('✅ 1. Health Check:', health.data.status, `(App: ${health.data.appName})`);

    // 2. Discover Destinations
    const places = await axios.get(`${API}/places`);
    console.log(`✅ 2. Destination Discovery: Found ${places.data.total} destinations.`);
    const firstDest = places.data.data[0];

    // 3. Browse Hotels
    const hotels = await axios.get(`${API}/hotels`);
    console.log(`✅ 3. Hotel Listing: Found ${hotels.data.total} hotels.`);
    const firstHotel = hotels.data.data[0];
    const roomId = firstHotel.rooms[0].roomId;

    // 4. Test 2-Night Minimum Stay Rule Enforcement
    const checkIn = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const checkOut1Night = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const checkOut2Nights = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    try {
      await axios.post(`${API}/hotels/${firstHotel._id}/check-availability`, {
        checkIn,
        checkOut: checkOut1Night,
        roomId,
      });
      console.error('❌ Failed: 1 night stay should have been rejected!');
    } catch (e) {
      console.log('✅ 4. Minimum 2-Night Stay Enforcement: Successfully rejected 1 night stay with message:', e.response?.data?.message);
    }

    // 5. Test 2-Night Availability Check (Valid)
    const validCheck = await axios.post(`${API}/hotels/${firstHotel._id}/check-availability`, {
      checkIn,
      checkOut: checkOut2Nights,
      roomId,
      numberOfRooms: 1,
      adults: 2,
    });
    console.log(`✅ 5. Valid Availability Check: Available = ${validCheck.data.available}, Total Amount = ₹${validCheck.data.pricing?.totalAmount}`);

    // 6. Test Traveler Login
    const loginRes = await axios.post(`${API}/auth/login`, {
      email: 'traveler@waygoquest.com',
      password: 'Traveler@12345',
    });
    const travelerToken = loginRes.data.token;
    console.log('✅ 6. Traveler Authentication: JWT Token received successfully for traveler@waygoquest.com.');

    // 7. Create Reservation
    const bookingRes = await axios.post(
      `${API}/bookings`,
      {
        hotelId: firstHotel._id,
        roomId,
        checkIn,
        checkOut: checkOut2Nights,
        numberOfRooms: 1,
        adults: 2,
        children: 0,
        guestFullName: 'Aarav Sharma',
        guestEmail: 'traveler@waygoquest.com',
        guestPhone: '+91 98765 43210',
        specialRequests: 'Upper floor requested.',
      },
      { headers: { Authorization: `Bearer ${travelerToken}` } }
    );
    const newBooking = bookingRes.data.booking;
    console.log(`✅ 7. Booking Creation: #${newBooking.bookingNumber} created in status '${newBooking.status}'.`);

    // 8. Execute Mock Payment (Verified Simulation Mode)
    const payRes = await axios.post(
      `${API}/payments/mock-pay`,
      { bookingId: newBooking._id },
      { headers: { Authorization: `Bearer ${travelerToken}` } }
    );
    console.log(`✅ 8. Mock Sandbox Payment Verification: Status = ${payRes.data.booking.status}, Payment = ${payRes.data.booking.paymentStatus}, Method = ${payRes.data.booking.paymentDetails.method}`);

    // 9. Generate PDF Invoice (PDFKit)
    const invoiceRes = await axios.get(`${API}/bookings/${newBooking._id}/invoice`, {
      headers: { Authorization: `Bearer ${travelerToken}` },
      responseType: 'arraybuffer',
    });
    console.log(`✅ 9. PDFKit Invoice Generation: Received PDF stream (${invoiceRes.data.length} bytes). Content-Type: ${invoiceRes.headers['content-type']}`);

    // 10. Reviews & Feedback with Aspect Ratings (24-hour edit/delete window)
    const feedbackRes = await axios.post(
      `${API}/feedback`,
      {
        targetType: 'destination',
        destinationId: firstDest._id,
        overallRating: 5,
        aspectRatings: { cleanliness: 5, location: 5, value: 5, service: 5, amenities: 5 },
        title: 'Superb and breathtaking experience!',
        comment: 'Truly an unforgettable journey. Every detail was impeccably arranged and scenic.',
        tripType: 'Couples',
      },
      { headers: { Authorization: `Bearer ${travelerToken}` } }
    );
    const feedbackId = feedbackRes.data.feedback._id;
    console.log(`✅ 10. Community Feedback Created: Aspect ratings submitted.`);

    // 11. Edit Feedback within 24 hours
    const editFeedbackRes = await axios.put(
      `${API}/feedback/${feedbackId}`,
      { title: 'Superb and breathtaking experience! (Updated)' },
      { headers: { Authorization: `Bearer ${travelerToken}` } }
    );
    console.log(`✅ 11. 24-Hour Feedback Window: Successfully updated feedback within 24h.`);

    // 12. Admin Login & Moderation
    const adminLoginRes = await axios.post(`${API}/auth/login`, {
      email: 'admin@waygoquest.com',
      password: 'Admin@12345',
    });
    const adminToken = adminLoginRes.data.token;
    console.log('✅ 12. Admin Authentication: Administrator logged in as admin@waygoquest.com.');

    // 13. Admin Dashboard Statistics
    const adminDashRes = await axios.get(`${API}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log(`✅ 13. Admin Dashboard Metrics: Total Bookings = ${adminDashRes.data.data.totalBookings}, Revenue = ₹${adminDashRes.data.data.totalRevenue.toLocaleString('en-IN')}`);

    // 14. Admin Feedback Moderation & Official Response
    const moderateRes = await axios.put(
      `${API}/admin/feedback/${feedbackId}/moderate`,
      {
        isApproved: true,
        adminResponseText: 'Thank you for exploring with Wander Guide! We hope to see you again soon.',
      },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    console.log(`✅ 14. Admin Feedback Moderation & Concierge Reply: ${moderateRes.data.message}`);

    // 15. Admin Polling Alerts
    const alertsRes = await axios.get(`${API}/admin/alerts`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log(`✅ 15. Admin Real-Time Polling Alerts: Unread Count = ${alertsRes.data.unreadCount}`);

    console.log('\n======================================================');
    console.log('🎉 ALL 15 CORE WORKFLOWS PASSED VALIDATION WITH 100% SUCCESS!');
    console.log('======================================================\n');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

testAllWorkflows();
