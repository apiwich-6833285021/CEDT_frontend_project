import { createSlice, PayloadAction } from '@reduxjs/toolkit';


export interface BookState {
  bookItems: BookingItem[];
}

const initialState: BookState = {
  bookItems: [],
};

const bookSlice = createSlice({
  name: 'book',
  initialState,
  reducers: {
    addBooking: (state, action: PayloadAction<BookingItem>) => {
      const newBooking = action.payload;
      
      // Check if booking with same venue and date already exists
      const existingIndex = state.bookItems.findIndex(
        (item) => item.venue === newBooking.venue && item.bookDate === newBooking.bookDate
      );
      
      if (existingIndex >= 0) {
        // Replace existing booking
        state.bookItems[existingIndex] = newBooking;
      } else {
        // Add new booking
        state.bookItems.push(newBooking);
      }
    },
    
    removeBooking: (state, action: PayloadAction<BookingItem>) => {
      const bookingToRemove = action.payload;
      
      // Remove booking matching nameLastname, tel, venue, and bookDate
      state.bookItems = state.bookItems.filter(
        (item) =>
          !(
            item.nameLastname === bookingToRemove.nameLastname &&
            item.tel === bookingToRemove.tel &&
            item.venue === bookingToRemove.venue &&
            item.bookDate === bookingToRemove.bookDate
          )
      );
    },

    updateBooking: (state, action) => {
        const { index, bookingItem } = action.payload;
        if (index >= 0 && index < state.bookItems.length) {
            state.bookItems[index] = bookingItem;
        }
    }
  },
});

export const { addBooking, removeBooking } = bookSlice.actions;
export { bookSlice };
export default bookSlice.reducer;
