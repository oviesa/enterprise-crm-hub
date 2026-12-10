import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';
import contacts from './contactsSlice';
import deals from './dealsSlice';
export default configureStore({ reducer: { auth, contacts, deals } });
