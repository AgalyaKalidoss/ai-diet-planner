
import { db } from './db';

export const authService = {
  getCurrentUser: () => db.getCurrentSession(),
  isAuthenticated: () => !!db.getCurrentSession(),
  logout: () => db.logout()
};
