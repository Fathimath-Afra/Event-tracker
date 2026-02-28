import { useState, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AuthContext from '../context/AuthContext';
import { createBooking, processPayment, clearBookingErrors } from '../redux/slices/bookingsSlice';

const BookingModal = ({ event, onClose, onSuccess }) => {
    const dispatch = useDispatch();
    const { user } = useContext(AuthContext);
    const { loading, error, paymentLoading, paymentError } = useSelector(state => state.bookings);

    const [step, setStep] = useState('confirm'); // 'confirm' | 'payment' | 'success'
    const [bookingId, setBookingId] = useState(null);
    const [paymentData, setPaymentData] = useState({
        cardName: '',
        cardNumber: '',
        expiryDate: '',
        cvv: '',
    });

    const handleBookingConfirm = async () => {
        dispatch(clearBookingErrors());
        const result = await dispatch(createBooking({ eventId: event._id, token: user.token }));
        if (createBooking.fulfilled.match(result)) {
            setBookingId(result.payload._id);
            setStep('payment');
        }
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        dispatch(clearBookingErrors());
        const result = await dispatch(processPayment({ bookingId, paymentData, token: user.token }));
        if (processPayment.fulfilled.match(result)) {
            setStep('success');
            if (onSuccess) onSuccess();
        }
    };

    const formatCardNumber = (val) => {
        return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
    };

    const formatExpiry = (val) => {
        const digits = val.replace(/\D/g, '').slice(0, 4);
        if (digits.length > 2) return digits.slice(0, 2) + '/' + digits.slice(2);
        return digits;
    };

    const eventDate = new Date(event.date);
    const isFree = !event.ticketPrice || event.ticketPrice === 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-[#111111] border border-neutral-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">

                {/* Header */}
                <div className="bg-gradient-to-r from-blue-900/50 to-indigo-900/50 p-6 border-b border-neutral-800 flex justify-between items-start">
                    <div>
                        <h2 className="text-xl font-black text-white">{event.name}</h2>
                        <p className="text-blue-300/70 text-sm mt-1">
                            {eventDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                        <p className="text-neutral-400 text-xs mt-0.5">📍 {event.venue?.name}</p>
                    </div>
                    <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors text-2xl leading-none ml-4">✕</button>
                </div>

                <div className="p-6">
                    {/* ---- Step: Confirm ---- */}
                    {step === 'confirm' && (
                        <div className="space-y-5">
                            <div className="bg-[#0a0a0a] rounded-2xl p-4 border border-neutral-800 space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-400">Artist</span>
                                    <span className="text-neutral-200 font-semibold">{event.artist?.name || 'TBA'}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-400">Venue</span>
                                    <span className="text-neutral-200 font-semibold">{event.venue?.name}</span>
                                </div>
                                <div className="border-t border-neutral-800 pt-3 flex justify-between">
                                    <span className="text-neutral-400 font-bold">Ticket Price</span>
                                    <span className="text-blue-400 font-black text-lg">
                                        {isFree ? 'FREE' : `$${event.ticketPrice.toFixed(2)}`}
                                    </span>
                                </div>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm px-4 py-3 rounded-xl">
                                    {error}
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button onClick={onClose} className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl font-bold transition-all">
                                    Cancel
                                </button>
                                <button
                                    onClick={handleBookingConfirm}
                                    disabled={loading}
                                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white rounded-xl font-bold transition-all active:scale-95"
                                >
                                    {loading ? 'Booking...' : isFree ? 'Book Free Ticket' : 'Proceed to Pay'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ---- Step: Payment ---- */}
                    {step === 'payment' && (
                        <form onSubmit={handlePayment} className="space-y-4">
                            <p className="text-neutral-400 text-sm text-center">Enter your card details to complete payment</p>

                            <div className="space-y-3">
                                <div>
                                    <label className="text-xs text-neutral-500 uppercase tracking-wider font-bold block mb-1.5">Cardholder Name</label>
                                    <input
                                        type="text"
                                        placeholder="John Smith"
                                        value={paymentData.cardName}
                                        onChange={e => setPaymentData(p => ({ ...p, cardName: e.target.value }))}
                                        required
                                        className="w-full bg-[#0a0a0a] border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-neutral-500 uppercase tracking-wider font-bold block mb-1.5">Card Number</label>
                                    <input
                                        type="text"
                                        placeholder="1234 5678 9012 3456"
                                        value={paymentData.cardNumber}
                                        onChange={e => setPaymentData(p => ({ ...p, cardNumber: formatCardNumber(e.target.value) }))}
                                        required
                                        maxLength={19}
                                        className="w-full bg-[#0a0a0a] border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors font-mono tracking-widest"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-xs text-neutral-500 uppercase tracking-wider font-bold block mb-1.5">Expiry</label>
                                        <input
                                            type="text"
                                            placeholder="MM/YY"
                                            value={paymentData.expiryDate}
                                            onChange={e => setPaymentData(p => ({ ...p, expiryDate: formatExpiry(e.target.value) }))}
                                            required
                                            maxLength={5}
                                            className="w-full bg-[#0a0a0a] border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-neutral-500 uppercase tracking-wider font-bold block mb-1.5">CVV</label>
                                        <input
                                            type="text"
                                            placeholder="•••"
                                            value={paymentData.cvv}
                                            onChange={e => setPaymentData(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                                            required
                                            maxLength={4}
                                            className="w-full bg-[#0a0a0a] border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors font-mono"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl px-4 py-3 flex justify-between items-center">
                                <span className="text-neutral-400 text-sm">Total Due</span>
                                <span className="text-blue-400 font-black text-xl">${event.ticketPrice?.toFixed(2) || '0.00'}</span>
                            </div>

                            {paymentError && (
                                <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm px-4 py-3 rounded-xl">
                                    {paymentError}
                                </div>
                            )}

                            <p className="text-[10px] text-neutral-600 text-center">🔒 Simulated payment — no real charges. Cards ending in 0000 will fail for testing.</p>

                            <div className="flex gap-3">
                                <button type="button" onClick={onClose} className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl font-bold transition-all">
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={paymentLoading}
                                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white rounded-xl font-bold transition-all active:scale-95"
                                >
                                    {paymentLoading ? 'Processing...' : `Pay $${event.ticketPrice?.toFixed(2) || '0.00'}`}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* ---- Step: Success ---- */}
                    {step === 'success' && (
                        <div className="text-center space-y-5 py-4">
                            <div className="text-6xl">🎉</div>
                            <div>
                                <h3 className="text-xl font-black text-emerald-400">Booking Confirmed!</h3>
                                <p className="text-neutral-400 text-sm mt-2">
                                    Your ticket for <span className="text-white font-semibold">{event.name}</span> has been booked and payment processed.
                                </p>
                            </div>
                            <div className="bg-[#0a0a0a] border border-neutral-800 rounded-2xl p-4 text-left space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-neutral-500">Date</span>
                                    <span className="text-neutral-200">{eventDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-neutral-500">Venue</span>
                                    <span className="text-neutral-200">{event.venue?.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-neutral-500">Status</span>
                                    <span className="text-emerald-400 font-bold">✓ Paid</span>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all active:scale-95"
                            >
                                Done
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookingModal;
