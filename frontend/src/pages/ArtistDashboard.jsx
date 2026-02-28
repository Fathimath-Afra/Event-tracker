import { useState, useEffect, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AuthContext from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchVenues, createVenue } from '../redux/slices/venuesSlice';
import { fetchArtistEvents, createEvent, updateEvent, deleteEvent, clearEventError } from '../redux/slices/eventsSlice';
import VenueMap from '../components/VenueMap';

const ArtistDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { venues } = useSelector((state) => state.venues);
    const { events, artistEvents, pagination, loading: eventsLoading, error: eventsError } = useSelector((state) => state.events);
    const { loading: venuesLoading, error: venuesError } = useSelector((state) => state.venues);

    const [searchParams, setSearchParams] = useSearchParams();
    const currentPage = parseInt(searchParams.get('page')) || 1;
    const itemsPerPage = 5;

    const [success, setSuccess] = useState('');

    // Toggle for forms
    const [showEventForm, setShowEventForm] = useState(false);
    const [showVenueForm, setShowVenueForm] = useState(false);
    const [editingEventId, setEditingEventId] = useState(null);

    // Event Form State
    const [eventData, setEventData] = useState({
        name: '',
        venueId: '',
        date: '',
        description: '',
        ticketLink: '',
        ticketPrice: ''
    });

    // Venue Form State
    const [venueData, setVenueData] = useState({
        name: '',
        address: '',
        longitude: '',
        latitude: '',
        capacity: ''
    });

    useEffect(() => {
        if (!user || user.role !== 'artist') {
            navigate('/');
            return;
        }

        dispatch(fetchVenues(user.token));
        dispatch(fetchArtistEvents({ token: user.token, page: currentPage, limit: itemsPerPage }));
    }, [user, navigate, dispatch, currentPage]);

    const handleEventChange = (e) => {
        setEventData({ ...eventData, [e.target.name]: e.target.value });
    };

    const handleVenueChange = (e) => {
        setVenueData({ ...venueData, [e.target.name]: e.target.value });
    };

    const handleEventSubmit = async (e) => {
        e.preventDefault();
        setSuccess('');
        dispatch(clearEventError());

        const token = user.token;

        if (editingEventId) {
            const resultAction = await dispatch(updateEvent({ id: editingEventId, eventData, token }));
            if (updateEvent.fulfilled.match(resultAction)) {
                setSuccess('Event updated successfully!');
                resetEventForm();
            }
        } else {
            const resultAction = await dispatch(createEvent({ eventData, token }));
            if (createEvent.fulfilled.match(resultAction)) {
                setSuccess('Event created successfully!');
                resetEventForm();
            }
        }
    };

    const handleVenueSubmit = async (e) => {
        e.preventDefault();
        setSuccess('');

        const payload = {
            name: venueData.name,
            address: venueData.address,
            capacity: venueData.capacity ? parseInt(venueData.capacity) : 0,
            coordinates: [parseFloat(venueData.longitude), parseFloat(venueData.latitude)]
        };

        const resultAction = await dispatch(createVenue({ venueData: payload, token: user.token }));

        if (createVenue.fulfilled.match(resultAction)) {
            setEventData({ ...eventData, venueId: resultAction.payload._id }); // Auto-select new venue
            setShowVenueForm(false);
            setVenueData({ name: '', address: '', longitude: '', latitude: '', capacity: '' });
            setSuccess('Venue created and selected!');
            setTimeout(() => setSuccess(''), 3000);
        }
    };

    const handleEdit = (event) => {
        setEditingEventId(event._id);
        const eventDate = new Date(event.date);
        // Format date for datetime-local input
        const formattedDate = eventDate.toISOString().slice(0, 16);

        setEventData({
            name: event.name,
            venueId: event.venue._id,
            date: formattedDate,
            description: event.description || '',
            ticketLink: event.ticketLink || '',
            ticketPrice: event.ticketPrice !== undefined ? event.ticketPrice : ''
        });
        setShowEventForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;

        const resultAction = await dispatch(deleteEvent({ id, token: user.token }));
        if (deleteEvent.fulfilled.match(resultAction)) {
            setSuccess('Event deleted');
            setTimeout(() => setSuccess(''), 3000);
        }
    };

    const resetEventForm = () => {
        setEventData({ name: '', venueId: '', date: '', description: '', ticketLink: '', ticketPrice: '' });
        setEditingEventId(null);
        setShowEventForm(false);
    };

    const handleGeocodeAddress = async () => {
        if (!venueData.address) {
            setError('Please enter an address first');
            return;
        }

        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(venueData.address)}`);
            const data = await response.json();

            if (data && data.length > 0) {
                setVenueData(prev => ({
                    ...prev,
                    longitude: parseFloat(data[0].lon).toFixed(6),
                    latitude: parseFloat(data[0].lat).toFixed(6)
                }));
                setError('');
                setSuccess('Coordinates retrieved successfully!');
                setTimeout(() => setSuccess(''), 3000);
            } else {
                setError('Address not found. Please try a more specific address.');
            }
        } catch (err) {
            setError('Failed to fetch coordinates. Please check your connection.');
        }
    };

    const loading = eventsLoading || venuesLoading;
    const error = eventsError || venuesError;

    if (loading && events.length === 0) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 p-4 md:p-8 font-sans">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Header */}
                <div className="bg-gradient-to-r from-purple-900/40 to-indigo-900/40 p-8 rounded-3xl border border-purple-500/20 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">
                            {user.name}'s Command Center
                        </h1>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {user.genre && user.genre.map((g, i) => (
                                <span key={i} className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 uppercase font-black">
                                    {g}
                                </span>
                            ))}
                        </div>
                        {user.bio && (
                            <p className="text-neutral-400 text-sm mt-3 max-w-md line-clamp-2 italic">
                                "{user.bio}"
                            </p>
                        )}
                        <p className="text-purple-300/60 font-medium mt-1 uppercase tracking-widest text-xs">
                            Manage Performances & Tours
                        </p>
                    </div>
                    <button
                        onClick={() => { resetEventForm(); setShowEventForm(!showEventForm); }}
                        className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-6 rounded-2xl transition-all shadow-lg shadow-purple-900/20 active:scale-95"
                    >
                        {showEventForm ? 'Cancel New Event' : 'Schedule New Performance'}
                    </button>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-100 px-6 py-4 rounded-2xl animate-pulse">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-100 px-6 py-4 rounded-2xl">
                        {success}
                    </div>
                )}

                {/* Map Section */}
                <div className="space-y-4">
                    <h2 className="text-2xl font-black flex items-center gap-3">
                        Venue Explorer
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 uppercase font-black">
                            {venues.length} Locations
                        </span>
                    </h2>
                    <VenueMap venues={venues} events={events} />
                </div>

                {/* Event Creation/Edit Form */}
                {showEventForm && (
                    <div className="bg-[#111111] p-8 rounded-3xl border border-neutral-800 shadow-2xl relative animate-in fade-in slide-in-from-top-4 duration-500">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 text-sm">
                                {editingEventId ? '✎' : '+'}
                            </span>
                            {editingEventId ? 'Refine Event Details' : 'Design New Experience'}
                        </h2>

                        <form onSubmit={handleEventSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest block mb-2">Event Title</label>
                                    <input
                                        name="name"
                                        required
                                        value={eventData.name}
                                        onChange={handleEventChange}
                                        placeholder="Epic Summer Tour 2024"
                                        className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-5 py-4 focus:border-purple-500/50 outline-none transition-all placeholder-neutral-700"
                                    />
                                </div>
                                <div>
                                    <div className="flex justify-between items-end mb-2">
                                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Select Venue</label>
                                        <button
                                            type="button"
                                            onClick={() => setShowVenueForm(!showVenueForm)}
                                            className="text-[10px] text-purple-400 hover:text-purple-300 font-black uppercase tracking-tighter"
                                        >
                                            + Or Establish New Venue
                                        </button>
                                    </div>
                                    <select
                                        name="venueId"
                                        required
                                        value={eventData.venueId}
                                        onChange={handleEventChange}
                                        className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-5 py-4 focus:border-purple-500/50 outline-none transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="">Select an existing venue...</option>
                                        {venues.map(v => (
                                            <option key={v._id} value={v._id}>{v.name} - {v.address}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest block mb-2">Schedule Date & Time</label>
                                    <input
                                        name="date"
                                        type="datetime-local"
                                        required
                                        value={eventData.date}
                                        onChange={handleEventChange}
                                        className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-5 py-4 focus:border-purple-500/50 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest block mb-2">Experience Description</label>
                                    <textarea
                                        name="description"
                                        value={eventData.description}
                                        onChange={handleEventChange}
                                        rows="4"
                                        placeholder="What should the fans expect?"
                                        className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-5 py-4 focus:border-purple-500/50 outline-none transition-all placeholder-neutral-700 resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest block mb-2">Ticket Purchase Link</label>
                                    <input
                                        name="ticketLink"
                                        type="url"
                                        value={eventData.ticketLink}
                                        onChange={handleEventChange}
                                        placeholder="https://ticketmaster.com/..."
                                        className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-5 py-4 focus:border-purple-500/50 outline-none transition-all placeholder-neutral-700"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest block mb-2">Ticket Price ($)</label>
                                    <input
                                        name="ticketPrice"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={eventData.ticketPrice}
                                        onChange={handleEventChange}
                                        placeholder="0.00 for free events"
                                        className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-5 py-4 focus:border-purple-500/50 outline-none transition-all placeholder-neutral-700"
                                    />
                                </div>
                                <div className="flex gap-4">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-purple-900/20 disabled:opacity-50"
                                    >
                                        {editingEventId ? 'Update Experience' : 'Deploy Performance'}
                                    </button>
                                    {editingEventId && (
                                        <button
                                            type="button"
                                            onClick={resetEventForm}
                                            className="px-6 py-4 border border-neutral-800 rounded-2xl hover:bg-neutral-800 transition-all font-bold"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>

                        {/* Integrated Venue Creation Form */}
                        {showVenueForm && (
                            <div className="mt-12 pt-12 border-t border-neutral-800 animate-in slide-in-from-bottom-4">
                                <h3 className="text-xl font-bold mb-6 text-emerald-400">Establish Universal Venue</h3>
                                <form onSubmit={handleVenueSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <input name="name" placeholder="Venue Name" required value={venueData.name} onChange={handleVenueChange} className="bg-[#0a0a0a] border border-neutral-800/50 rounded-xl px-4 py-3 outline-none" />
                                    <input name="address" placeholder="Physical Address" required value={venueData.address} onChange={handleVenueChange} className="bg-[#0a0a0a] border border-neutral-800/50 rounded-xl px-4 py-3 outline-none" />
                                    <div className="grid grid-cols-3 gap-3 col-span-1 md:col-span-2">
                                        <input name="longitude" type="number" step="any" placeholder="Long" required value={venueData.longitude} onChange={handleVenueChange} className="bg-[#0a0a0a] border border-neutral-800/50 rounded-xl px-4 py-3 outline-none" />
                                        <input name="latitude" type="number" step="any" placeholder="Lat" required value={venueData.latitude} onChange={handleVenueChange} className="bg-[#0a0a0a] border border-neutral-800/50 rounded-xl px-4 py-3 outline-none" />
                                        <button type="button" onClick={handleGeocodeAddress} className="bg-emerald-500/10 text-emerald-400 rounded-xl px-4 font-bold text-xs uppercase hover:bg-emerald-500/20 transition-colors">Fetch Location</button>
                                    </div>
                                    <input name="capacity" type="number" placeholder="Capacity" value={venueData.capacity} onChange={handleVenueChange} className="bg-[#0a0a0a] border border-neutral-800/50 rounded-xl px-4 py-3 outline-none" />
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl disabled:opacity-50"
                                        >
                                            Register Venue
                                        </button>
                                        <button type="button" onClick={() => setShowVenueForm(false)} className="px-4 py-3 text-neutral-500">Hide</button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </div>
                )}

                {/* My Events List */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-black flex items-center gap-3">
                        Artist Calendar
                        <span className="text-xs bg-neutral-800 text-neutral-400 py-1 px-3 rounded-full font-mono">
                            {pagination.artist.total} Upcoming
                        </span>
                    </h2>

                    {artistEvents.length === 0 ? (
                        <div className="bg-[#111111] p-20 rounded-3xl border border-neutral-800 text-center flex flex-col items-center">
                            <div className="w-20 h-20 bg-neutral-800 rounded-full flex items-center justify-center text-3xl mb-4">∅</div>
                            <h3 className="text-xl font-bold text-neutral-300">Quiet Calendar</h3>
                            <p className="text-neutral-500 max-w-xs mt-2">Schedule your next performance to start seeing it here.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 gap-4">
                                {artistEvents.map(event => (
                                    <div key={event._id} className="bg-[#111111] p-6 rounded-3xl border border-neutral-800 hover:border-purple-500/30 transition-all group flex flex-col md:flex-row justify-between items-center gap-6">
                                        <div className="flex gap-6 items-center flex-1 w-full">
                                            <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-neutral-800 text-center min-w-[100px] group-hover:bg-purple-900/10 transition-colors">
                                                <span className="text-xs uppercase font-bold text-purple-400 block tracking-widest">
                                                    {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                                                </span>
                                                <span className="text-3xl font-black block leading-none my-1">
                                                    {new Date(event.date).toLocaleDateString('en-US', { day: '2-digit' })}
                                                </span>
                                                <span className="text-[10px] text-neutral-500">
                                                    {new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-xl font-bold text-neutral-200 truncate">{event.name}</h3>
                                                <div className="flex flex-wrap gap-y-1 gap-x-4 mt-2">
                                                    <span className="text-sm text-neutral-500 flex items-center gap-1.5">
                                                        <span className="text-emerald-500">📍</span> {event.venue?.name}
                                                    </span>
                                                    {event.ticketPrice > 0 ? (
                                                        <span className="text-sm font-bold text-purple-400">${event.ticketPrice.toFixed(2)}</span>
                                                    ) : (
                                                        <span className="text-sm font-bold text-emerald-400">Free</span>
                                                    )}
                                                    {event.ticketLink && (
                                                        <a href={event.ticketLink} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline flex items-center gap-1">
                                                            🎫 Tickets Live
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 w-full md:w-auto">
                                            <button
                                                onClick={() => handleEdit(event)}
                                                className="flex-1 md:flex-none py-3 px-6 bg-neutral-800 hover:bg-neutral-700 rounded-2xl font-bold text-sm transition-all active:scale-95"
                                            >
                                                Modify
                                            </button>
                                            <button
                                                onClick={() => handleDelete(event._id)}
                                                className="flex-1 md:flex-none py-3 px-6 bg-red-900/10 hover:bg-red-900/20 text-red-500 rounded-2xl font-bold text-sm transition-all active:scale-95"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination Controls */}
                            {pagination.artist.pages > 1 && (
                                <div className="flex justify-center items-center gap-4 mt-8 pb-8">
                                    <button
                                        onClick={() => setSearchParams({ page: currentPage - 1 })}
                                        disabled={currentPage === 1}
                                        className="px-6 py-2 bg-neutral-800 border border-neutral-700 rounded-xl font-bold hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        Previous
                                    </button>
                                    <span className="text-sm font-bold text-neutral-400">
                                        Page {pagination.artist.page} of {pagination.artist.pages}
                                    </span>
                                    <button
                                        onClick={() => setSearchParams({ page: currentPage + 1 })}
                                        disabled={currentPage === pagination.artist.pages}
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
        </div>
    );
};

export default ArtistDashboard;
