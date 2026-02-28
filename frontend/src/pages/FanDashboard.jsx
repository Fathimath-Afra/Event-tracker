import { useState, useEffect, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AuthContext from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchVenues } from '../redux/slices/venuesSlice';
import { fetchAllEvents } from '../redux/slices/eventsSlice';
import { fetchUserBookings } from '../redux/slices/bookingsSlice';
import VenueMap from '../components/VenueMap';
import BookingModal from '../components/BookingModal';

const FanDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { venues } = useSelector((state) => state.venues);
    const { events, pagination, loading: eventsLoading, error: eventsError } = useSelector((state) => state.events);
    const { loading: venuesLoading, error: venuesError } = useSelector((state) => state.venues);
    const { bookings } = useSelector((state) => state.bookings);

    const [searchParams, setSearchParams] = useSearchParams();
    const currentPage = parseInt(searchParams.get('page')) || 1;
    const itemsPerPage = 6;

    const [activeTab, setActiveTab] = useState('events'); // 'events' | 'myBookings'
    const [selectedEvent, setSelectedEvent] = useState(null); // event for the modal

    useEffect(() => {
        if (!user || user.role !== 'user') {
            navigate('/');
            return;
        }
        dispatch(fetchVenues(user.token));
        dispatch(fetchAllEvents({ page: currentPage, limit: itemsPerPage }));
        dispatch(fetchUserBookings(user.token));
    }, [user, navigate, dispatch, currentPage]);

    const loading = eventsLoading || venuesLoading;
    const error = eventsError || venuesError;

    // Set of booked event IDs for quick lookup
    const bookedEventIds = new Set(bookings.map(b => b.event?._id));

    const handleBookingSuccess = () => {
        dispatch(fetchUserBookings(user.token));
    };

    if (loading && events.length === 0) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500"></div>
            </div>
        );
    }

    const getPaymentBadge = (paymentStatus) => {
        if (paymentStatus === 'paid') return <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 font-black uppercase">Paid</span>;
        if (paymentStatus === 'failed') return <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30 font-black uppercase">Payment Failed</span>;
        return <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/30 font-black uppercase">Pending Payment</span>;
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 p-4 md:p-8 font-sans">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Header */}
                <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 p-8 rounded-3xl border border-blue-500/20 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                            Fan Discovery Center
                        </h1>
                        <p className="text-blue-300/60 font-medium mt-1 uppercase tracking-widest text-xs">
                            Find your next live experience
                        </p>
                    </div>
                    <div className="flex items-center gap-2 bg-[#0a0a0a]/50 p-1.5 rounded-2xl border border-neutral-800">
                        <button
                            onClick={() => setActiveTab('events')}
                            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === 'events' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-neutral-400 hover:text-white'}`}
                        >
                            Events
                        </button>
                        <button
                            onClick={() => setActiveTab('myBookings')}
                            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all relative ${activeTab === 'myBookings' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-neutral-400 hover:text-white'}`}
                        >
                            My Tickets
                            {bookings.length > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 bg-blue-500 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full">
                                    {bookings.length}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-100 px-6 py-4 rounded-2xl">
                        {error}
                    </div>
                )}

                {/* ====== EVENTS TAB ====== */}
                {activeTab === 'events' && (
                    <div className="space-y-8">
                        {/* Map Section */}
                        <div className="space-y-4">
                            <h2 className="text-2xl font-black flex items-center gap-3">
                                Live Venues
                                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 uppercase font-black">
                                    {venues.length} Locations
                                </span>
                            </h2>
                            <VenueMap venues={venues} events={events} />
                        </div>

                        {/* Events List */}
                        <div className="space-y-6">
                            <h2 className="text-2xl font-black flex items-center gap-3">
                                Upcoming Performances
                            </h2>

                            {events.length === 0 ? (
                                <div className="bg-[#111111] p-20 rounded-3xl border border-neutral-800 text-center flex flex-col items-center">
                                    <h3 className="text-xl font-bold text-neutral-300">No events scheduled yet</h3>
                                    <p className="text-neutral-500 max-w-xs mt-2">Check back later for new performance announcements.</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {events.map(event => {
                                            const isBooked = bookedEventIds.has(event._id);
                                            return (
                                                <div key={event._id} className="bg-[#111111] p-6 rounded-3xl border border-neutral-800 hover:border-blue-500/30 transition-all group flex flex-col gap-4">
                                                    <div className="flex gap-6 items-center flex-1 w-full">
                                                        <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-neutral-800 text-center min-w-[100px] group-hover:bg-blue-900/10 transition-colors">
                                                            <span className="text-xs uppercase font-bold text-blue-400 block tracking-widest">
                                                                {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                                                            </span>
                                                            <span className="text-3xl font-black block leading-none my-1">
                                                                {new Date(event.date).toLocaleDateString('en-US', { day: '2-digit' })}
                                                            </span>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h3 className="text-xl font-bold text-neutral-200 truncate">{event.name}</h3>
                                                            <p className="text-sm text-neutral-500 mt-1">
                                                                {event.artist?.name || 'Artist TBA'}
                                                            </p>
                                                            <div className="flex flex-wrap gap-y-1 gap-x-4 mt-2">
                                                                <span className="text-sm text-neutral-500 flex items-center gap-1.5">
                                                                    <span className="text-emerald-500">📍</span> {event.venue?.name}
                                                                </span>
                                                                {event.ticketPrice > 0 ? (
                                                                    <span className="text-sm font-bold text-blue-400">${event.ticketPrice.toFixed(2)}</span>
                                                                ) : (
                                                                    <span className="text-sm font-bold text-emerald-400">Free</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-2">
                                                        {event.ticketLink && (
                                                            <a
                                                                href={event.ticketLink}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="flex-1 text-center py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl font-bold text-sm transition-all"
                                                            >
                                                                External Link
                                                            </a>
                                                        )}
                                                        {isBooked ? (
                                                            <div className="flex-1 text-center py-2.5 bg-emerald-600/20 border border-emerald-600/30 text-emerald-400 rounded-xl font-bold text-sm">
                                                                ✓ Booked
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => setSelectedEvent(event)}
                                                                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all active:scale-95"
                                                            >
                                                                Book Ticket
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Pagination Controls */}
                                    {pagination.all.pages > 1 && (
                                        <div className="flex justify-center items-center gap-4 mt-8 pb-8">
                                            <button
                                                onClick={() => setSearchParams({ page: currentPage - 1 })}
                                                disabled={currentPage === 1}
                                                className="px-6 py-2 bg-neutral-800 border border-neutral-700 rounded-xl font-bold hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                            >
                                                Previous
                                            </button>
                                            <span className="text-sm font-bold text-neutral-400">
                                                Page {pagination.all.page} of {pagination.all.pages}
                                            </span>
                                            <button
                                                onClick={() => setSearchParams({ page: currentPage + 1 })}
                                                disabled={currentPage === pagination.all.pages}
                                                className="px-6 py-2 bg-neutral-800 border border-neutral-700 rounded-xl font-bold hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ====== MY BOOKINGS TAB ====== */}
                {activeTab === 'myBookings' && (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-black">My Tickets</h2>

                        {bookings.length === 0 ? (
                            <div className="bg-[#111111] p-20 rounded-3xl border border-neutral-800 text-center flex flex-col items-center gap-3">
                                <div className="text-5xl">🎟️</div>
                                <h3 className="text-xl font-bold text-neutral-300">No tickets yet</h3>
                                <p className="text-neutral-500 max-w-xs">Go to Events tab to book your first ticket!</p>
                                <button
                                    onClick={() => setActiveTab('events')}
                                    className="mt-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all"
                                >
                                    Browse Events
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {bookings.map(booking => {
                                    const event = booking.event;
                                    if (!event) return null;
                                    const eventDate = new Date(event.date);
                                    return (
                                        <div key={booking._id} className="bg-[#111111] p-6 rounded-3xl border border-neutral-800 hover:border-blue-500/20 transition-all flex flex-col gap-4">
                                            <div className="flex justify-between items-start gap-2">
                                                <div>
                                                    <h3 className="text-lg font-bold text-neutral-200">{event.name}</h3>
                                                    <p className="text-sm text-neutral-500 mt-0.5">{event.artist?.name || 'Artist TBA'}</p>
                                                </div>
                                                {getPaymentBadge(booking.paymentStatus)}
                                            </div>
                                            <div className="bg-[#0a0a0a] rounded-2xl p-4 border border-neutral-800 space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-neutral-500">Date</span>
                                                    <span className="text-neutral-300">{eventDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-neutral-500">Venue</span>
                                                    <span className="text-neutral-300">{event.venue?.name}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-neutral-500">Amount Paid</span>
                                                    <span className="font-bold text-blue-400">{booking.amount > 0 ? `$${booking.amount.toFixed(2)}` : 'Free'}</span>
                                                </div>
                                            </div>
                                            {booking.paymentStatus === 'pending' && (
                                                <button
                                                    onClick={() => setSelectedEvent(event)}
                                                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold text-sm transition-all active:scale-95"
                                                >
                                                    Complete Payment
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Booking Modal */}
            {selectedEvent && (
                <BookingModal
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                    onSuccess={handleBookingSuccess}
                />
            )}
        </div>
    );
};

export default FanDashboard;
