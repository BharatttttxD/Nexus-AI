import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { paymentService } from '../services/api';
import { Crown, Check, Zap, X, ShieldCheck, Sparkles } from 'lucide-react';

export default function UpgradeModal({ isOpen, onClose, user, onUpgradeSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRazorpayCheckout = async () => {
    const activeUid = user?.uid || user?.firebaseUid || user?.id || user?._id;
    if (!user || !activeUid) {
      setError('Please log in first to upgrade to Pro.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Create order via payment-service
      const orderRes = await paymentService.createOrder(activeUid);
      if (!orderRes.success || !orderRes.order) {
        throw new Error(orderRes.error || 'Failed to initialize payment order');
      }

      const { id: order_id, amount, currency, key } = orderRes.order;

      // 2. Open Razorpay Modal
      if (typeof window.Razorpay === 'function') {
        const options = {
          key: key || import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_U1gDP4Md2FXLam',
          amount: amount,
          currency: currency || 'INR',
          name: 'Nexus Pro Plan',
          description: 'Unlimited Multi-Agent Orchestrations & Deep PDF Reports',
          order_id: order_id.startsWith('order_sim_') ? undefined : order_id,
          handler: async function (response) {
            try {
              // 3. Verify signature
              const verifyRes = await paymentService.verifyPayment({
                razorpay_order_id: response.razorpay_order_id || order_id,
                razorpay_payment_id: response.razorpay_payment_id || `pay_test_${Date.now()}`,
                razorpay_signature: response.razorpay_signature || 'test_signature',
                userId: activeUid
              });

              if (verifyRes.success) {
                confetti({
                  particleCount: 80,
                  spread: 70,
                  origin: { y: 0.6 }
                });
                onUpgradeSuccess();
                onClose();
              } else {
                setError(verifyRes.error || 'Payment verification failed');
              }
            } catch (vErr) {
              setError(vErr.message || 'Error completing payment verification');
            }
          },
          prefill: {
            name: user.name || 'Nexus User',
            email: user.email || 'user@nexus.dev'
          },
          theme: {
            color: '#4F46E5'
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp) {
          setError(`Payment Failed: ${resp.error.description}`);
        });
        rzp.open();
      } else {
        // Fallback for mock sandbox verification when script is blocked or in test
        const verifyRes = await paymentService.verifyPayment({
          razorpay_order_id: order_id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_sig',
          userId: activeUid
        });

        if (verifyRes.success) {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
          onUpgradeSuccess();
          onClose();
        }
      }
    } catch (err) {
      console.error('[Checkout Error]:', err);
      setError(err.message || 'Payment initiation error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-full max-w-lg p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white shadow-modal overflow-hidden font-sans"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Plan Header */}
          <div className="flex items-center gap-3.5 mb-6">
            <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 shadow-soft">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Upgrade to Nexus Pro</h3>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-semibold">
                  Test Mode
                </span>
              </div>
              <p className="text-xs text-slate-500">Unlock unlimited multi-agent workflow capacity</p>
            </div>
          </div>

          {/* Price Tag Card */}
          <div className="mb-6 p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-extrabold text-slate-900">₹499</span>
              <span className="text-xs text-slate-500 ml-1.5">/ one-time lifetime pass</span>
            </div>
            <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5" /> Instant Activation
            </span>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          {/* Feature List */}
          <div className="space-y-3 mb-6">
            {[
              'Unlimited multi-agent workflows (zero credit deductions)',
              'Interactive live browser sandbox for coding and web apps',
              'Real-time web intelligence citations powered by Tavily Search',
              'Publication-quality deep research dossiers exported via PDFKit',
              'Dedicated Redis session cache and prioritized queueing'
            ].map((feat, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-600">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </div>
            ))}
          </div>

          {/* Razorpay Trigger Button */}
          <button
            onClick={handleRazorpayCheckout}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs tracking-wide transition-all shadow-sm disabled:opacity-50"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>{loading ? 'Initializing payment...' : 'Pay with Razorpay (Test Mode)'}</span>
          </button>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Secured via Razorpay Test Gateway • Mock test cards supported</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
