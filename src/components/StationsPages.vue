<script setup lang="ts">
import SearchResult from './SearchResult.vue';
import type { Station } from '@/types';
const props = defineProps<{
    stations: Station[],
    numberOfStations: number,
}>();

const emit = defineEmits<{
    previous: [void];
    next: [void];
}>();
</script>

<template>
    <br />
    <button @click="emit('previous')">Previous</button>
    <button @click="emit('next')">Next</button>
    <div class="page">
        <SearchResult v-for="station in props.stations" :key="station.id" :station="station"></SearchResult>

    </div>

</template>
<style></style>