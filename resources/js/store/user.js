import { defineStore } from 'pinia';
import axios from 'axios'

export const useUserStore = defineStore('user', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('user')) || null,
        token: null,
        isAuthenticated: false
    }),
    actions: {
        async login({ email, password }) {
            const response = await axios.post('/api/login', { email, password })

            this.user = response.data.user;
            this.token = response.data.token;
            this.isAuthenticated = true;
            
            localStorage.setItem('user', JSON.stringify(response.data.user));
            localStorage.setItem('token', response.data.token);
        },

       async logout() {
            await axios.post('/api/logout')

            this.user = null;
            this.token = null;
            this.isAuthenticated = false;
            localStorage.removeItem('token');
            localStorage.removeItem('user');

        },
        
        async fetchUserProfile() {

            const token = localStorage.getItem('token');
            
            if(token){
                const response = await axios.get('/api/profile', {
                    headers: { 
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                        Accept: 'application/json',
                    }
                })
                
                this.isAuthenticated = true;
                return response.data;
            }
        },

        async updateProfile(data) {
            const response = await axios.post('/api/profile', data, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                    Accept: 'application/json',
                }
            })

            localStorage.setItem('user', JSON.stringify(response.data.user));
            return response.data;
        },

        async Messenger(){
            const response = await axios.get('/api/profile/messenger', {
                headers: { 
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                    Accept: 'application/json',
                }
            })

            return response.data;
        },

        async Dialogue(receiver_id){

            const response = await axios.get('/api/profile/messenger/' + receiver_id, {
                headers: { 
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                    Accept: 'application/json',
                }
            });

            return response.data;
        },

        async sendMessageDialogue(receiver_id, message){
            const response = await axios.post('/api/profile/messenger/' + receiver_id, {
                    message: message           
                },{
                    headers: { 
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                        Accept: 'application/json',
                    }
                }
            );

            return response.data;
        },

        async loadMessageDialogue(receiver_id, msgs){
            const response = await axios.get('/api/profile/messenger/' + receiver_id, 
                {
                    params: { msgs: msgs }
                },{
                    headers: { 
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                        Accept: 'application/json',
                    }
                }
            );

            return response;    
        }
    }
})