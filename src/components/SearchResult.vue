<script setup lang="ts">
import type { Station } from '@/types';

const props = defineProps<{ station: Station }>();
</script>

<template>
    <div><a v-bind:href="props.station.url">{{ props.station.name }}</a>
        <span>{{ props.station.tags }}</span>
    </div>
</template>

<style></style>