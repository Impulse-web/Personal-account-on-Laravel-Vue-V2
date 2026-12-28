<template>
    <router-view v-slot="{ Component }">
        <transition name="route-fade" mode="out-in" appear>
            <component :is="Component" />
        </transition>
    </router-view>
</template>

<script>
export default{
    name: 'App',
}
</script>

<style scoped>
    .route-fade-enter-from,
    .route-fade-leave-to {
        opacity: 0;
        transform: translateX(20px);
    }
    .route-fade-enter-to,
    .route-fade-leave-from {
        opacity: 1;
        transform: translateX(0);
    }
    .route-fade-enter-active,
    .route-fade-leave-active {
        transition: all 0.4s ease;
    }
</style>