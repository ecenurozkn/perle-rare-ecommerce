import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { DeliveryFormData, PaymentFormData } from '../types';
import {
  detectCardBrand,
  detectIssuerBank,
  formatCardNumber,
  formatExpiryInput,
  formatPhoneInput,
  formatPrice,
  isValidEmail,
  isValidExpiry,
  isValidTurkishPhone,
  maskPhoneNumber,
} from '../utils/formatters';

interface CheckoutModalProps {
  onOrderCreated: (orderNumber: string) => void;
}

const INITIAL_DELIVERY: DeliveryFormData = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  district: '',
  address: '',
};

const INITIAL_PAYMENT: PaymentFormData = {
  cardHolder: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
};

/** Minimal crisp inline SVG representing the iyzico trust mark */
function IyzicoWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 select-none ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect width="24" height="24" rx="7" fill="#1E64FF" />
        <circle cx="8.5" cy="7.5" r="1.7" fill="#FFFFFF" />
        <rect x="7" y="10.8" width="3" height="6.2" rx="1.4" fill="#FFFFFF" />
        <path
          d="M12.5 11.2H17.6L12.6 16.8H17.8"
          stroke="#89CFF0"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-bold tracking-tight text-[#1E64FF] text-sm">iyzico</span>
    </span>
  );
}

