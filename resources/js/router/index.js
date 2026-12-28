import { createRouter, createWebHistory } from "vue-router";
import Home from '../components/Home.vue';
import Profile from '../components/Profile.vue';
import Login from '../components/Login.vue';
import Messenger from '../components/Messenger.vue';
import MessengerChat from '../components/MessengerChat.vue';
import EditProfile from '../components/EditProfile.vue';
import { useUserStore } from '@/store/user'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },  
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { 
      requiresAuth: true
    }
  },
  {
    path: '/profile/:id/edit',
    name: 'EditProfile',
    component: EditProfile,
    meta: { 
      requiresAuth: true
    }
  },  
  {
    path: '/profile/messenger',
    name: 'Messenger',
    component: Messenger,
    meta: { 
      requiresAuth: true
    }
  },  
  {
    path: '/profile/messenger/:id',
    name: 'MessengerChat',
    component: MessengerChat,
    meta: { 
      requiresAuth: true
    },
    props: true
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !token) {
    next({
      name: 'Login'
    });
  } else {
    next()
  }
})

export default router;