<template>
    <div class="profile-page">
        <div class="messenger">
            <div class="messenger-header">
                <div class="go-back">
                    <router-link to="/profile/">
                        <svg width="30px" height="30px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M15.7071 4.29289C16.0976 4.68342 16.0976 5.31658 15.7071 5.70711L9.41421 12L15.7071 18.2929C16.0976 18.6834 16.0976 19.3166 15.7071 19.7071C15.3166 20.0976 14.6834 20.0976 14.2929 19.7071L7.29289 12.7071C7.10536 12.5196 7 12.2652 7 12C7 11.7348 7.10536 11.4804 7.29289 11.2929L14.2929 4.29289C14.6834 3.90237 15.3166 3.90237 15.7071 4.29289Z" fill="#4f5d73"/></svg>
                    </router-link>
                </div>
                <h1>Мессенджер</h1>
            </div>
            <div class="messenger-chats">
                <div class="messenger-chat-item" v-for="user in users" :key="user.id">
                    <router-link :to="`/profile/messenger/${user.id}`" class="messenger-chat-user">
                        <div class="user-avatar">
                            <img v-if="user.photo" :src="`/storage/${user?.photo}`" />
                            <img v-else src="/storage/app/public/uploads/noavatar.png">
                        </div>
                        <div class="user-name">{{ user.name }}</div>
                    </router-link>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import { useUserStore } from '@/store/user'

    export default{
        data(){
            return{
                users: [],
            };
        },
        async created(){
            const userStore = useUserStore()
            userStore.Messenger().then(response => {
                this.users = response;
            }).catch(error => {
                console.log(error);
            }); 
        }
    }
</script>

<style scoped>
    @property --varColor {
        syntax: "<color>";
        inherits: true;
        initial-value: white;
    }
    .profile-page{
        max-width: 700px;
        margin: 60px auto;
        padding: 0px 5px 0px;
        background: #FFF;
        border-radius: 10px;
        box-shadow: 0px 10px 10px -5px #CCC;
    }
    .profile-page .messenger-header{
        margin: 0px 0px 20px 0px;
        display: flex;
        flex-wrap: wrap;
        padding: 15px;
        align-items: center;
    }
    .profile-page .messenger h1{
        margin: 0px 0px 0px 20px;
    }
    .profile-page .messenger .go-back a{
        text-decoration: none;
        border: none;
        display: block;
        padding: 6px;
        border-radius: 6px;
        transition: 250ms ease-out;
    }
    .profile-page .messenger .go-back:hover a{
        background: #F1F1F1;
    }
    .profile-page .messenger .messenger-chats{
        height: 600px;
        overflow-y: scroll;
        overflow-x: hidden;
        transition: --varColor .5s;
    }
    .profile-page .messenger .messenger-chats:hover{
        --varColor: #096da7;
    }
    .profile-page .messenger .messenger-chats::-webkit-scrollbar-button {
        width: 6px;
        height: 0;
    }
    .profile-page .messenger .messenger-chats::-webkit-scrollbar-track {
        background-color: transparent;
        border: none;
        border-radius: 0;
        margin: 4px 0 4px 4px;
    }
    .profile-page .messenger .messenger-chats::-webkit-scrollbar-thumb {
        border-radius: 5px;
        background: var(--varColor);
    }
    .profile-page .messenger .messenger-chats::-webkit-resizer {
        width: 0;
        height: 0;
    }
    .profile-page .messenger .messenger-chats::-webkit-scrollbar {
        width: 6px;
        background: #FFF;
    }
    .profile-page .messenger .messenger-chats .messenger-chat-item{
        padding: 10px;
        margin: 0px 10px 0px;
        border-bottom: 1px solid #F1F1F1;
        transition: 250ms ease-out;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
    }
    .profile-page .messenger .messenger-chats .messenger-chat-item:hover{
        background: #F1F1F1;
    }
    .profile-page .messenger .messenger-chats .messenger-chat-item .messenger-chat-user{
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        border: none;
        outline: none;
        text-decoration: none;      
        width: 100%; 
    }
    .messenger-chats .messenger-chat-item .messenger-chat-user .user-avatar{
        width: 80px;
        height: 80px;
        overflow: hidden;
        border-radius: 50%;
    }
    .messenger-chats .messenger-chat-item .messenger-chat-user .user-avatar img{
        max-width: 100%;
    }
    .messenger-chats .messenger-chat-item .messenger-chat-user .user-name{
        font-size: 16px;
        font-weight: 600;
        margin: 0px 0px 0px 20px;
    }
</style>