export function CheckoutModal({ onOrderCreated }: CheckoutModalProps) {
  const {
    items,
    subtotal,
    shippingCost,
    grandTotal,
    isCheckoutOpen,
    closeCheckout,
    placeOrder,
  } = useCart();

  const [step, setStep] = useState<1 | 2>(1);
  const [delivery, setDelivery] = useState<DeliveryFormData>(INITIAL_DELIVERY);
  const [payment, setPayment] = useState<PaymentFormData>(INITIAL_PAYMENT);
  const [deliveryErrors, setDeliveryErrors] = useState<Partial<Record<keyof DeliveryFormData, string>>>({});
  const [paymentErrors, setPaymentErrors] = useState<Partial<Record<keyof PaymentFormData, string>>>({});

  // 3D Secure Verification Modal State
  const [is3DSOpen, setIs3DSOpen] = useState(false);
  const [smsCode, setSmsCode] = useState('');
  const [smsError, setSmsError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(179);
  const [isVerifying3DS, setIsVerifying3DS] = useState(false);

  useEffect(() => {
    if (isCheckoutOpen) {
      setStep(1);
      setDeliveryErrors({});
      setPaymentErrors({});
      setIs3DSOpen(false);
      setSmsCode('');
      setSmsError('');
      setIsVerifying3DS(false);
    }
  }, [isCheckoutOpen]);

  // Countdown timer for 3D Secure SMS modal
  useEffect(() => {
    if (!is3DSOpen || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [is3DSOpen, secondsLeft]);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isVerifying3DS) {
        if (is3DSOpen) setIs3DSOpen(false);
        else closeCheckout();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isCheckoutOpen, is3DSOpen, isVerifying3DS, closeCheckout]);

  if (!isCheckoutOpen) return null;

  const validateDelivery = (): boolean => {
    const errs: Partial<Record<keyof DeliveryFormData, string>> = {};
    if (delivery.fullName.trim().length < 3) errs.fullName = 'Ad ve soyad giriniz.';
    if (!isValidEmail(delivery.email)) errs.email = 'Geçerli bir e-posta adresi giriniz.';
    if (!isValidTurkishPhone(delivery.phone)) errs.phone = 'Geçerli bir cep telefonu giriniz (05XX...).';
    if (delivery.city.trim().length < 2) errs.city = 'İl giriniz.';
    if (delivery.district.trim().length < 2) errs.district = 'İlçe giriniz.';
    if (delivery.address.trim().length < 10) errs.address = 'Açık teslimat adresinizi giriniz.';
    setDeliveryErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validatePayment = (): boolean => {
    const errs: Partial<Record<keyof PaymentFormData, string>> = {};
    const digits = payment.cardNumber.replace(/\D/g, '');
    if (payment.cardHolder.trim().length < 3) errs.cardHolder = 'Kart üzerindeki ad soyadı giriniz.';
    if (digits.length < 16) errs.cardNumber = '16 haneli kart numarasını giriniz.';
    if (!isValidExpiry(payment.expiry)) errs.expiry = 'Geçerli son kullanma tarihi (AA/YY).';
    if (!/^\d{3,4}$/.test(payment.cvv.trim())) errs.cvv = '3 haneli CVV kodunu giriniz.';
    setPaymentErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleGoToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateDelivery()) return;
    setStep(2);
  };

  const handleOpen3DSecure = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePayment()) return;
    setSmsCode('');
    setSmsError('');
    setSecondsLeft(179);
    setIs3DSOpen(true);
  };

  const handleVerify3DS = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = smsCode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setSmsError('Lütfen telefonunuza gönderilen 6 haneli SMS kodunu giriniz (Örn: 123456).');
      return;
    }
    setSmsError('');
    setIsVerifying3DS(true);

    const last4 = payment.cardNumber.replace(/\D/g, '').slice(-4) || '0000';
    window.setTimeout(() => {
      const created = placeOrder(delivery, `iyzico 3D Secure (•••• ${last4})`);
      setIsVerifying3DS(false);
      setIs3DSOpen(false);
      setDelivery(INITIAL_DELIVERY);
      setPayment(INITIAL_PAYMENT);
      onOrderCreated(created.orderNumber);
    }, 750);
  };

  const cardBrand = detectCardBrand(payment.cardNumber);
  const issuerBank = detectIssuerBank(payment.cardNumber);
  const last4Digits = payment.cardNumber.replace(/\D/g, '').slice(-4) || '4543';
  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Güvenli Ödeme"
    >
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-md"
        onClick={() => {
          if (!isVerifying3DS && !is3DSOpen) closeCheckout();
        }}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[32px] bg-white shadow-float">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-white/95 backdrop-blur-md px-6 sm:px-8 py-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2FAFE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D7BA8]">
                <Lock className="h-3 w-3" />
                Adım {step} / 2
              </span>
              {step === 2 && <IyzicoWordmark />}
            </div>
            <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-medium text-slate-900">
              {step === 1 ? 'Teslimat Bilgileri' : 'iyzico ile Güvenli Ödeme'}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeCheckout}
            disabled={isVerifying3DS}
            aria-label="Kapat"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:bg-[#E3F4FC] hover:text-sky-950 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Indicator Pills */}
        <div className="px-6 sm:px-8 pt-5">
          <div className="grid grid-cols-2 gap-2.5">
            <div
              className={`flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all ${
                step === 1
                  ? 'bg-[#E3F4FC] text-sky-950'
                  : 'bg-slate-50 text-slate-500'
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                  step === 1 ? 'bg-[#89CFF0] text-sky-950' : 'bg-[#E3F4FC] text-[#1D7BA8]'
                }`}
              >
                {step > 1 ? <CheckCircle2 className="h-3.5 w-3.5" /> : '1'}
              </span>
              <span>Teslimat Adresi</span>
            </div>

            <div
              className={`flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all ${
                step === 2
                  ? 'bg-[#E3F4FC] text-sky-950'
                  : 'bg-slate-50 text-slate-400'
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                  step === 2 ? 'bg-[#89CFF0] text-sky-950' : 'bg-slate-200 text-slate-500'
                }`}
              >
                2
              </span>
              <span>iyzico Kart &amp; 3D Secure</span>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-6 sm:px-8 py-6">
          {/* Form Column */}
          <div className="lg:col-span-7">
            {step === 1 ? (
              <form onSubmit={handleGoToPayment} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Ad Soyad
                  </label>
                  <input
                    type="text"
                    value={delivery.fullName}
                    onChange={(e) => {
                      setDelivery((d) => ({ ...d, fullName: e.target.value }));
                      if (deliveryErrors.fullName) setDeliveryErrors((e2) => ({ ...e2, fullName: undefined }));
                    }}
                    placeholder="Örn: Ece Yılmaz"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                  />
                  {deliveryErrors.fullName && (
                    <p className="mt-1 text-[11.5px] text-rose-600">{deliveryErrors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      E-posta
                    </label>
                    <input
                      type="email"
                      value={delivery.email}
                      onChange={(e) => {
                        setDelivery((d) => ({ ...d, email: e.target.value }));
                        if (deliveryErrors.email) setDeliveryErrors((e2) => ({ ...e2, email: undefined }));
                      }}
                      placeholder="ornek@eposta.com"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                    />
                    {deliveryErrors.email && (
                      <p className="mt-1 text-[11.5px] text-rose-600">{deliveryErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Cep Telefonu (3D Secure SMS)
                    </label>
                    <input
                      type="tel"
                      value={delivery.phone}
                      onChange={(e) => {
                        setDelivery((d) => ({ ...d, phone: formatPhoneInput(e.target.value) }));
                        if (deliveryErrors.phone) setDeliveryErrors((e2) => ({ ...e2, phone: undefined }));
                      }}
                      placeholder="0532 000 00 00"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                    />
                    {deliveryErrors.phone && (
                      <p className="mt-1 text-[11.5px] text-rose-600">{deliveryErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">İl</label>
                    <input
                      type="text"
                      value={delivery.city}
                      onChange={(e) => {
                        setDelivery((d) => ({ ...d, city: e.target.value }));
                        if (deliveryErrors.city) setDeliveryErrors((e2) => ({ ...e2, city: undefined }));
                      }}
                      placeholder="İstanbul"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                    />
                    {deliveryErrors.city && (
                      <p className="mt-1 text-[11.5px] text-rose-600">{deliveryErrors.city}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">İlçe</label>
                    <input
                      type="text"
                      value={delivery.district}
                      onChange={(e) => {
                        setDelivery((d) => ({ ...d, district: e.target.value }));
                        if (deliveryErrors.district) setDeliveryErrors((e2) => ({ ...e2, district: undefined }));
                      }}
                      placeholder="Beşiktaş"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                    />
                    {deliveryErrors.district && (
                      <p className="mt-1 text-[11.5px] text-rose-600">{deliveryErrors.district}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Açık Teslimat Adresi
                  </label>
                  <textarea
                    rows={3}
                    value={delivery.address}
                    onChange={(e) => {
                      setDelivery((d) => ({ ...d, address: e.target.value }));
                      if (deliveryErrors.address) setDeliveryErrors((e2) => ({ ...e2, address: undefined }));
                    }}
                    placeholder="Mahalle, cadde, sokak, bina ve daire bilgileri..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20 resize-none"
                  />
                  {deliveryErrors.address && (
                    <p className="mt-1 text-[11.5px] text-rose-600">{deliveryErrors.address}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#89CFF0] px-5 py-3.5 text-sm font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-all"
                >
                  <span>iyzico Ödeme Adımına Geç</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleOpen3DSecure} className="space-y-4">
                {/* iyzico Secure Payment Banner */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#1E64FF]/15 bg-gradient-to-r from-[#F2FAFE] via-white to-[#EEF4FF] px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <IyzicoWordmark />
                    <span className="h-4 w-px bg-slate-200" />
                    <span className="text-xs font-semibold text-slate-700">
                      Korumalı Alışveriş
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider">
                    <span className="rounded bg-white px-1.5 py-0.5 text-blue-900 border border-slate-200">
                      VISA
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-rose-600 border border-slate-200">
                      MC
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-sky-700 border border-slate-200">
                      TROY
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Kart Üzerindeki Ad Soyad
                  </label>
                  <input
                    type="text"
                    value={payment.cardHolder}
                    onChange={(e) => {
                      setPayment((p) => ({ ...p, cardHolder: e.target.value }));
                      if (paymentErrors.cardHolder) setPaymentErrors((e2) => ({ ...e2, cardHolder: undefined }));
                    }}
                    placeholder="ECE YILMAZ"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm uppercase text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                  />
                  {paymentErrors.cardHolder && (
                    <p className="mt-1 text-[11.5px] text-rose-600">{paymentErrors.cardHolder}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Kart Numarası
                  </label>
                  <div className="relative">
                    <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={payment.cardNumber}
                      onChange={(e) => {
                        setPayment((p) => ({ ...p, cardNumber: formatCardNumber(e.target.value) }));
                        if (paymentErrors.cardNumber) setPaymentErrors((e2) => ({ ...e2, cardNumber: undefined }));
                      }}
                      placeholder="4543 6000 0000 0000"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 pl-10 pr-20 py-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                    />
                    {cardBrand && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-[#E3F4FC] px-2 py-0.5 text-[10px] font-bold text-sky-950">
                        {cardBrand}
                      </span>
                    )}
                  </div>
                  {paymentErrors.cardNumber && (
                    <p className="mt-1 text-[11.5px] text-rose-600">{paymentErrors.cardNumber}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Son Kullanma (AA/YY)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={payment.expiry}
                      onChange={(e) => {
                        setPayment((p) => ({ ...p, expiry: formatExpiryInput(e.target.value) }));
                        if (paymentErrors.expiry) setPaymentErrors((e2) => ({ ...e2, expiry: undefined }));
                      }}
                      placeholder="12/29"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                    />
                    {paymentErrors.expiry && (
                      <p className="mt-1 text-[11.5px] text-rose-600">{paymentErrors.expiry}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      CVV / Güvenlik Kodu
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={payment.cvv}
                      onChange={(e) => {
                        setPayment((p) => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }));
                        if (paymentErrors.cvv) setPaymentErrors((e2) => ({ ...e2, cvv: undefined }));
                      }}
                      placeholder="•••"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/20"
                    />
                    {paymentErrors.cvv && (
                      <p className="mt-1 text-[11.5px] text-rose-600">{paymentErrors.cvv}</p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 px-4 py-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-200/80 transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Geri</span>
                  </button>

                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#89CFF0] px-5 py-3.5 text-sm font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] transition-all"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Ödeme Yap · {formatPrice(grandTotal)}</span>
                  </button>
                </div>

                {/* Bottom iyzico Trust Strip */}
                <div className="rounded-2xl bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-[#1E64FF]" />
                    <span>Ödemeniz <strong>iyzico</strong> altyapısı ve 3D Secure ile korunur.</span>
                  </span>
                  <span className="font-semibold text-slate-600">256-Bit SSL</span>
                </div>
              </form>
            )}
          </div>

          {/* Right: Order Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-slate-50/90 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Sipariş Özeti
                </h3>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {items.reduce((s, i) => s + i.quantity, 0)} ürün
                </span>
              </div>

              <ul className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li
                    key={item.variantKey}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white p-2.5 text-xs shadow-2xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{item.product.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {item.product.brand}
                        {item.selectedRingSize ? ` · ${item.selectedRingSize} No` : ''} ×{' '}
                        {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-900 shrink-0">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 border-t border-slate-200/70 pt-3.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Ara Toplam</span>
                  <span className="font-medium text-slate-800">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-[#45AEE0]" />
                    Kargo Ücreti
                  </span>
                  <span
                    className={
                      shippingCost === 0
                        ? 'font-semibold text-[#1D7BA8]'
                        : 'font-medium text-slate-800'
                    }
                  >
                    {shippingCost === 0 ? 'Ücretsiz' : formatPrice(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between pt-2.5 border-t border-slate-200/70 text-sm font-bold text-slate-900">
                  <span>Ödenecek Tutar</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D SECURE VERIFICATION MODAL OVERLAY */}
      {is3DSOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="3D Secure Doğrulama"
        >
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-md"
            onClick={() => {
              if (!isVerifying3DS) setIs3DSOpen(false);
            }}
          />

          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-float">
            {/* Bank + 3D Secure Header Bar */}
            <div className="flex items-center justify-between gap-3 bg-slate-50 px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white text-[11px] font-bold shadow-2xs"
                  style={{ backgroundColor: issuerBank.color }}
                >
                  <Building2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">{issuerBank.name}</p>
                  <p className="text-[10.5px] font-medium text-slate-500">
                    3D Secure™ Güvenli Doğrulama
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <IyzicoWordmark />
                {!isVerifying3DS && (
                  <button
                    type="button"
                    onClick={() => setIs3DSOpen(false)}
                    aria-label="3D Secure penceresini kapat"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Transaction Metadata Box */}
              <div className="rounded-2xl bg-[#F2FAFE] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">İşyeri</span>
                  <span className="font-semibold text-slate-900">Perle Rare · iyzico</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">İşlem Tutarı</span>
                  <span className="font-bold text-sky-950">{formatPrice(grandTotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Kart Numarası</span>
                  <span className="font-mono font-semibold text-slate-800">
                    •••• •••• •••• {last4Digits}
                  </span>
                </div>
              </div>

              {/* SMS Warning & Countdown */}
              <div className="text-center space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E3F4FC] text-[#1D7BA8]">
                  <Smartphone className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Telefonunuza gönderilen SMS kodunu giriniz
                </h3>
                <p className="text-xs leading-relaxed text-slate-500">
                  <strong className="text-slate-700">{maskPhoneNumber(delivery.phone)}</strong>{' '}
                  numaralı cep telefonunuza 6 haneli tek kullanımlık doğrulama şifresi gönderildi.
                </p>

                {/* Live Countdown Pill */}
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-medium text-slate-700">
                  <span>Kalan Süre:</span>
                  <span
                    className={`font-mono font-bold ${
                      secondsLeft < 30 ? 'text-rose-600' : 'text-[#1D7BA8]'
                    }`}
                  >
                    {formattedTimer}
                  </span>
                  {secondsLeft === 0 && (
                    <button
                      type="button"
                      onClick={() => setSecondsLeft(179)}
                      className="inline-flex items-center gap-1 text-[#1D7BA8] font-semibold hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Tekrar Gönder
                    </button>
                  )}
                </div>
              </div>

              {/* 6-Digit SMS Code Input Form */}
              <form onSubmit={handleVerify3DS} className="space-y-4">
                <div>
                  <label
                    htmlFor="threeds-sms-code"
                    className="block text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400 mb-2"
                  >
                    6 Haneli SMS Doğrulama Kodu
                  </label>
                  <input
                    id="threeds-sms-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoFocus
                    disabled={isVerifying3DS}
                    value={smsCode}
                    onChange={(e) => {
                      setSmsCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (smsError) setSmsError('');
                    }}
                    placeholder="123456"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-center font-mono text-2xl font-bold tracking-[0.45em] text-slate-900 placeholder:text-slate-300 focus:border-[#89CFF0] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#89CFF0]/25"
                  />
                  {smsError && (
                    <p className="mt-1.5 text-center text-xs font-medium text-rose-600">
                      {smsError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isVerifying3DS}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#89CFF0] px-5 py-3.5 text-sm font-semibold text-sky-950 shadow-soft hover:bg-[#67BFE9] disabled:opacity-75 transition-all"
                >
                  {isVerifying3DS ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>3D Secure Doğrulanıyor...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>Doğrula ve Ödemeyi Tamamla</span>
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] text-slate-400">
                  Demo test doğrulama kodu:{' '}
                  <button
                    type="button"
                    onClick={() => setSmsCode('123456')}
                    className="font-mono font-semibold text-[#1D7BA8] underline underline-offset-2 hover:text-sky-950"
                  >
                    123456
                  </button>
                </p>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
