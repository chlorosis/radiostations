<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue';
import { getStations, searchByTag } from "./idb.js";
import StationsPages from './components/StationsPages.vue';
import type { Station } from './types.js';
// import SearchResult from './components/SearchResult.vue';

/// TODO 
/// PAGES should start with 1 with any content and disappear if no stations found
const stations = shallowRef<Station[]>([]);
const displayedRecord = shallowRef<number>(0);
const searchField = shallowRef<string>("");
const currentPage = computed(() => Math.ceil(displayedRecord.value / 10) + 1)
const pages = computed(() => Math.ceil(stations.value.length / 10));

onMounted(async () => {
  stations.value = await getStations();
  console.log("Stations loaded:", stations.value.length);
});

async function search(search_value: string) {
  // console.log(searchField);
  if (search_value == "") {
    stations.value = await getStations();
    return;
  }
  //search by one tag
  if (search_value.split(",").length <= 1) {
    stations.value = await searchByTag(search_value.trim());
  }
  //search by multiple tags
  else {
    const search_arr = search_value.split(",");
    let results: Station[] = await searchByTag(search_arr[0]);
    for (let i = 1; i < search_arr.length; i++) {
      results = results.filter(station => station.tags.includes(search_arr[i].trim()));
    }
    stations.value = results;
  }
  displayedRecord.value = 0;
}

function previousPage(): void {
  if (displayedRecord.value == 0) return;
  displayedRecord.value -= 10;
}

function nextPage(): void {
  if (stations.value.length <= displayedRecord.value + 10) return;
  displayedRecord.value += 10;
}

</script>

<template>
  <header>
  </header>

  <main>
    <h1>Radiostations search</h1>
    <h3>Type in tags you'd like to look for, separated by commas</h3>
    <input v-model="searchField" type="text">
    <button @click="search(searchField)">Search by tags</button>
    <StationsPages @next="nextPage" @previous="previousPage"
      :stations="stations.slice(displayedRecord, displayedRecord + 10)" :number-of-stations="stations.length" />
    <div v-if="(stations.length > 0)">{{ currentPage }} / {{ pages }}</div>
  </main>
</template>

<style scoped></style>
