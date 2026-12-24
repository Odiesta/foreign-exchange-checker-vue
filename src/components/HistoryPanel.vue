<script setup lang="ts">
import type { RateStatsType } from '@/types/RateStatsType.ts'
import RateChart from './RateChart.vue'
import { ref } from 'vue'
import formatRate from '@/utils/formatRate.ts'

const props = defineProps<{ base: string; quotes: string }>()
const ranges = ['1D', '1W', '1M', '3M', '1Y', '5Y']

const selectedRange = defineModel<string>('selectedRange', { default: '1M' })

const rateStats = ref<RateStatsType | null>(null)
</script>

<template>
  <div v-if="base === quotes" class="py-10 flex flex-col items-center justify-center gap-4">
    <h2 class="text-neutral-100 text-xl p-4">No chart data available</h2>
    <p class="text-neutral-200 text-sm text-center p-4">
      We couldn't load rate history for {{ base }}/{{ quotes }} right now. This usually clears up in
      a minute.
    </p>
  </div>

  <section v-else aria-labelledby="history" class="mt-4 lg:mt-5">
    <div class="lg:flex lg:justify-between lg:items-center">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2.5 lg:gap-4">
        <div
          class="flex flex-col bg-neutral-700 border border-neutral-600 rounded-2xl px-5 py-3 gap-4"
        >
          <p class="text-neutral-50 opacity-70 text-sm">OPEN</p>
          <p class="text-neutral-50 text-xl">
            {{ formatRate(rateStats?.open ?? 0) }}
          </p>
        </div>
        <div
          class="flex flex-col bg-neutral-700 border border-neutral-600 rounded-2xl px-5 py-3 gap-4"
        >
          <p class="text-neutral-50 opacity-70 text-sm">LAST</p>
          <p class="text-neutral-50 text-xl">{{ formatRate(rateStats?.last ?? 0) }}</p>
        </div>
        <div
          class="flex flex-col bg-neutral-700 border border-neutral-600 rounded-2xl px-5 py-3 gap-4"
        >
          <p class="text-neutral-50 opacity-70 text-sm">CHANGE</p>
          <p
            class="text-xl"
            :class="[(rateStats?.change ?? 0) >= 0 ? 'text-green-500' : 'text-red-500']"
          >
            {{ (rateStats?.change ?? 0) > 0 ? '+' : '' }}{{ formatRate(rateStats?.change ?? 0) }}
          </p>
        </div>
        <div
          class="flex flex-col bg-neutral-700 border border-neutral-600 rounded-2xl px-5 py-3 gap-4"
        >
          <p class="text-neutral-50 opacity-70 text-sm">% CHANGE</p>
          <p
            class="text-xl"
            :class="[(rateStats?.percentChange ?? 0) >= 0 ? 'text-green-500' : 'text-red-500']"
          >
            {{ (rateStats?.percentChange ?? 0) >= 0 ? '▲' : '▼' }}
            {{ (rateStats?.percentChange ?? 0).toFixed(2) }}%
          </p>
        </div>
      </div>

      <div class="flex mt-5 lg:mt-0 text-neutral-200 bg-neutral-700 rounded-xl w-9/10 lg:w-auto">
        <button
          v-for="range in ranges"
          :key="range"
          type="button"
          class="px-4 py-3 text-xs sm:text-sm hover:bg-neutral-500 hover:text-neutral-50 rounded-xl"
          @click="selectedRange = range"
          :class="{ 'bg-neutral-500': selectedRange === range }"
        >
          {{ range }}
        </button>
      </div>
    </div>

    <div class="mt-4 text-neutral-50">
      <RateChart
        :base="props.base"
        :quotes="props.quotes"
        :selectedRange="selectedRange"
        @stats-updated="(newStats) => (rateStats = newStats)"
      />
    </div>
  </section>
</template>
