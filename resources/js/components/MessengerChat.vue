<template>
    <div class="profile-page">
        <div class="dialogue">
            <div class="dialogue-header">
                <div class="go-messenger">
                    <router-link to="/profile/messenger">
                        <svg width="30px" height="30px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M15.7071 4.29289C16.0976 4.68342 16.0976 5.31658 15.7071 5.70711L9.41421 12L15.7071 18.2929C16.0976 18.6834 16.0976 19.3166 15.7071 19.7071C15.3166 20.0976 14.6834 20.0976 14.2929 19.7071L7.29289 12.7071C7.10536 12.5196 7 12.2652 7 12C7 11.7348 7.10536 11.4804 7.29289 11.2929L14.2929 4.29289C14.6834 3.90237 15.3166 3.90237 15.7071 4.29289Z" fill="#4f5d73"/></svg>
                    </router-link>
                </div>

                <div class="dialogue-receiver" v-if="receiverData">
                    <div class="receiver-photo">
                        <img v-if="receiverData.photo" :src="`/storage/${receiverData?.photo}`" />
                        <img v-else src="/storage/app/public/uploads/noavatar.png">                    
                    </div>
                    <div class="receiver-name">
                        {{ receiverData?.name }}
                    </div>
                </div>
                <div class="dialogue-receiver" v-else>
                    <div class="receiver-photo"></div>
                    <div class="receiver-name"></div>                    
                </div>

                <div v-if="isLoadingMessages" class="dialogue-loading-msg">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div> 
            </div>
            <div class="dialogue-messages" v-bind:data-loaded="loaded" ref="messagesContainer">
                <div v-for="message in messages" :key="message.id">
                    <div v-if="message.sender_id === userStore.user.id" class="message-item-line end">
                        <div class="message-item">
                            <div class="message-item-text">{{ message.text }}</div>
                            <div class="message-item-date">{{ message.created_at }}</div>
                        </div>
                    </div>

                    <div v-else class="message-item-line start">
                        <div class="message-item">
                            <div class="message-item-text">{{ message.text }}</div>
                            <div class="message-item-date">{{ message.created_at  }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="dialogue-footer">
                <div v-if="isFriendTyping" class="dialogue-typing">
                    <span>Печатает</span>
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>                 
                <div class="dialogue-form">
                    <input
                        type="text"
                        v-model="newMessage"
                        @keydown="sendTypingEvent"
                        @keyup.enter="sendMessage"
                        placeholder="Сообщение"
                    />

                    <button @click="sendMessage">
                        <svg width="34px" height="34px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16.1391 2.95907L7.10914 5.95907C1.03914 7.98907 1.03914 11.2991 7.10914 13.3191L9.78914 14.2091L10.6791 16.8891C12.6991 22.9591 16.0191 22.9591 18.0391 16.8891L21.0491 7.86907C22.3891 3.81907 20.1891 1.60907 16.1391 2.95907ZM16.4591 8.33907L12.6591 12.1591C12.5091 12.3091 12.3191 12.3791 12.1291 12.3791C11.9391 12.3791 11.7491 12.3091 11.5991 12.1591C11.3091 11.8691 11.3091 11.3891 11.5991 11.0991L15.3991 7.27907C15.6891 6.98907 16.1691 6.98907 16.4591 7.27907C16.7491 7.56907 16.7491 8.04907 16.4591 8.33907Z" fill="#bdc9d7"/>
                        </svg>                        
                    </button>
                </div>               
            </div>           
        </div>
    </div>
</template>


<script setup>
    import { nextTick, onMounted, ref, watch } from "vue";
    import { useUserStore } from '@/store/user'

    const userStore = useUserStore();

    const receiver = defineProps(['id'])
    const receiverData = ref(null);
    const currentUser = userStore.user.id;

    const messages = ref([]);

    const newMessage = ref("");
    const messagesContainer = ref(null);
    const isFriendTyping = ref(false);
    const isFriendTypingTimer = ref(null);
    const isLoadingMessages = ref(null);
    const loaded = ref(0);

    watch(messages, () => {
            nextTick(() => {
                messagesContainer.value.scrollTo({
                    top: messagesContainer.value.scrollHeight,
                    behavior: "instant",
                });
            });
        },
        { once: true }
    );

    const sendMessage = async () => {
        if (newMessage.value.trim() !== "") {

            await userStore.sendMessageDialogue(receiver.id, newMessage.value).then(response => {
                messages.value.push(response);
                newMessage.value = "";      
                
                ScrollMsgContainer();                    
            }).catch(error => {
                console.log(error);
            });   

        }
    };    

    const sendTypingEvent = () => {
        Echo.private(`messenger.${receiver.id}`).whisper("typing", {
            userID: currentUser
        });
    };    
 
    onMounted(async () =>{

        await userStore.Dialogue(receiver.id).then(response => {
            messages.value = response.messages;
            receiverData.value = response.receiver;          
        }).catch(error => {
            console.log(error);
        });       

        Echo.private(`messenger.${currentUser}`)
            .listen("MessageSent", (response) => {
                messages.value.push(response.message);
                ScrollMsgContainer();
            })
            .listenForWhisper("typing", (response) => {
                if(response.userID){
                    isFriendTyping.value = response.userID;
                }else{
                    isFriendTyping.value = receiver.id;
                }

                if (isFriendTypingTimer.value) {
                    clearTimeout(isFriendTypingTimer.value);
                }

                isFriendTypingTimer.value = setTimeout(() => {
                    isFriendTyping.value = false;
                }, 1000);
            });
        
        messagesContainer.value.addEventListener('scroll', handleScrollElement)     
    });   

    
    function handleScrollElement(e) {
        const top = e.target.scrollTop;

        if(top === 0 && loaded.value == 0){
            e.preventDefault();
            messagesContainer.value.scrollTop = 1;
            isLoadingMessages.value = 1;

            setTimeout(async function(){
                const msgs = messagesContainer.value.childElementCount;

                await userStore.loadMessageDialogue(receiver.id, msgs).then(response => {
                    messages.value = response.data.messages;
                    isLoadingMessages.value = 0;
                    loaded.value = response.data.loading;                  
                }).catch(error => {
                    console.log(error);
                }); 

            }, 1500);
        }
    }    
    
    function ScrollMsgContainer(){
        setTimeout(function() {
            messagesContainer.value.scrollTo({
                top: messagesContainer.value.scrollHeight,
                behavior: "smooth",
            });    
        }, 500); 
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
        padding: 0px 0px;
        background: #FFF;
        border-radius: 10px;
        box-shadow: 0px 10px 10px -5px #CCC;
    }
    .dialogue .dialogue-header{
        position: relative;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        padding: 15px;
        border-bottom: 1px solid #F1F1F1;
    }
    .dialogue .dialogue-header .go-messenger a{
        text-decoration: none;
        border: none;
        display: block;
        padding: 6px;
        border-radius: 6px;
        transition: 250ms ease-out;
    }
    .dialogue .dialogue-header .go-messenger a:hover{
        background: #F1F1F1;
    }
    .dialogue .dialogue-header .dialogue-receiver{
        display: flex;
        flex-wrap: wrap;
        align-items: center;  
        margin: 0px 0px 0px 20px;     
    }
    .dialogue .dialogue-header .dialogue-receiver .receiver-photo{
        width: 36px;
        height: 36px;
        margin: 0px 20px 0px 0px;
        overflow: hidden;
        border-radius: 50%;
    }
    .dialogue .dialogue-header .dialogue-receiver .receiver-photo img{
        width: 36px;
        height: 36px;
    }
    .dialogue .dialogue-header .dialogue-receiver .receiver-name{
        font-size: 16px;
        font-weight: 600;            
    }   
    .dialogue .dialogue-header .dialogue-loading-msg{
        position: absolute;
        top: 50%;
        transform: translate(0px, -50%);
        right: 15px;
        display: flex;
        flex-wrap: nowrap;
        gap: 5px;
    }
    .dialogue .dialogue-header .dialogue-loading-msg .dot{
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #dee3e9;
    }
    .dialogue .dialogue-header .dialogue-loading-msg .dot:nth-of-type(1) {
        animation: 0.5s blink infinite 0.3333s;
    }    
    .dialogue .dialogue-header .dialogue-loading-msg .dot:nth-of-type(2) {
        animation: 0.5s blink infinite 0.6666s;
    }
    .dialogue .dialogue-header .dialogue-loading-msg .dot:nth-of-type(3) {
        animation: 0.5s blink infinite 0.9999s;
    }
    @keyframes blink {
        50% {
            background: #096da7;
        }
    }     
    .dialogue .dialogue-messages{
        height: 600px;
        transition: --varColor .5s;
        overflow-y: scroll;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 20px;
    }
    .dialogue .dialogue-messages .message-item-line{
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
    }
    .dialogue .dialogue-messages .message-item-line.start{
        justify-content: flex-start;
    }
    .dialogue .dialogue-messages .message-item-line .message-item{
        background: #096da7;
        padding: 8px 12px 8px 12px;
        border-radius: 16px;
        color: #FFF;
    }
    .dialogue .dialogue-messages .message-item-line.start .message-item{
        background: #dee3e9;
        color: #343434;
    }
    .dialogue .dialogue-messages .message-item-line .message-item .message-item-text{
        margin-bottom: 6px;
    }
    .dialogue .dialogue-messages .message-item-line .message-item .message-item-date{
        text-align: right;
        font-size: 10px;
    }
    .dialogue .dialogue-messages:hover{
        --varColor: #096da7;
    }
    .dialogue .dialogue-messages::-webkit-scrollbar-button {
        width: 6px;
        height: 0;
    }
    .dialogue .dialogue-messages::-webkit-scrollbar-track {
        background-color: transparent;
        border: none;
        border-radius: 0;
        margin: 4px 0 4px 4px;
    }
    .dialogue .dialogue-messages::-webkit-scrollbar-thumb {
        border-radius: 5px;
        background: var(--varColor);
    }
    .dialogue .dialogue-messages::-webkit-resizer {
        width: 0;
        height: 0;
    }
    .dialogue .dialogue-messages::-webkit-scrollbar {
        width: 6px;
        background: #FFF;
    }    
    .dialogue .dialogue-footer{
        position: relative;
        padding: 30px 15px 15px;
    }
    .dialogue .dialogue-footer .dialogue-typing{
        position: absolute;
        top: 5px;
        display: flex;
        align-items: center;
        gap: 4px;
    }
    .dialogue .dialogue-footer .dialogue-typing span{
        margin: 0px 5px 0px 0px;
        color: #909cab;
        font-size: 13px;
    }
    .dialogue .dialogue-footer .dialogue-typing .dot{
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #909cab;
        animation: bounce 700ms infinite;
    }
    .dialogue .dialogue-footer .dialogue-typing .dot:nth-of-type(2) {
        animation-delay: 50ms;
    }
    .dialogue .dialogue-footer .dialogue-typing .dot:nth-of-type(3) {
        animation-delay: 100ms;
    }
    @keyframes bounce {
        0% { transform: translateY(0); }
        20% { transform: translateY(-3px); }
        40% { transform: translateY(0); }
    }      
    .dialogue .dialogue-footer .dialogue-form{
        padding: 0px 0px;
        border: 1px solid #096da7;
        border-radius: 6px;
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        overflow: hidden;
    }
    .dialogue .dialogue-footer .dialogue-form input[type="text"]{
        border: none;
        outline: none;
        width: 90%;
        padding: 15px;
    }
    .dialogue .dialogue-footer .dialogue-form button{
        border: none;
        outline: none;
        background: none;
        cursor: pointer;
        padding: 5px;
    }
    .dialogue .dialogue-footer .dialogue-form button svg path{
        transition: 250ms ease-out;
    }
    .dialogue .dialogue-footer .dialogue-form button:hover svg path{
        fill: #096da7;
    }     
</style>