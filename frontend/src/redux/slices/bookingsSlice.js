import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
    bookings: [],
    loading: false,
    error: null,
    paymentLoading: false,
    paymentError: null,
};

// Create a booking
export const createBooking = createAsyncThunk(
    'bookings/createBooking',
    async ({ eventId, token }, { rejectWithValue }) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.post('/api/bookings', { eventId }, config);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create booking');
        }
    }
);

// Process payment for a booking
export const processPayment = createAsyncThunk(
    'bookings/processPayment',
    async ({ bookingId, paymentData, token }, { rejectWithValue }) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.post(`/api/bookings/${bookingId}/pay`, paymentData, config);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Payment failed');
        }
    }
);

// Fetch user bookings
export const fetchUserBookings = createAsyncThunk(
    'bookings/fetchUserBookings',
    async (token, { rejectWithValue }) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.get('/api/bookings', config);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch bookings');
        }
    }
);

const bookingsSlice = createSlice({
    name: 'bookings',
    initialState,
    reducers: {
        clearBookingErrors: (state) => {
            state.error = null;
            state.paymentError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // createBooking
            .addCase(createBooking.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createBooking.fulfilled, (state, action) => {
                state.loading = false;
                state.bookings.unshift(action.payload);
            })
            .addCase(createBooking.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // processPayment
            .addCase(processPayment.pending, (state) => {
                state.paymentLoading = true;
                state.paymentError = null;
            })
            .addCase(processPayment.fulfilled, (state, action) => {
                state.paymentLoading = false;
                const updated = action.payload.booking;
                const idx = state.bookings.findIndex(b => b._id === updated._id);
                if (idx !== -1) state.bookings[idx] = updated;
            })
            .addCase(processPayment.rejected, (state, action) => {
                state.paymentLoading = false;
                state.paymentError = action.payload;
            })
            // fetchUserBookings
            .addCase(fetchUserBookings.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserBookings.fulfilled, (state, action) => {
                state.loading = false;
                state.bookings = action.payload;
            })
            .addCase(fetchUserBookings.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearBookingErrors } = bookingsSlice.actions;
export default bookingsSlice.reducer;
