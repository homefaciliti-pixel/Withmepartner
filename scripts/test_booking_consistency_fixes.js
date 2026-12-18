const assert = require('assert');
const express = require('express');
const http = require('http');
const mysql = require('mysql2/promise');

const mockPartner = {
  id: 10383,
  user_id: 'usr_68804',
  partner_id: 'usr_68804',
  name: 'Vanshika',
  mobile_number: '9147258369',
  is_verified: 1,
  is_approved: 1,
  status: 'ACTIVE',
  photos: '[]'
};

const mockOtherPartner = {
  id: 102,
  user_id: 'usr_102',
  partner_id: 'usr_102',
  name: 'Anjali Sharma',
  mobile_number: '9876543211',
  is_verified: 1,
  is_approved: 1,
  status: 'ACTIVE',
  photos: '[]'
};

const istNowMs = Date.now() + 5.5 * 60 * 60 * 1000;
const tomorrowIst = new Date(istNowMs + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const mockRequestsTable = [
  {
    id: 89,
    request_id: 'req_b_BK327811',
    booking_id: 'BK327811',
    user_id: '1000007',
    partner_id: 'usr_68804',
    partner_name: 'Vanshika',
    sender_name: 'raja',
    customer_name: 'raja',
    activity: 'Coffee',
    date: '2026-11-26',
    time: '20:20',
    location: 'Cafe',
    price: 1,
    status: 'ACCEPTED',
    is_accepted: 1,
    is_paid: 1,
    payment_status: 'PAID',
    payment_id: 'pay_eDKgsTpQTlgsLE',
    b_is_paid: 1,
    b_payment_status: 'PAID',
    b_payment_id: null,
    resolved_sender_avatar: 'https://withmeapi-userapp.onrender.com/uploads/profile-1795683950918-87564274.jpg',
    u_name: 'raja'
  },
  {
    id: 90,
    request_id: 'req_b_BK990001',
    booking_id: 'BK990001',
    user_id: '1000007',
    partner_id: 'usr_68804',
    partner_name: 'Vanshika',
    sender_name: 'raja',
    customer_name: 'raja',
    activity: 'Dinner',
    date: tomorrowIst,
    time: '20:00',
    location: 'Jaipur',
    price: 500,
    status: 'CONFIRMED',
    is_accepted: 0,
    is_paid: 1,
    payment_status: 'PAID',
    payment_id: 'pay_FutureReq001',
    b_is_paid: null,
    b_payment_status: null,
    b_payment_id: null,
    resolved_sender_avatar: '',
    u_name: 'raja'
  },
  {
    id: 91,
    request_id: 'req_b_BK990006',
    booking_id: 'BK990006',
    user_id: '1000007',
    partner_id: 'usr_68804',
    partner_name: 'Vanshika',
    sender_name: 'raja',
    customer_name: 'raja',
    activity: 'Walk',
    date: tomorrowIst,
    time: '17:00',
    location: 'Park',
    price: 200,
    status: 'PENDING',
    is_accepted: 0,
    is_paid: 0,
    payment_status: 'PENDING',
    payment_id: null,
    b_is_paid: null,
    b_payment_status: null,
    b_payment_id: null,
    resolved_sender_avatar: '',
    u_name: 'raja'
  }
];

const mockBookingsTable = [
  {
    id: 127,
    booking_id: 'BK327811',
    request_id: 'req_b_BK327811',
    user_id: '1000007',
    partner_id: 'usr_68804',
    partner_name: 'Vanshika',
    customer_name: 'raja',
    activity: 'Coffee',
    date: '2026-11-26',
    time: '20:20',
    location: 'Cafe',
    price: 1,
    status: 'CONFIRMED',
    is_accepted: 1,
    is_paid: 1,
    payment_status: 'PAID',
    payment_id: null,
    r_payment_id: 'pay_eDKgsTpQTlgsLE',
    r_is_paid: 1,
    r_payment_status: 'PAID',
    resolved_profile_image: 'https://withmeapi-userapp.onrender.com/uploads/profile-1795683950918-87564274.jpg',
    u_name: 'raja'
  },
  {
    id: 128,
    booking_id: 'BK990002',
    request_id: 'req_b_BK990002',
    user_id: '1000007',
    partner_id: 'usr_68804',
    partner_name: 'Vanshika',
    customer_name: 'raja',
    activity: 'Movie',
    date: tomorrowIst,
    time: '19:00',
    location: 'Mall',
    price: 300,
    status: 'CONFIRMED',
    is_accepted: 1,
    is_paid: 1,
    payment_status: 'PAID',
    payment_id: 'pay_FutureBk002',
    r_payment_id: 'pay_FutureBk002',
    r_is_paid: 1,
    r_payment_status: 'PAID',
    resolved_profile_image: '',
    u_name: 'raja'
  },
  {
    id: 129,
    booking_id: 'BK990003',
    request_id: 'req_b_BK990003',
    user_id: '1000007',
    partner_id: 'usr_68804',
    partner_name: 'Vanshika',
    customer_name: 'raja',
    activity: 'Coffee',
    date: tomorrowIst,
    time: '18:00',
    location: 'Cafe',
    price: 100,
    status: 'PENDING',
    is_accepted: 0,
    is_paid: 0,
    payment_status: 'PENDING',
    payment_id: null,
    r_payment_id: null,
    r_is_paid: 0,
    r_payment_status: 'PENDING',
    resolved_profile_image: '',
    u_name: 'raja'
  }
];

const fakePool = {
  async getConnection() {
    return {
      async query() { return [[]]; },
      release() {}
    };
  },
  async query(sql, params = []) {
    const q = sql.replace(/\s+/g, ' ').trim();
    if (q.includes('FROM withme_partners')) {
      const pStr = JSON.stringify(params);
      if (pStr.includes('68804')) return [[mockPartner]];
      if (pStr.includes('102')) return [[mockOtherPartner]];
      return [[]];
    }
    if (q.includes('FROM withme_partner_requests r') && q.includes('LEFT JOIN withme_partner_bookings')) {
      return [mockRequestsTable];
    }
    if (q.includes('FROM withme_partner_bookings b') && q.includes('LEFT JOIN withme_partner_requests')) {
      return [mockBookingsTable];
    }
    if (q.startsWith('SELECT * FROM withme_partner_bookings WHERE booking_id = ?')) {
      const id = String(params[0]);
      const found = mockBookingsTable.find(b => b.booking_id === id || String(b.id) === id);
      return [found ? [found] : []];
    }
    if (q.startsWith('SELECT * FROM withme_partner_requests WHERE request_id = ?')) {
      const id = String(params[0]);
      const found = mockRequestsTable.find(r => r.request_id === id || r.booking_id === id);
      return [found ? [found] : []];
    }
    if (q.includes('FROM withme_partner_requests WHERE (request_id IS NOT NULL')) {
      const [reqId, bkId] = params;
      const found = mockRequestsTable.find(r => (reqId && r.request_id === reqId) || (bkId && r.booking_id === bkId));
      return [found ? [found] : []];
    }
    if (q.includes('FROM withme_partner_bookings WHERE booking_id = ? LIMIT 1')) {
      const found = mockBookingsTable.find(b => b.booking_id === params[0]);
      return [found ? [found] : []];
    }
    if (q.includes('FROM users WHERE id = ?')) {
      return [[{ id: 1000007, name: 'raja', profile_image: 'https://withmeapi-userapp.onrender.com/uploads/profile-1795683950918-87564274.jpg' }]];
    }
    if (q.includes('FROM withme_partner_transactions')) {
      return [[]];
    }
    if (q.startsWith('UPDATE withme_partner_bookings') && JSON.stringify(params).includes('BK990007')) {
      return [{ affectedRows: 0 }];
    }
    if (q.startsWith('UPDATE withme_partner_requests') && JSON.stringify(params).includes('BK990007')) {
      return [{ affectedRows: 0 }];
    }
    if (q.startsWith('INSERT INTO withme_partner_bookings') && JSON.stringify(params).includes('BK990007')) {
      global.__insertedBookingBK990007 = true;
      return [{ affectedRows: 1 }];
    }
    if (q.startsWith('INSERT INTO withme_partner_requests') && JSON.stringify(params).includes('BK990007')) {
      global.__insertedRequestBK990007 = true;
      return [{ affectedRows: 1 }];
    }
    if (q.startsWith('SELECT ')) {
      return [[]];
    }
    return [{ affectedRows: 1 }];
  }
};

// Mock mysql2/promise BEFORE requiring config/database or routes/partner
mysql.createPool = () => fakePool;

const { generateTokens } = require('../middleware/auth');
const partnerRoutes = require('../routes/partner');

async function runTests() {
  const app = express();
  app.use(express.json());
  app.use('/partner', partnerRoutes);

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const BASE = `http://127.0.0.1:${port}`;

  const token68804 = generateTokens('usr_68804').token;
  const token102 = generateTokens('usr_102').token;

  const results = [];
  function record(name, status, httpCode, detail) {
    results.push({ name, status, httpCode, detail });
    console.log(`${status === 'PASS' ? '✅' : '❌'} [${status}] ${name} (HTTP ${httpCode}) — ${detail}`);
  }

  try {
    // TEST 1: GET /partner/home
    const homeRes = await fetch(`${BASE}/partner/home`, { headers: { Authorization: `Bearer ${token68804}` } });
    const homeData = await homeRes.json();
    assert.strictEqual(homeRes.status, 200);
    const homeUp = homeData.data.upcoming_bookings;
    const homeNew = homeData.data.new_requests;
    assert.strictEqual(homeUp.some(b => b.booking_id === 'BK327811'), false, 'Past BK327811 must NOT be in upcoming_bookings');
    assert.strictEqual(homeUp.some(b => b.booking_id === 'BK990002'), true, 'Future BK990002 MUST be in upcoming_bookings');
    assert.strictEqual(homeNew.some(r => r.request_id === 'req_b_BK990001'), true, 'Unaccepted paid req_b_BK990001 MUST be in new_requests');
    assert.strictEqual(homeNew.some(r => r.request_id === 'req_b_BK990006'), true, 'Unaccepted unpaid req_b_BK990006 MUST also be in new_requests');
    const unpaidHomeReq = homeNew.find(r => r.request_id === 'req_b_BK990006');
    assert.strictEqual(unpaidHomeReq.is_paid, false);
    assert.strictEqual(unpaidHomeReq.payment_status, 'PENDING');
    assert.strictEqual(unpaidHomeReq.can_chat, false);
    assert.strictEqual(unpaidHomeReq.chat_status, 'LOCKED');
    const bk990002Home = homeUp.find(b => b.booking_id === 'BK990002');
    assert.strictEqual(bk990002Home.is_paid, true);
    assert.strictEqual(bk990002Home.can_chat, true);
    assert.strictEqual(bk990002Home.chat_status, 'UNLOCKED');
    assert.strictEqual(bk990002Home.payment_id, 'pay_FutureBk002');
    record('GET /partner/home (IST filter + chat unlock + new_requests)', 'PASS', homeRes.status, `upcoming=${homeUp.length}, new_requests=${homeNew.length}, can_chat=${bk990002Home.can_chat}, chat_status=${bk990002Home.chat_status}`);

    // TEST 2: GET /partner/bookings?status=Upcoming
    const upRes = await fetch(`${BASE}/partner/bookings?status=Upcoming`, { headers: { Authorization: `Bearer ${token68804}` } });
    const upData = await upRes.json();
    assert.strictEqual(upRes.status, 200);
    assert.strictEqual(upData.bookings.some(b => b.booking_id === 'BK327811'), false, 'Past BK327811 must NOT be in Upcoming');
    assert.strictEqual(upData.bookings.some(b => b.booking_id === 'BK990002'), true, 'Future CONFIRMED BK990002 MUST be in Upcoming');
    assert.strictEqual(upData.bookings[0].can_chat, true);
    assert.strictEqual(upData.bookings[0].chat_status, 'UNLOCKED');
    record('GET /partner/bookings?status=Upcoming (matches CONFIRMED & filters past IST)', 'PASS', upRes.status, `count=${upData.bookings.length}, booking_id=${upData.bookings[0].booking_id}`);

    // TEST 3: GET /partner/bookings?status=Past
    const pastRes = await fetch(`${BASE}/partner/bookings?status=Past`, { headers: { Authorization: `Bearer ${token68804}` } });
    const pastData = await pastRes.json();
    assert.strictEqual(pastRes.status, 200);
    assert.strictEqual(pastData.bookings.some(b => b.booking_id === 'BK327811'), true, 'Past BK327811 MUST appear in Past');
    const bk327811Past = pastData.bookings.find(b => b.booking_id === 'BK327811');
    assert.strictEqual(bk327811Past.is_paid, true);
    assert.strictEqual(bk327811Past.payment_id, 'pay_eDKgsTpQTlgsLE');
    assert.strictEqual(bk327811Past.can_chat, false);
    assert.strictEqual(bk327811Past.chat_status, 'EXPIRED');
    record('GET /partner/bookings?status=Past (BK327811 moved to Past, chat EXPIRED)', 'PASS', pastRes.status, `payment_id=${bk327811Past.payment_id}, chat_status=${bk327811Past.chat_status}`);

    // TEST 4: GET /partner/bookings/BK327811 (cross-table payment_id sync -> 200 OK instead of 404 BOOKING_UNPAID)
    const detRes = await fetch(`${BASE}/partner/bookings/BK327811`, { headers: { Authorization: `Bearer ${token68804}` } });
    const detData = await detRes.json();
    assert.strictEqual(detRes.status, 200);
    assert.strictEqual(detData.data.is_paid, true);
    assert.strictEqual(detData.data.payment_status, 'PAID');
    assert.strictEqual(detData.data.payment_id, 'pay_eDKgsTpQTlgsLE');
    assert.strictEqual(detData.data.can_chat, false);
    assert.strictEqual(detData.data.chat_status, 'EXPIRED');
    record('GET /partner/bookings/BK327811 (resolves linked payment_id, no 404 BOOKING_UNPAID)', 'PASS', detRes.status, `payment_id=${detData.data.payment_id}, chat_status=${detData.data.chat_status}`);

    // TEST 5: GET /partner/bookings/BK990002 (future booking -> 200 OK + can_chat: true)
    const detFutRes = await fetch(`${BASE}/partner/bookings/BK990002`, { headers: { Authorization: `Bearer ${token68804}` } });
    const detFutData = await detFutRes.json();
    assert.strictEqual(detFutRes.status, 200);
    assert.strictEqual(detFutData.data.can_chat, true);
    assert.strictEqual(detFutData.data.chat_status, 'UNLOCKED');
    record('GET /partner/bookings/BK990002 (active future booking chat UNLOCKED)', 'PASS', detFutRes.status, `can_chat=${detFutData.data.can_chat}, chat_status=${detFutData.data.chat_status}`);

    // TEST 6: GET /partner/bookings/BK990003 & GET /partner/requests/req_b_BK990006 (unpaid details MUST still be visible with is_paid=false, chat LOCKED)
    const unpaidRes = await fetch(`${BASE}/partner/bookings/BK990003`, { headers: { Authorization: `Bearer ${token68804}` } });
    const unpaidData = await unpaidRes.json();
    assert.strictEqual(unpaidRes.status, 200);
    assert.strictEqual(unpaidData.data.is_paid, false);
    assert.strictEqual(unpaidData.data.payment_status, 'PENDING');
    assert.strictEqual(unpaidData.data.can_chat, false);
    assert.strictEqual(unpaidData.data.chat_status, 'LOCKED');
    assert.strictEqual(unpaidData.data.payment_id, null);

    const unpaidReqDetRes = await fetch(`${BASE}/partner/requests/req_b_BK990006`, { headers: { Authorization: `Bearer ${token68804}` } });
    const unpaidReqDetData = await unpaidReqDetRes.json();
    assert.strictEqual(unpaidReqDetRes.status, 200);
    assert.strictEqual(unpaidReqDetData.data.is_paid, false);
    assert.strictEqual(unpaidReqDetData.data.payment_status, 'PENDING');
    assert.strictEqual(unpaidReqDetData.data.can_chat, false);
    assert.strictEqual(unpaidReqDetData.data.chat_status, 'LOCKED');
    record('GET /partner/bookings/BK990003 & /requests/req_b_BK990006 (unpaid details visible, chat LOCKED)', 'PASS', unpaidRes.status, `is_paid=${unpaidData.data.is_paid}, chat_status=${unpaidData.data.chat_status}`);

    // TEST 7: Partner isolation (usr_102 trying to access usr_68804's BK327811 -> 403 FORBIDDEN_ACCESS)
    const isoRes = await fetch(`${BASE}/partner/bookings/BK327811`, { headers: { Authorization: `Bearer ${token102}` } });
    const isoData = await isoRes.json();
    assert.strictEqual(isoRes.status, 403);
    assert.strictEqual(isoData.error_code, 'FORBIDDEN_ACCESS');
    record('Cross-partner isolation (usr_102 blocked from usr_68804 BK327811)', 'PASS', isoRes.status, `error_code=${isoData.error_code}`);

    // TEST 8: GET /partner/requests/req_b_BK327811
    const reqDetRes = await fetch(`${BASE}/partner/requests/req_b_BK327811`, { headers: { Authorization: `Bearer ${token68804}` } });
    const reqDetData = await reqDetRes.json();
    assert.strictEqual(reqDetRes.status, 200);
    assert.strictEqual(reqDetData.data.payment_id, 'pay_eDKgsTpQTlgsLE');
    assert.strictEqual(reqDetData.data.chat_status, 'EXPIRED');
    record('GET /partner/requests/req_b_BK327811 (consistent with booking details)', 'PASS', reqDetRes.status, `payment_id=${reqDetData.data.payment_id}, chat_status=${reqDetData.data.chat_status}`);

    // TEST 9: Numeric partner_id (68804 without usr_ prefix)
    const tokenNumeric = generateTokens('68804').token;
    const numRes = await fetch(`${BASE}/partner/bookings?status=Upcoming`, { headers: { Authorization: `Bearer ${tokenNumeric}` } });
    const numData = await numRes.json();
    assert.strictEqual(numRes.status, 200);
    assert.strictEqual(numData.bookings.length, 1);
    record('Partner ID mapping (numeric 68804 == usr_68804)', 'PASS', numRes.status, `bookings=${numData.bookings.length}`);

    // TEST 10: POST /partner/incoming-booking preserves payment_id and is_accepted=0
    const incBkRes = await fetch(`${BASE}/partner/incoming-booking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        booking_id: 'BK990004',
        request_id: 'req_b_BK990004',
        partner_id: 'usr_68804',
        user_id: '1000007',
        payment_id: 'pay_IncBk004',
        is_paid: true,
        payment_status: 'PAID',
        date: tomorrowIst,
        time: '21:00',
        activity: 'Coffee'
      })
    });
    const incBkData = await incBkRes.json();
    assert.strictEqual(incBkRes.status, 200);
    assert.strictEqual(incBkData.data.payment_id, 'pay_IncBk004', 'incoming-booking must preserve payment_id');
    assert.strictEqual(incBkData.data.is_accepted, 0, 'incoming-booking must start with is_accepted=0 so it appears in new_requests');
    record('POST /partner/incoming-booking (preserves payment_id & is_accepted=0)', 'PASS', incBkRes.status, `payment_id=${incBkData.data.payment_id}, is_accepted=${incBkData.data.is_accepted}`);

    // TEST 11: GET /partner/requests?status=PENDING includes CONFIRMED unaccepted paid requests
    const pendReqRes = await fetch(`${BASE}/partner/requests?status=PENDING`, { headers: { Authorization: `Bearer ${token68804}` } });
    const pendReqData = await pendReqRes.json();
    assert.strictEqual(pendReqRes.status, 200);
    assert.strictEqual(pendReqData.requests.some(r => r.request_id === 'req_b_BK990001'), true, 'Unaccepted paid request must appear in ?status=PENDING');
    record('GET /partner/requests?status=PENDING (shows unaccepted paid requests)', 'PASS', pendReqRes.status, `count=${pendReqData.requests.length}`);

    // TEST 12: POST /partner/incoming-request succeeds without ReferenceError and preserves payment_id + is_accepted=0
    const incReqRes = await fetch(`${BASE}/partner/incoming-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        request_id: 'req_b_BK990005',
        booking_id: 'BK990005',
        partner_id: 'usr_68804',
        user_id: '1000007',
        payment_id: 'pay_IncReq005',
        is_paid: true,
        payment_status: 'PAID',
        date: tomorrowIst,
        time: '19:30',
        activity: 'Dinner',
        location: 'Jaipur'
      })
    });
    const incReqData = await incReqRes.json();
    assert.strictEqual(incReqRes.status, 200);
    assert.strictEqual(incReqData.data.payment_id, 'pay_IncReq005');
    assert.strictEqual(incReqData.data.is_accepted, 0);
    assert.strictEqual(incReqData.data.interest, 'Dinner');
    assert.strictEqual(incReqData.data.location, 'Jaipur');
    record('POST /partner/incoming-request (no crash, preserves payment_id & is_accepted=0)', 'PASS', incReqRes.status, `request_id=${incReqData.data.request_id}, payment_id=${incReqData.data.payment_id}`);

    // TEST 13: POST /partner/payment-success creates missing booking & request rows when affectedRows === 0
    global.__insertedBookingBK990007 = false;
    global.__insertedRequestBK990007 = false;
    const paySuccRes = await fetch(`${BASE}/partner/payment-success`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        booking_id: 'BK990007',
        request_id: 'req_b_BK990007',
        partner_id: 'usr_68804',
        user_id: '1000007',
        paymentId: 'test_pay_BK990007',
        allow_mock: true,
        date: tomorrowIst,
        time: '20:00',
        activity: 'Coffee'
      })
    });
    const paySuccData = await paySuccRes.json();
    assert.strictEqual(paySuccRes.status, 200);
    assert.strictEqual(paySuccData.data.is_paid, true);
    assert.strictEqual(paySuccData.data.payment_id, 'test_pay_BK990007');
    assert.strictEqual(global.__insertedBookingBK990007, true, 'Missing booking row MUST be created in withme_partner_bookings on payment-success');
    assert.strictEqual(global.__insertedRequestBK990007, true, 'Missing request row MUST be created in withme_partner_requests on payment-success');
    record('POST /partner/payment-success (upserts missing booking & request rows + paymentId alias)', 'PASS', paySuccRes.status, `payment_id=${paySuccData.data.payment_id}`);

    // TEST 14: Safe-Meet Send OTP & Verify OTP (exact response contract + invalid OTP + cross-partner block)
    const sendOtpRes = await fetch(`${BASE}/partner/bookings/BK990002/safe-meet/send-otp`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token68804}` }
    });
    const sendOtpData = await sendOtpRes.json();
    assert.strictEqual(sendOtpRes.status, 200);
    assert.strictEqual(sendOtpData.status, true);
    assert.strictEqual(sendOtpData.data.booking_id, 'BK990002');

    const badOtpRes = await fetch(`${BASE}/partner/bookings/BK990002/safe-meet/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token68804}` },
      body: JSON.stringify({ booking_id: 'BK990002', otp: '9999' })
    });
    const badOtpData = await badOtpRes.json();
    assert.strictEqual(badOtpRes.status, 400);
    assert.strictEqual(badOtpData.error_code, 'INVALID_OTP');

    const crossOtpRes = await fetch(`${BASE}/partner/bookings/BK990002/safe-meet/send-otp`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token102}` }
    });
    assert.strictEqual(crossOtpRes.status, 403);

    const verifyOtpRes = await fetch(`${BASE}/partner/bookings/BK990002/safe-meet/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token68804}` },
      body: JSON.stringify({ booking_id: 'BK990002', otp: '1234' })
    });
    const verifyOtpData = await verifyOtpRes.json();
    assert.strictEqual(verifyOtpRes.status, 200);
    assert.deepStrictEqual(verifyOtpData, {
      status: true,
      message: 'Meeting completed successfully',
      data: {
        booking_id: 'BK990002',
        status: 'Complete',
        otp_verified: true
      }
    });
    record('POST /partner/bookings/:booking_id/safe-meet/send-otp & verify-otp', 'PASS', verifyOtpRes.status, `status=${verifyOtpData.data.status}, otp_verified=${verifyOtpData.data.otp_verified}`);

    console.log(`\nTOTAL: ${results.length} PASSED, 0 FAILED`);
  } catch (err) {
    console.error('❌ TEST FAILED:', err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runTests();
