const nodemailer = require('nodemailer');

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

async function sendBookingConfirmationEmail(booking) {
  const transporter = getTransporter();
  const subject = `TurfPlay Booking Confirmed — ${booking.bookingId}`;
  const html = `
    <div style="font-family:Poppins,Arial,sans-serif;background:#020d0a;color:#ffffff;padding:28px;border-radius:14px;">
      <h2 style="color:#00e676;margin-bottom:8px;">TurfPlay Booking Confirmed</h2>
      <p style="color:#b7c9c0;">Hi ${booking.customerName}, your football turf slot is locked in!</p>
      <div style="background:#041b13;border:1px solid rgba(125,255,190,0.2);padding:16px;border-radius:10px;margin:18px 0;">
        <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
        <p><strong>Date:</strong> ${booking.date}</p>
        <p><strong>Kickoff Time:</strong> ${booking.startSlot} (${booking.duration} hr)</p>
        <p><strong>Plan:</strong> ${booking.planName}</p>
        <p><strong>Total Paid:</strong> ₹${Number(booking.totalAmount).toLocaleString('en-IN')}</p>
      </div>
      <p style="color:#7f9a8d;font-size:13px;">Please arrive 10 minutes before kickoff. Wear turf shoes (TF) or flat rubber soles.</p>
    </div>
  `;

  if (!transporter) {
    console.log(`[Email] SMTP not configured — Confirmation summary prepared for ${booking.email} (${booking.bookingId})`);
    return { sent: false, previewOnly: true };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'TurfPlay <bookings@turfplay.local>',
      to: booking.email,
      subject,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error('[Email] Failed to send confirmation:', err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = { sendBookingConfirmationEmail };
