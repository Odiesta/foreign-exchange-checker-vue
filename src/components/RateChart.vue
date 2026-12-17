<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Line } from 'vue-chartjs'
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type ScriptableContext,
} from 'chart.js'
import type { RateStatsType } from '@/types/RateStatsType'
import formatRate from '@/utils/formatRate'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

interface FrankfurterRateItem {
  date: string
  base: string
  quote: string
  rate: number
}

const props = defineProps(['base', 'quotes', 'selectedRange'])

const createUrlRates = (base: string, quotes: string, from: string, to: string): string => {
  return `https://api.frankfurter.dev/v2/rates?base=${base}&quotes=${quotes}&from=${from}&to=${to}`
}

const series = ref<FrankfurterRateItem[]>([])
const isLoading = ref(true)
const errorMsg = ref<string | null>(null)
const stats = computed<RateStatsType>(() => {
  const open = series.value[0]?.rate ?? 0
  const last = series.value[series.value.length - 1]?.rate ?? 0
  const change = last - open
  const percentChange = open === 0 ? 0 : ((last - open) / open) * 100

  return { open, last, change, percentChange }
})

const emit = defineEmits<{ statsUpdated: [stats: RateStatsType] }>()

const formatShortDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number)
  const dateObj = new Date(Date.UTC(year, month - 1, day))
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

const getDateRange = (range: string) => {
  const to = new Date()
  const from = new Date()

  switch (range) {
    case '1D':
      from.setDate(from.getDate() - 1)
      break
    case '1W':
      from.setDate(from.getDate() - 7)
      break
    case '1M':
      from.setMonth(from.getMonth() - 1)
      break
    case '3M':
      from.setMonth(from.getMonth() - 3)
      break
    case '6M':
      from.setMonth(from.getMonth() - 6)
      break
    case '1Y':
      from.setFullYear(from.getFullYear() - 1)
      break
    case '5Y':
      from.setFullYear(from.getFullYear() - 5)
      break
    default:
      break
  }
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}

const latestRateText = computed(() => {
  if (isLoading.value) return 'LOADING...'
  if (errorMsg.value) return 'ERROR LOADING RATE'
  if (!series.value.length) return 'NO DATA'

  const latest = series.value[series.value.length - 1]
  return `${formatRate(latest.rate)} · ${formatShortDate(latest.date)}`
})

const bounds = computed(() => {
  const values = series.value.map((d) => d.rate)
  if (!values.length) return { min: 0.84, max: 0.87 }

  const minVal = Math.min(...values)
  const maxVal = Math.max(...values)
  const padding = (maxVal - minVal) * 0.08 || 0.001

  return {
    min: minVal - padding,
    max: maxVal + padding,
  }
})

const chartData = computed<ChartData<'line'>>(() => ({
  labels: series.value.map((d) => d.date),
  datasets: [
    {
      label: 'USD/EUR',
      data: series.value.map((d) => d.rate),
      borderColor: '#a3e635',
      borderWidth: 2.25,
      tension: 0.12,
      fill: true,
      backgroundColor: (context: ScriptableContext<'line'>) => {
        const { ctx, chartArea } = context.chart
        if (!chartArea) return 'rgba(163, 230, 53, 0.15)'

        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
        gradient.addColorStop(0, 'rgba(163, 230, 53, 0.42)')
        gradient.addColorStop(0.55, 'rgba(132, 204, 22, 0.14)')
        gradient.addColorStop(1, 'rgba(132, 204, 22, 0.0)')
        return gradient
      },
      pointRadius: 0,
      pointHoverRadius: 5,
      pointHoverBackgroundColor: '#bef264',
      pointHoverBorderColor: '#121312',
      pointHoverBorderWidth: 2,
    },
  ],
}))

const chartOptions = computed<ChartOptions<'line'>>(() => {
  const totalPoints = series.value.length
  const midIndex = Math.floor((totalPoints - 1) / 2)

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    layout: {
      padding: {
        top: 6,
        right: 6,
        bottom: 0,
        left: 0,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#a1a1aa',
        bodyColor: '#bef264',
        borderColor: 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
        callbacks: {
          title: (items) => formatShortDate(String(items[0]?.label)),
          label: (item) => `1 ${props.base} = ${formatRate(Number(item.raw))} ${props.quotes}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#71717a',
          maxRotation: 0,
          autoSkip: false,
          font: {
            family: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            size: 12,
          },
          callback(_val, index) {
            const item = series.value[index]
            if (!item) return ''
            if (index === 0 || index === midIndex || index === totalPoints - 1) {
              return formatShortDate(item.date)
            }
            return ''
          },
        },
      },
      y: {
        min: bounds.value.min,
        max: bounds.value.max,
        border: {
          display: false,
          dash: [3, 6],
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.08)',
          tickBorderDash: [3, 6],
          lineWidth: 1,
        },
        ticks: {
          maxTicksLimit: 3,
          color: '#71717a',
          padding: 10,
          font: {
            family: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            size: 12,
          },
          callback: (val) => formatRate(Number(val)),
        },
      },
    },
  }
})

const fetchRates = async (base: string, quotes: string, range: string) => {
  try {
    isLoading.value = true
    errorMsg.value = null
    const { from, to } = getDateRange(range)
    const url = createUrlRates(base, quotes, from, to)
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const rawData: FrankfurterRateItem[] = await res.json()

    series.value = rawData
      .filter((item) => item.quote === quotes && typeof item.rate === 'number')
      .sort((a, b) => a.date.localeCompare(b.date))
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unknown error'
  } finally {
    isLoading.value = false
  }
}

watch(
  () => [props.base, props.quotes, props.selectedRange],
  ([newBase, newQuotes, newRange]) => fetchRates(newBase, newQuotes, newRange),
  { immediate: true },
)

watch(stats, (newStats) => emit('statsUpdated', newStats), { immediate: true })
</script>

<template>
  <div
    class="w-full max-w-full rounded-3xl border border-white/8 bg-linear-to-b from-[#121312] to-[#0d0e0d] p-6 pb-5 font-mono text-zinc-100 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
  >
    <div class="mb-5 flex items-baseline justify-between gap-4">
      <div class="text-xl font-semibold tracking-[0.14em] text-zinc-200">
        {{ props.base }}/{{ props.quotes }}
      </div>
      <div class="whitespace-nowrap text-xs uppercase tracking-[0.08em] text-zinc-400">
        {{ latestRateText }}
      </div>
    </div>

    <div class="relative h-[360px] w-full">
      <Line
        v-if="!isLoading && !errorMsg && series.length"
        :data="chartData"
        :options="chartOptions"
      />
      <div
        v-else
        class="flex h-full items-center justify-center text-xs tracking-widest text-zinc-500"
      >
        {{ isLoading ? 'FETCHING RATES...' : errorMsg || 'NO DATA AVAILABLE' }}
      </div>
    </div>
  </div>
</template>
