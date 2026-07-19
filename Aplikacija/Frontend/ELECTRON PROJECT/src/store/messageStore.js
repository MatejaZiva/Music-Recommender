import { create } from "zustand";

let timeout;

const useMessageStore = create((set) => ({
  message: null,
  type: "success",

  showMessage: (text, type = "success", duration = 2000) => {
    clearTimeout(timeout);
    set({ message: text, 
        type: type
    });

    timeout = setTimeout(() => {
        set({
            message: null,
            type: "success"
        });
    }, duration);
  },

  clearMessage: () => set({ message: null }),
}));

export default useMessageStore;
