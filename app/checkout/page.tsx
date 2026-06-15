'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { getProductById } from '@/lib/products';
import Image from 'next/image';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, showToast } = useStore();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'Maharashtra',
    pinCode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Your cart is empty</p>
          <button
            onClick={() => router.push('/shop')}
            className="btn btn-primary"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.firstName || !formData.lastName || !formData.email) {
        showToast('Please fill in all required fields', 'error');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    setStep(Math.max(1, step - 1));
  };

  const handlePlaceOrder = () => {
    showToast('Order placed successfully! 🎉', 'success');
    router.push('/success');
  };

  return (
    <div className="w-full pt-[72px]">
      <div className="max-w-7xl mx-auto py-12 px-10">
        <div className="grid grid-cols-[1fr_400px] gap-12 md:grid-cols-1">
          {/* FORM */}
          <div className="pt-8">
<h1 className="font-display text-4xl uppercase mb-8" style={{ letterSpacing: '0.04em' }}>
              Checkout
            </h1>

            {/* STEPS */}
            <div className="flex items-center gap-2 mb-12 flex-wrap">
              {[1, 2, 3].map((s, idx) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                      step === s
                        ? 'border-black bg-black text-white'
                        : step > s
                          ? 'border-success bg-success text-white'
                          : 'border-gray-300'
                    }`}
                  >
                    {step > s ? '✓' : s}
                  </div>
                  <span
                    className={`text-xs font-bold uppercase transition-all ${
                      step >= s ? 'text-black' : 'text-gray-400'
                    }`}
                  >
                    {['Address', 'Payment', 'Review'][s - 1]}
                  </span>
                  {idx < 2 && (
                    <div className="flex-1 h-0.5 bg-gray-200 min-w-5 mx-2"></div>
                  )}
                </div>
              ))}
            </div>

            {/* STEP 1 - ADDRESS */}
            {step === 1 && (
              <div>
                <label className="text-xs font-bold uppercase text-accent block mb-4" style={{ letterSpacing: '0.2em' }}>
                  Delivery Address
                </label>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="px-4 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
                  />
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="px-4 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
                  />
                </div>
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all mb-4"
                />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all mb-4"
                />
                <input
                  type="text"
                  name="address"
                  placeholder="Address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all mb-4"
                />
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="px-4 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all"
                  />
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="px-4 py-3.5 border border-gray-200 rounded-base outline-none text-sm cursor-pointer focus:border-accent transition-all"
                  >
                    <option>Maharashtra</option>
                    <option>Delhi</option>
                    <option>Karnataka</option>
                    <option>Tamil Nadu</option>
                  </select>
                </div>
                <input
                  type="text"
                  name="pinCode"
                  placeholder="PIN Code"
                  value={formData.pinCode}
                  onChange={handleInputChange}
                  maxLength={6}
                  className="w-full px-4 py-3.5 border border-gray-200 rounded-base outline-none text-sm focus:border-accent transition-all mb-6"
                />
                <button onClick={handleNextStep} className="btn btn-primary">
                  Continue to Payment →
                </button>
              </div>
            )}

            {/* STEP 2 - PAYMENT */}
            {step === 2 && (
              <div>
                <label className="text-xs font-bold uppercase text-accent block mb-4" style={{ letterSpacing: '0.2em' }}>
                  Payment Method
                </label>
                <div className="space-y-3 mb-8">
                  {[
                    { id: 'cod', label: 'Cash on Delivery', sub: 'Pay when your order arrives', icon: '💵' },
                    { id: 'upi', label: 'UPI / BHIM', sub: 'PhonePe, GPay, Paytm', icon: '📱' },
                    { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay', icon: '💳' },
                    { id: 'nb', label: 'Net Banking', sub: 'All major banks', icon: '🏦' },
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`w-full flex items-center gap-4 p-4 border-2 rounded-base transition-all text-left ${
                        paymentMethod === method.id
                          ? 'border-black bg-gray-100'
                          : 'border-gray-200 hover:border-accent'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          paymentMethod === method.id
                            ? 'border-black bg-black'
                            : 'border-gray-300'
                        }`}
                      >
                        {paymentMethod === method.id && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold">{method.label}</p>
                        <p className="text-xs text-gray-400">{method.sub}</p>
                      </div>
                      <span className="text-xl">{method.icon}</span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={handlePrevStep} className="btn btn-outline-dark flex-1">
                    ← Back
                  </button>
                  <button onClick={handleNextStep} className="btn btn-primary flex-1">
                    Review Order →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 - REVIEW */}
            {step === 3 && (
              <div>
                <label className="text-xs font-bold uppercase text-accent block mb-4" style={{ letterSpacing: '0.2em' }}>
                  Review Your Order
                </label>
                <div className="mb-6">
                  {cart.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    return (
                      <div key={`${item.productId}-${item.size}`} className="flex gap-3 mb-4 items-center">
                        <div className="relative w-14 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
                          <Image
                            src={product.imgs[0]}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-accent text-black text-xs font-bold flex items-center justify-center">
                            {item.quantity}
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold">{product.name}</p>
                          <p className="text-xs text-gray-400">Size: {item.size}</p>
                        </div>
                        <p className="font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-gray-100 rounded-base p-4 mb-6">
                  <p className="text-xs font-bold uppercase mb-3" style={{ letterSpacing: '0.1em' }}>
                    Delivery Address
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {formData.firstName} {formData.lastName}
                    <br />
                    {formData.address}
                    <br />
                    {formData.city}, {formData.state} {formData.pinCode}
                    <br />
                    {formData.email}
                  </p>
                </div>

                <div className="flex gap-4">
                  <button onClick={handlePrevStep} className="btn btn-outline-dark flex-1">
                    ← Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className="btn btn-primary flex-1 btn-lg justify-center"
                  >
                    Place Order 🎉
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* SUMMARY */}
          <div className="bg-gray-100 rounded-lg p-7 h-fit md:sticky md:top-24">
            <h2 className="text-base font-bold uppercase mb-6" style={{ letterSpacing: '0.05em' }}>
              Order Summary
            </h2>
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                return (
                  <div key={`${item.productId}-${item.size}`} className="flex justify-between text-xs">
                    <span className="text-gray-600">
                      {product.name} x {item.quantity}
                    </span>
                    <span>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-gray-200 pt-4 space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="text-success font-bold">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax (18%)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-6 bg-success/10 rounded-base p-3">
              <span className="text-xs text-success">
                🔒 256-bit encrypted secure checkout
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
