import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen relative overflow-hidden bg-[#030303] text-white">
            {/* Animated Background Mesh */}
            <div className="absolute inset-0 animate-mesh opacity-50 pointer-events-none" />

            {/* Ambient Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse-slow" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '-4s' }} />

            {/* Navigation Placeholder */}
            <nav className="relative z-10 flex justify-between items-center px-8 py-6">
                <div className="text-2xl font-black tracking-tighter flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-lg animate-pulse" />
                    SONAR
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate('/login')}
                        className="text-sm font-bold text-neutral-400 hover:text-white transition-colors"
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => navigate('/register')}
                        className="text-sm font-bold bg-white text-black px-6 py-2 rounded-full hover:bg-neutral-200 transition-all active:scale-95"
                    >
                        Get Started
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-40">
                <div className="text-center space-y-8 animate-float">
                    <div className="inline-block px-4 py-1.5 rounded-full glass border-white/20 text-xs font-black uppercase tracking-[0.2em] text-blue-400 animate-bounce">
                        Next-Gen Performance Tracking
                    </div>

                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-500 leading-tight">
                        Experience Music <br /> Like Never Before.
                    </h1>

                    <p className="max-w-2xl mx-auto text-lg md:text-xl text-neutral-400 font-medium leading-relaxed">
                        The ultimate bridge between legendary artists and their most dedicated fans.
                        Track performances, discover hidden venues, and never miss a beat.
                    </p>

                    <div className="flex flex-col md:flex-row justify-center items-center gap-6 pt-8">
                        <button
                            onClick={() => navigate('/register')}
                            className="group relative px-10 py-5 bg-blue-600 rounded-2xl font-black text-lg transition-all hover:bg-blue-500 hover:shadow-[0_0_40px_rgba(59,130,246,0.4)] active:scale-95"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                Start Your Journey
                                <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </span>
                        </button>
                        <button
                            onClick={() => navigate('/login')}
                            className="px-10 py-5 glass rounded-2xl font-black text-lg hover:bg-white/10 transition-all active:scale-95"
                        >
                            Explore Venues
                        </button>
                    </div>
                </div>

                {/* Feature Cards Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-40">
                    {/* Artist Card */}
                    <div
                        onClick={() => navigate('/register')}
                        className="group relative p-8 glass rounded-[2.5rem] cursor-pointer hover:border-blue-500/50 transition-all overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 space-y-4">
                            <div className="w-12 h-12 bg-blue-600/20 rounded-2xl flex items-center justify-center text-2xl">⚡</div>
                            <h3 className="text-3xl font-black tracking-tight">For Artists</h3>
                            <p className="text-neutral-400 font-medium pb-4">
                                Manage your global tour, coordinate with premium venues, and track your audience growth in real-time.
                            </p>
                            <span className="text-blue-400 font-bold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                                Manage My Command Center →
                            </span>
                        </div>
                    </div>

                    {/* Fan Card */}
                    <div
                        onClick={() => navigate('/register')}
                        className="group relative p-8 glass rounded-[2.5rem] cursor-pointer hover:border-purple-500/50 transition-all overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 space-y-4">
                            <div className="w-12 h-12 bg-purple-600/20 rounded-2xl flex items-center justify-center text-2xl">🔥</div>
                            <h3 className="text-3xl font-black tracking-tight">For Fans</h3>
                            <p className="text-neutral-400 font-medium pb-4">
                                Discover upcoming shows near you, explore interactive venue maps, and get exclusive access to tickets.
                            </p>
                            <span className="text-purple-400 font-bold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                                Join The Discovery Center →
                            </span>
                        </div>
                    </div>
                </div>
            </main>

            {/* Visual Decorative Element */}
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-30" />
        </div>
    );
};

export default LandingPage;
