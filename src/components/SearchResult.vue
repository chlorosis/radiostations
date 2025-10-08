<script setup lang="ts">
import type { Station } from '@/types';

const props = defineProps<{ station: Station }>();
</script>

<template>
    <div class="result">
        <div class="result-url"><a :href="props.station.url">{{
            props.station.name }}</a></div>

        <div class="result-tags"><span v-for="tag in props.station.tags" :key="tag" class="tag">
                {{ tag }}</span>
            <span class="no-result" v-if="props.station.tags.length < 1">No tags provided</span>

        </div>
    </div>
</template>

<style>
.result {
    display: flex column;
    align-items: center;

}


.result-url {
    padding: 0.5em 1em 0;
    margin: 1em 0 0;
    /* border-radius: 15px 15px 0 0; */
    overflow: hidden;
    white-space: nowrap;
    background-color: #333333;
}

.result-tags {
    /* height: 3em; */
    padding: 0 1em 1em;
    margin: 0 0em 1em;
    /* border-radius: 0 0 15px 15px; */
    white-space: nowrap;
    overflow: scroll;

    background-color: #333333;
}

.tag {
    font-size: 0.7em;
    margin: 0.2em;
    padding: 0.5em;
    border-radius: 15px;
    color: #111111;
    background-color: #555555;
}
</style>