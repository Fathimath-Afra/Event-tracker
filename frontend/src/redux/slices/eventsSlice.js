import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
    events: [],
    artistEvents: [],
    pagination: {
        all: { page: 1, pages: 1, total: 0 },
        artist: { page: 1, pages: 1, total: 0 }
    },
    loading: false,
    error: null,
};

// Async Thunks
export const fetchAllEvents = createAsyncThunk(
    'events/fetchAllEvents',
    async ({ page = 1, limit = 10 } = {}, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/api/events?page=${page}&limit=${limit}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch events');
        }
    }
);

export const fetchArtistEvents = createAsyncThunk(
    'events/fetchArtistEvents',
    async ({ token, page = 1, limit = 10 }, { rejectWithValue }) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };
            const response = await axios.get(`/api/events/artist?page=${page}&limit=${limit}`, config);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch artist events');
        }
    }
);

export const createEvent = createAsyncThunk(
    'events/createEvent',
    async ({ eventData, token }, { rejectWithValue }) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };
            const response = await axios.post('/api/events', eventData, config);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create event');
        }
    }
);

export const updateEvent = createAsyncThunk(
    'events/updateEvent',
    async ({ id, eventData, token }, { rejectWithValue }) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };
            const response = await axios.put(`/api/events/${id}`, eventData, config);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update event');
        }
    }
);

export const deleteEvent = createAsyncThunk(
    'events/deleteEvent',
    async ({ id, token }, { rejectWithValue }) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };
            await axios.delete(`/api/events/${id}`, config);
            return id;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to delete event');
        }
    }
);

const eventsSlice = createSlice({
    name: 'events',
    initialState,
    reducers: {
        clearEventError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // fetchAllEvents
            .addCase(fetchAllEvents.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAllEvents.fulfilled, (state, action) => {
                state.loading = false;
                state.events = action.payload.events;
                state.pagination.all = {
                    page: action.payload.page,
                    pages: action.payload.pages,
                    total: action.payload.totalEvents
                };
            })
            .addCase(fetchAllEvents.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // fetchArtistEvents
            .addCase(fetchArtistEvents.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchArtistEvents.fulfilled, (state, action) => {
                state.loading = false;
                state.artistEvents = action.payload.events;
                state.pagination.artist = {
                    page: action.payload.page,
                    pages: action.payload.pages,
                    total: action.payload.totalEvents
                };
            })
            .addCase(fetchArtistEvents.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // createEvent
            .addCase(createEvent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createEvent.fulfilled, (state, action) => {
                state.loading = false;
                state.artistEvents.push(action.payload);
            })
            .addCase(createEvent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // updateEvent
            .addCase(updateEvent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateEvent.fulfilled, (state, action) => {
                state.loading = false;
                state.artistEvents = state.artistEvents.map(event =>
                    event._id === action.payload._id ? action.payload : event
                );
            })
            .addCase(updateEvent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // deleteEvent
            .addCase(deleteEvent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteEvent.fulfilled, (state, action) => {
                state.loading = false;
                state.artistEvents = state.artistEvents.filter(event => event._id !== action.payload);
            })
            .addCase(deleteEvent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearEventError } = eventsSlice.actions;
export default eventsSlice.reducer;
