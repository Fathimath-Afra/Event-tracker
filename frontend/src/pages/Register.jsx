import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'user', // Default true user role
        genre: '',
        bio: ''
    });
    const [error, setError] = useState('');
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Handle genre if role is artist
        const submissionData = { ...formData };
        if (submissionData.role === 'artist' && submissionData.genre) {
            submissionData.genre = submissionData.genre.split(',').map(g => g.trim());
        }

        try {
            const user = await register(submissionData);
            if (user.role === 'admin') {
                navigate('/admin/venues');
            } else if (user.role === 'artist') {
                navigate('/artist/dashboard');
            } else {
                navigate('/fan/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to register');
        }
    };

    return (
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-neutral-100">
            <div className="max-w-md w-full space-y-8 bg-neutral-800 p-8 rounded-xl shadow-2xl border border-neutral-700 mt-10 mb-10">
                <div>
                    <h2 className="mt-2 text-center text-3xl font-extrabold text-blue-400">
                        Create an Account
                    </h2>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-red-900 border border-red-500 text-red-100 px-4 py-3 rounded relative" role="alert">
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}

                    <div className="rounded-md shadow-sm space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-neutral-300 mb-1">Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="appearance-none rounded-lg relative block w-full px-3 py-3 border border-neutral-600 bg-neutral-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            >
                                <option value="user">Fan / Normal User</option>
                                <option value="artist">Artist</option>
                            </select>
                        </div>

                        <div>
                            <input
                                name="name"
                                type="text"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                className="appearance-none rounded-lg relative block w-full px-3 py-3 border border-neutral-600 bg-neutral-700 placeholder-neutral-400 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="Full Name or Stage Name"
                            />
                        </div>
                        <div>
                            <input
                                name="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="appearance-none rounded-lg relative block w-full px-3 py-3 border border-neutral-600 bg-neutral-700 placeholder-neutral-400 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="Email address"
                            />
                        </div>
                        <div>
                            <input
                                name="password"
                                type="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="appearance-none rounded-lg relative block w-full px-3 py-3 border border-neutral-600 bg-neutral-700 placeholder-neutral-400 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="Password"
                            />
                        </div>

                        {formData.role === 'artist' && (
                            <div className="space-y-4 pt-4 border-t border-neutral-600">
                                <div>
                                    <input
                                        name="genre"
                                        type="text"
                                        value={formData.genre}
                                        onChange={handleChange}
                                        className="appearance-none rounded-lg relative block w-full px-3 py-3 border border-neutral-600 bg-neutral-700 placeholder-neutral-400 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                        placeholder="Genres (comma separated)"
                                    />
                                </div>
                                <div>
                                    <textarea
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleChange}
                                        rows="3"
                                        className="appearance-none rounded-lg relative block w-full px-3 py-3 border border-neutral-600 bg-neutral-700 placeholder-neutral-400 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                        placeholder="Short Biography"
                                    ></textarea>
                                </div>
                            </div>
                        )}
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-neutral-900 transition-colors"
                        >
                            Complete Registration
                        </button>
                    </div>

                    <div className="text-sm text-center">
                        <span className="text-neutral-400">Already have an account? </span>
                        <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300 transition-colors">
                            Sign in here
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
