import { configureStore } from '@reduxjs/toolkit';
import venuesReducer from './slices/venuesSlice';
import eventsReducer from './slices/eventsSlice';
import bookingsReducer from './slices/bookingsSlice';

export const store = configureStore({
    reducer: {
        venues: venuesReducer,
        events: eventsReducer,
        bookings: bookingsReducer,
    },
});
