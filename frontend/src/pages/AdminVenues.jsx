import { useState, useEffect, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { fetchVenues, createVenue } from '../redux/slices/venuesSlice';

const AdminVenues = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { venues, loading, error } = useSelector((state) => state.venues);
    const [locationStatus, setLocationStatus] = useState('');

    // Form state for creating a new venue
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        longitude: '',
        latitude: '',
        capacity: ''
    });

    useEffect(() => {
        // Only allow admin
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }

        dispatch(fetchVenues(user.token));
    }, [user, navigate, dispatch]);

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            setLocationStatus('Geolocation is not supported by your browser');
            return;
        }

        setLocationStatus('Locating...');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setFormData(prev => ({
                    ...prev,
                    longitude: position.coords.longitude.toFixed(6),
                    latitude: position.coords.latitude.toFixed(6)
                }));
                setLocationStatus('Location acquired!');

                // Clear success message after 3 seconds
                setTimeout(() => setLocationStatus(''), 3000);
            },
            (error) => {
                setLocationStatus('Unable to retrieve your location');
                console.error(error);
            }
        );
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            name: formData.name,
            address: formData.address,
            capacity: formData.capacity ? parseInt(formData.capacity) : 0,
            coordinates: [parseFloat(formData.longitude), parseFloat(formData.latitude)]
        };

        const resultAction = await dispatch(createVenue({ venueData: payload, token: user.token }));

        if (createVenue.fulfilled.match(resultAction)) {
            // Clear form on success
            setFormData({
                name: '',
                address: '',
                longitude: '',
                latitude: '',
                capacity: ''
            });
        }
    };

    if (loading && venues.length === 0) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 p-4 md:p-8 font-sans">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#111111] p-8 rounded-2xl border border-neutral-800 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                    <div className="relative z-10">
                        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500 tracking-tight">
                            Venue Command Center
                        </h1>
                        <p className="text-neutral-400 mt-2 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Admin Access Enabled
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-6 py-4 rounded-xl flex items-center gap-3 shadow-lg" role="alert">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        <span className="font-medium">{error}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

                    {/* Create Venue Form Sidebar */}
                    <div className="xl:col-span-4 bg-[#111111] p-8 rounded-2xl border border-neutral-800 h-fit shadow-xl relative overflow-hidden group hover:border-neutral-700 transition-all duration-500">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500 transform origin-left"></div>

                        <h2 className="text-2xl font-bold mb-8 text-neutral-100 flex items-center gap-3">
                            <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                            Establish Venue
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Venue Identity</label>
                                <input
                                    name="name"
                                    type="text"
                                    required
                                    value={formData.name}
                                    placeholder="e.g. Madison Square Garden"
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-neutral-800 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-300"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Street Address</label>
                                <input
                                    name="address"
                                    type="text"
                                    required
                                    value={formData.address}
                                    placeholder="4 Pennsylvania Plaza, NY"
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-neutral-800 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-300"
                                />
                            </div>

                            <div className="p-5 bg-[#0a0a0a] rounded-xl border border-neutral-800 space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Geospatial Data</label>
                                    <button
                                        type="button"
                                        onClick={handleGetLocation}
                                        className="text-xs font-medium text-emerald-400 hover:text-emerald-300 bg-emerald-400/10 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1.5"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                        Auto-Detect
                                    </button>
                                </div>

                                {locationStatus && (
                                    <p className={`text-xs ${locationStatus.includes('acquired') ? 'text-emerald-500' : 'text-amber-500'}`}>
                                        {locationStatus}
                                    </p>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-neutral-500 uppercase">Longitude</span>
                                        <input
                                            name="longitude"
                                            type="number"
                                            step="any"
                                            required
                                            value={formData.longitude}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 bg-[#111111] border border-neutral-800 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-neutral-500 uppercase">Latitude</span>
                                        <input
                                            name="latitude"
                                            type="number"
                                            step="any"
                                            required
                                            value={formData.latitude}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 bg-[#111111] border border-neutral-800 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Maximum Capacity</label>
                                <input
                                    name="capacity"
                                    type="number"
                                    placeholder="e.g. 19500"
                                    value={formData.capacity}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-neutral-800 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-300"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-4 px-4 rounded-xl shadow-lg shadow-emerald-900/20 transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Deploying...' : 'Deploy Venue'}
                            </button>
                        </form>
                    </div>

                    {/* Venues Grid display */}
                    <div className="xl:col-span-8 space-y-6">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold text-neutral-100 flex items-center gap-3">
                                <span>Active Venues</span>
                                <span className="bg-neutral-800 text-neutral-400 py-1 px-3 rounded-full text-sm border border-neutral-700">
                                    {venues.length}
                                </span>
                            </h2>
                        </div>

                        {venues.length === 0 ? (
                            <div className="bg-[#111111] p-12 rounded-2xl border border-neutral-800 text-center flex flex-col items-center justify-center space-y-4">
                                <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                                </div>
                                <h3 className="text-xl font-medium text-neutral-300">No Venues Found</h3>
                                <p className="text-neutral-500 max-w-sm">Use the form to deploy your first venue onto the geospatial grid.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {venues.map((venue) => (
                                    <div key={venue._id} className="group bg-[#111111] p-6 rounded-2xl border border-neutral-800 hover:border-emerald-500/50 hover:bg-[#151515] transition-all duration-300 shadow-lg relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full -mr-4 -mt-4 transition-all duration-500 group-hover:bg-emerald-500/10"></div>

                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="font-bold text-xl text-neutral-100 group-hover:text-emerald-400 transition-colors line-clamp-1">{venue.name}</h3>
                                                    <p className="text-neutral-400 text-sm mt-1.5 flex items-start gap-1.5 line-clamp-2">
                                                        <svg className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                                        {venue.address}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-6 pt-5 border-t border-neutral-800 grid grid-cols-2 gap-4">
                                                <div className="bg-[#0a0a0a] rounded-lg p-3 border border-neutral-800/50">
                                                    <span className="text-[10px] text-neutral-500 uppercase tracking-wider block mb-1">Capacity</span>
                                                    <span className="font-semibold text-neutral-200 flex items-center gap-1.5">
                                                        <svg className="w-4 h-4 text-emerald-500/70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                                        {venue.capacity > 0 ? venue.capacity.toLocaleString() : 'Undisclosed'}
                                                    </span>
                                                </div>
                                                <div className="bg-[#0a0a0a] rounded-lg p-3 border border-neutral-800/50">
                                                    <span className="text-[10px] text-neutral-500 uppercase tracking-wider block mb-1 flex justify-between">
                                                        <span>Geodata</span>
                                                        <span className="text-emerald-500/50">Lng/Lat</span>
                                                    </span>
                                                    <span className="font-mono text-xs text-neutral-300 flex flex-col">
                                                        <span>{venue.location.coordinates[0].toFixed(4)}</span>
                                                        <span className="text-neutral-500">{venue.location.coordinates[1].toFixed(4)}</span>
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AdminVenues;
