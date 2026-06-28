import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('userInfo')) || null,
  setUser: (userData) => {
    localStorage.setItem('userInfo', JSON.stringify(userData));
    set({ user: userData });
  },
  updateUser: (updatedData) => {
    set((state) => {
      if (state.user) {
        const newUser = { ...state.user, ...updatedData };
        localStorage.setItem('userInfo', JSON.stringify(newUser));
        return { user: newUser };
      }
      return state;
    });
  },
  logout: () => {
    localStorage.removeItem('userInfo');
    set({ user: null });
  },
}));

export default useAuthStore;
