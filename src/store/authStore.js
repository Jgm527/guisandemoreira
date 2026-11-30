import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        dniusu: '',
        mailusu: '',
        passusu: '',
        token: null,
    }),
    actions: {
        setAuthData(dniusu, mailusu, passusu, token) {
            this.dniusu = dniusu;
            this.mailusu = mailusu;
            this.passusu = passusu;
            this.token = token;
        },
        logout() {
            this.dniusu = '';
            this.mailusu = '';
            this.passusu = '';
            this.token = null;
        }
    }
});