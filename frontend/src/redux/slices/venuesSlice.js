import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
    venues: [],
    loading: false,
    error: null,
};

// Async Thunks
export const fetchVenues = createAsyncThunk(
    'venues/fetchVenues',
    async (token, { rejectWithValue }) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };
            const response = await axios.get('/api/venues', config);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch venues');
        }
    }
);

export const createVenue = createAsyncThunk(
    'venues/createVenue',
    async ({ venueData, token }, { rejectWithValue }) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };
            const response = await axios.post('/api/venues', venueData, config);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create venue');
        }
    }
);

const venuesSlice = createSlice({
    name: 'venues',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // fetchVenues
            .addCase(fetchVenues.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchVenues.fulfilled, (state, action) => {
                state.loading = false;
                state.venues = action.payload;
            })
            .addCase(fetchVenues.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // createVenue
            .addCase(createVenue.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createVenue.fulfilled, (state, action) => {
                state.loading = false;
                state.venues.push(action.payload);
            })
            .addCase(createVenue.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default venuesSlice.reducer;
