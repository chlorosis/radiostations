<script setup lang="ts">
import SearchResult from './SearchResult.vue';
import type { Station } from '@/types';
const props = defineProps<{
    stations: Station[],
    numberOfStations: number,
    current_page: number,
    pages: number
}>();

const emit = defineEmits<{
    previous: [void];
    next: [void];
}>();
</script>

<template>
    <div class="buttons-container">
        <button v-if="(stations.length > 0)" @click="emit('previous')">🠰</button>
        <button v-if="(stations.length > 0)" @click="emit('next')">🠲</button>
    </div>
    <div class="page">
        <SearchResult v-for="station in props.stations" :key="station.id" :station="station"></SearchResult>
        <h2 class="no-result" v-if="(stations.length <= 0)">No stations found for these tags</h2>
        <div class="page-number" v-if="(stations.length > 0)">{{ current_page }} / {{ pages }}</div>
    </div>

</template>
<style scoped>
.buttons-container {
    display: flex;
    justify-content: space-around;
}

.page-number {
    display: flex;
    justify-content: center;
    font-size: 1.5em;
    padding-bottom: 0.5em;
}

.no-result {
    width: 100%;
    text-align: center;
    padding-bottom: 1em;
}

button {
    width: 20%;
    height: 2em;
    margin: 1ch 0;
    padding-top: 0.2em;
    border: 0px solid transparent;
    border-radius: 20px;
    background-color: #444444;
    font-size: 2em;
    font-weight: bold;
    color: rgb(214, 153, 22);
}

button:active {
    background-color: #666666
}

.page {
    display: flex column;
}
</style>