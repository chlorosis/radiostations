<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue';
import { getStations, searchByTag } from "./idb.js";
import StationsPages from './components/StationsPages.vue';
import type { Station } from './types.js';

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
    <div class="container">
      <h1>Radiostations search</h1>
      <h3>Type in tags you'd like to look for, separated by commas</h3>
      <input class="search-bar" v-model="searchField" type="text">
      <button @click="search(searchField)">Search by tags</button>
      <StationsPages @next="nextPage" @previous="previousPage"
        :stations="stations.slice(displayedRecord, displayedRecord + 10)" :number-of-stations="stations.length"
        :pages="pages" :current_page="currentPage" />
    </div>
  </main>

</template>

<style scoped>
.search-bar {
  /* height: 3em; */
  width: 90%;
  align-self: center;
  font-size: 2em;
  border-radius: 15px;
  padding: 0ch 1ch;
}

h1,
h3 {
  text-align: center;
  margin: 0.5em 0.5em;

}

h1 {
  font-size: 2.2em;
  font-weight: bold;
}

h3 {
  font-size: 1em;
  margin: 0 1em 1em;

}

button {
  align-self: center;
  margin: 1ch 0;
  width: 90%;
  padding: 0.2em;
  border: 0px solid transparent;
  border-radius: 15px;
  background-color: #444444;
  font-size: 1.5em;
  font-weight: bold;
  color: var(--color-highlight);
}

button:active {
  background-color: #666666
}

.container {
  display: flex;
  flex-direction: column;
  /* padding: 3ch; */

  border-radius: 15px;
  background-color: #222222;
}
</style>
