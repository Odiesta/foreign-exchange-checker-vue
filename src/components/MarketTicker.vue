<script setup lang="ts">
import { ref, watch } from 'vue'
import { fetchRateHistory } from '@/services/frankfurter'
import getDateRange from '@/utils/getDateRange'
import { formatAmount } from '@/utils/formatAmount'
import { currencies } from '@/data/currencies'

const props = defineProps<{ base: string }>()

const tickerItems = ref<{ base: string; quote: string; rate: number; percentChange: number }[]>([])

const fetchTicker = async (base: string) => {
  const { from, to } = getDateRange('1W')
  const quotes = currencies
    .filter((c) => c.code !== base)
    .slice(0, 10)
    .map((c) => c.code)
  tickerItems.value = await Promise.all(
    quotes.map(async (quote) => {
      const history = await fetchRateHistory(base, quote, from, to)
      const prev = history[history.length - 2]?.rate ?? 0
      const last = history[history.length - 1]?.rate ?? 0
      const percentChange = prev === 0 ? 0 : ((last - prev) / prev) * 100
      return { base, quote, rate: last, percentChange }
    }),
  )
}

watch(() => props.base, fetchTicker, { immediate: true })
</script>

<template>
  <div class="relative overflow-hidden w-full">
    <div class="absolute top-0 left-0 bg-lime-500 px-4 py-3 z-10">
      <p class="flex items-center">
        <span class="h-3 w-3 bg-neutral-900 rounded-full inline-block mr-2"></span>LIVE MARKET
      </p>
    </div>
    <div class="flex text-neutral-50 w-max ticker-track">
      <div
        class="flex gap-2.5 bg-neutral-700 border border-neutral-500 p-3"
        v-for="item in tickerItems"
        :key="`${item.base}-${item.quote}`"
      >
        <p class="text-neutral-200">{{ item.base }}/{{ item.quote }}</p>
        <p class="text-neutral-50">
          {{ item.rate >= 1000 ? formatAmount(item.rate, 0) : item.rate }}
        </p>
        <p :class="[item.percentChange >= 0 ? 'text-green-500' : 'text-red-500']">
          {{ item.percentChange >= 0 ? '▲' : '▼' }} {{ item.percentChange.toFixed(2) }}%
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ticker-track {
  animation: marquee 25s linear infinite;
}

.ticker-track:hover {
  animation-play-state: paused;
}

@keyframes marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}
</style>
