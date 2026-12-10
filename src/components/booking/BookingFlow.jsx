'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Users,
  CreditCard,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Search,
  Loader2,
  Printer,
} from 'lucide-react';
import { apiClient } from '@/services/apiClient';
import { DEFAULT_SITE_CONTENT, generateTimeSlots } from '@/lib/defaultSiteData';
import styles from './booking.module.css';

function getTodayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BookingFlow() {
  const searchParams = useSearchParams();
  const initialDate = searchParams.get('date') || getTodayISO();
  const initialSlot = searchParams.get('slot') || '';
  const initialDuration = searchParams.get('duration') || '1';
  const initialPlan = searchParams.get('plan') || 'team';

  const [step, setStep] = useState(1);
  const [plans, setPlans] = useState(DEFAULT_SITE_CONTENT.pricingPlans);
  const [date, setDate] = useState(initialDate);
  const [duration, setDuration] = useState(Number(initialDuration) || 1);
  const [planId, setPlanId] = useState(initialPlan);
  const [selectedSlot, setSelectedSlot] = useState(initialSlot);
  const [slots, setSlots] = useState(() => generateTimeSlots(6, 23).map((s) => ({ ...s, available: true })));
  const [dayType, setDayType] = useState('weekday');
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [playersCount, setPlayersCount] = useState(12);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [demoModal, setDemoModal] = useState(null); // { booking, order }
  const [resultScreen, setResultScreen] = useState(null); // { status: 'success' | 'failed', booking, message }

  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    apiClient
      .getSiteContent()
      .then((res) => {
        if (res?.content?.pricingPlans?.length) {
          setPlans(res.content.pricingPlans);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function fetchAvailability() {
      setLoadingSlots(true);
      setError('');
      try {
        const res = await apiClient.getAvailability(date, duration, planId);
        if (!cancelled) {
          setSlots(res.slots || []);
          setDayType(res.dayType || 'weekday');
          const firstOpen = (res.slots || []).find((s) => s.available);
          setSelectedSlot((prev) => {
            if (prev && (res.slots || []).some((s) => s.value === prev && s.available)) {
              return prev;
            }
            return firstOpen ? firstOpen.value : '';
          });
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load slot availability');
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }
    fetchAvailability();
    return () => {
      cancelled = true;
    };
  }, [date, duration, planId]);

  const activePlan = useMemo(
    () => plans.find((p) => p.id === planId) || plans[0],
    [plans, planId]
  );

  const activeSlotObj = useMemo(
    () => slots.find((s) => s.value === selectedSlot),
    [slots, selectedSlot]
  );

  const hourlyPrice = useMemo(() => {
    if (activeSlotObj?.hourlyRate) return activeSlotObj.hourlyRate;
    return dayType === 'weekend'
      ? Number(activePlan?.weekendPrice ?? 1800)
      : Number(activePlan?.weekdayPrice ?? 1500);
  }, [activeSlotObj, activePlan, dayType]);

  const totalAmount = useMemo(() => {
    if (activeSlotObj?.totalAmount) return activeSlotObj.totalAmount;
    return hourlyPrice * duration;
  }, [activeSlotObj, hourlyPrice, duration]);

  const handleContinueToDetails = () => {
    setError('');
    if (!selectedSlot || !activeSlotObj?.available) {
      setError('Please select an available kickoff time slot.');
      return;
    }
    setStep(2);
  };

  const handleCreateOrderAndPay = async (e) => {
    e.preventDefault();
    setError('');
    if (customerName.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[0-9+\-\s]{8,16}$/.test(mobile.trim())) return setError('Please enter a valid 10-digit mobile number.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email address.');

    setSubmitting(true);
    try {
      const { booking, order } = await apiClient.createBookingOrder({
        date,
        startSlot: selectedSlot,
        duration,
        planId,
        customerName: customerName.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        playersCount: Number(playersCount),
      });

      if (order.demoMode) {
        setDemoModal({ booking, order });
        setSubmitting(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError('Unable to load Razorpay checkout SDK. Please check your connection.');
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'TurfPlay',
        description: `${booking.planName} • ${booking.date} (${booking.startSlot})`,
        order_id: order.id,
        prefill: {
          name: booking.customerName,
          email: booking.email,
          contact: booking.mobile,
        },
        theme: { color: '#00E676' },
        handler: async (response) => {
          try {
            const verified = await apiClient.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setResultScreen({
              status: 'success',
              booking: verified.booking,
              message: 'Payment verified and slot confirmed!',
            });
          } catch (err) {
            setResultScreen({
              status: 'failed',
              booking,
              message: err.message || 'Server payment verification failed.',
            });
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });
      rzp.on('payment.failed', (resp) => {
        setResultScreen({
          status: 'failed',
          booking,
          message: resp?.error?.description || 'Payment failed at gateway.',
        });
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Could not initiate booking order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoPaymentAction = async (simulateFailure = false) => {
    if (!demoModal) return;
    setSubmitting(true);
    try {
      const res = await apiClient.verifyPayment({
        razorpay_order_id: demoModal.order.id,
        simulateDemoPayment: !simulateFailure,
        simulateFailure,
      });
      setDemoModal(null);
      setResultScreen({
        status: 'success',
        booking: res.booking,
        message: 'Server-verified Razorpay test payment succeeded!',
      });
    } catch (err) {
      setDemoModal(null);
      setResultScreen({
        status: 'failed',
        booking: demoModal.booking,
        message: err.message || 'Payment verification declined.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    if (!lookupCode.trim()) return;
    try {
      const res = await apiClient.getBookingByCode(lookupCode.trim());
      setLookupResult(res.booking);
    } catch (err) {
      setLookupError(err.message || 'Booking ID not found.');
    }
  };

  if (resultScreen) {
    const isSuccess = resultScreen.status === 'success';
    const b = resultScreen.booking;
    return (
      <div className={styles.page}>
        <div className={`tp-container ${styles.resultWrap}`}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`tp-glass ${styles.resultCard}`}
          >
            <div className={isSuccess ? styles.successIcon : styles.failIcon}>
              {isSuccess ? <CheckCircle2 size={40} /> : <XCircle size={40} />}
            </div>
            <h1>{isSuccess ? 'Booking Confirmed!' : 'Payment Failed'}</h1>
            <p className={styles.resultSub}>{resultScreen.message}</p>

            {b && (
              <div className={styles.receiptBox}>
                <div><span>Booking ID</span><strong>{b.bookingId}</strong></div>
                <div><span>Player</span><strong>{b.customerName}</strong></div>
                <div><span>Date</span><strong>{b.date}</strong></div>
                <div><span>Kickoff</span><strong>{b.startSlot} ({b.duration} hr)</strong></div>
                <div><span>Plan</span><strong>{b.planName}</strong></div>
                <div><span>Total Amount</span><strong>&#8377;{Number(b.totalAmount).toLocaleString('en-IN')}</strong></div>
                <div><span>Payment Status</span><strong className={isSuccess ? styles.paidText : styles.failText}>{b.paymentStatus?.toUpperCase()}</strong></div>
              </div>
            )}

            <div className={styles.resultActions}>
              {isSuccess && (
                <button type="button" onClick={() => window.print()} className="tp-btn-secondary">
                  <Printer size={16} />
                  <span>Print Receipt</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setResultScreen(null);
                  setStep(1);
                }}
                className="tp-btn-primary"
              >
                <span>{isSuccess ? 'Book Another Slot' : 'Try Again'}</span>
                <ArrowRight size={16} />
              </button>
              <Link href="/" className="tp-btn-secondary">
                Back to Home
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className="tp-container">
        {/* Page Header + Stepper */}
        <div className={styles.header}>
          <div>
            <span className="tp-eyebrow">Live Slot Reservation</span>
            <h1 className="tp-section-title">Book Your Football Turf</h1>
          </div>

          <div className={styles.stepper}>
            <div className={`${styles.stepPill} ${step === 1 ? styles.stepActive : styles.stepDone}`}>
              <span>1</span> Date &amp; Slot
            </div>
            <div className={styles.stepLine} />
            <div className={`${styles.stepPill} ${step === 2 ? styles.stepActive : ''}`}>
              <span>2</span> Details &amp; Checkout
            </div>
          </div>
        </div>

        <div className={styles.layout}>
          {/* Main Left Flow */}
          <div className={`tp-glass ${styles.mainPanel}`}>
            {step === 1 ? (
              <div className={styles.stepContent}>
                {/* Date, Duration & Plan Row */}
                <div className={styles.controlsGrid}>
                  <label className={styles.inputGroup}>
                    <span className={styles.label}>
                      <Calendar size={15} /> Select Date
                    </span>
                    <input
                      type="date"
                      min={getTodayISO()}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={styles.controlInput}
                    />
                  </label>

                  <label className={styles.inputGroup}>
                    <span className={styles.label}>
                      <Clock size={15} /> Duration
                    </span>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className={styles.controlInput}
                    >
                      <option value={1}>1 Hour</option>
                      <option value={2}>2 Hours</option>
                      <option value={3}>3 Hours</option>
                    </select>
                  </label>

                  <label className={styles.inputGroup}>
                    <span className={styles.label}>
                      <Users size={15} /> Select Plan
                    </span>
                    <select
                      value={planId}
                      onChange={(e) => setPlanId(e.target.value)}
                      className={styles.controlInput}
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (&#8377;{dayType === 'weekend' ? p.weekendPrice : p.weekdayPrice}/hr)
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Live Slot Grid */}
                <div className={styles.slotsHeader}>
                  <h2>Available Kickoff Slots</h2>
                  <span className={styles.dayBadge}>
                    {dayType === 'weekend' ? 'Weekend Rates' : 'Weekday Rates'}
                  </span>
                </div>

                {loadingSlots ? (
                  <div className={styles.loadingBox}>
                    <Loader2 size={22} className={styles.spin} />
                    <span>Checking live pitch availability...</span>
                  </div>
                ) : (
                  <div className={styles.slotGrid}>
                    {slots.map((slot) => {
                      const isSelected = selectedSlot === slot.value;
                      return (
                        <button
                          key={slot.value}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedSlot(slot.value)}
                          className={`${styles.slotBtn} ${isSelected ? styles.slotSelected : ''} ${!slot.available ? styles.slotDisabled : ''}`}
                        >
                          <span className={styles.slotTime}>{slot.shortLabel}</span>
                          <span className={styles.slotPrice}>
                            {slot.available
                              ? `₹${Number(slot.totalAmount).toLocaleString('en-IN')}`
                              : slot.reason === 'Past time slot'
                              ? 'Passed'
                              : 'Booked'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {error && <p className={styles.errorBanner}>{error}</p>}

                <div className={styles.panelFooter}>
                  <button type="button" onClick={handleContinueToDetails} className="tp-btn-primary">
                    <span>Continue to Player Details</span>
                    <ArrowRight size={17} />
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateOrderAndPay} className={styles.stepContent}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={styles.backLink}
                >
                  <ArrowLeft size={15} /> Change Date or Time Slot
                </button>

                <h2 className={styles.formHeading}>Player &amp; Team Details</h2>
                <div className={styles.formGrid}>
                  <label className={styles.inputGroup}>
                    <span className={styles.label}>Full Name *</span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Rohan Deshmukh"
                      className={styles.controlInput}
                    />
                  </label>

                  <label className={styles.inputGroup}>
                    <span className={styles.label}>Mobile Number *</span>
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={styles.controlInput}
                    />
                  </label>

                  <label className={styles.inputGroup}>
                    <span className={styles.label}>Email Address *</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={styles.controlInput}
                    />
                  </label>

                  <label className={styles.inputGroup}>
                    <span className={styles.label}>Number of Players</span>
                    <input
                      type="number"
                      min={1}
                      max={activePlan?.maxPlayers || 24}
                      value={playersCount}
                      onChange={(e) => setPlayersCount(e.target.value)}
                      className={styles.controlInput}
                    />
                  </label>
                </div>

                {error && <p className={styles.errorBanner}>{error}</p>}

                <div className={styles.panelFooter}>
                  <div className={styles.secureBadge}>
                    <ShieldCheck size={16} />
                    <span>256-bit Encrypted Razorpay Checkout • Server-Verified Signature</span>
                  </div>
                  <button type="submit" disabled={submitting} className="tp-btn-primary">
                    {submitting ? (
                      <>
                        <Loader2 size={17} className={styles.spin} />
                        <span>Creating Order...</span>
                      </>
                    ) : (
                      <>
                        <CreditCard size={17} />
                        <span>Proceed to Pay &#8377;{totalAmount.toLocaleString('en-IN')}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Summary + Booking Lookup */}
          <aside className={styles.sidebar}>
            <div className={`tp-glass ${styles.summaryCard}`}>
              <h3>Booking Summary</h3>
              <div className={styles.summaryList}>
                <div><span>Plan</span><strong>{activePlan?.name}</strong></div>
                <div><span>Day Tier</span><strong style={{ textTransform: 'capitalize' }}>{dayType}</strong></div>
                <div><span>Date</span><strong>{date}</strong></div>
                <div><span>Kickoff Slot</span><strong>{activeSlotObj ? activeSlotObj.label : 'Select a slot'}</strong></div>
                <div><span>Duration</span><strong>{duration} Hour{duration > 1 ? 's' : ''}</strong></div>
                <div><span>Hourly Rate</span><strong>&#8377;{hourlyPrice.toLocaleString('en-IN')}</strong></div>
              </div>

              <div className={styles.totalRow}>
                <span>Total Payable</span>
                <strong>&#8377;{totalAmount.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            {/* Lookup Existing Booking */}
            <div className={`tp-glass ${styles.lookupCard}`}>
              <h4>Verify Existing Booking</h4>
              <form onSubmit={handleLookup} className={styles.lookupForm}>
                <input
                  type="text"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder="Enter Booking ID (e.g. TP-A1B2C3)"
                  className={styles.lookupInput}
                />
                <button type="submit" aria-label="Search Booking" className={styles.lookupBtn}>
                  <Search size={15} />
                </button>
              </form>
              {lookupError && <p className={styles.lookupErr}>{lookupError}</p>}
              {lookupResult && (
                <div className={styles.lookupRes}>
                  <p><strong>{lookupResult.bookingId}</strong> — {lookupResult.bookingStatus.toUpperCase()}</p>
                  <p>{lookupResult.date} at {lookupResult.startSlot} ({lookupResult.duration} hr)</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Test / Demo Razorpay Checkout Modal (when live Razorpay keys are not set) */}
      <AnimatePresence>
        {demoModal && (
          <motion.div
            className={styles.demoBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={`tp-glass ${styles.demoModal}`}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
            >
              <div className={styles.demoTop}>
                <span className={styles.demoChip}>Razorpay Test Checkout</span>
                <h3>TurfPlay Pitch Reservation</h3>
                <p>Order ID: {demoModal.order.id}</p>
              </div>

              <div className={styles.demoAmount}>
                <span>Payable Amount</span>
                <strong>&#8377;{Number(demoModal.booking.totalAmount).toLocaleString('en-IN')}</strong>
              </div>

              <p className={styles.demoInfo}>
                Demo checkout active because live Razorpay merchant keys are in test mode. Server-side HMAC SHA-256 signature verification is executed on confirmation.
              </p>

              <div className={styles.demoActions}>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoPaymentAction(false)}
                  className="tp-btn-primary"
                >
                  {submitting ? 'Verifying...' : 'Authorize Test Payment'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoPaymentAction(true)}
                  className="tp-btn-secondary"
                >
                  Simulate Declined Payment
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
