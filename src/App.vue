<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/vue'
import { TabGroup, TabList, Tab } from '@headlessui/vue'
import type { FavoriteItemType } from './types/FavoriteItemType'
import getDateRange from './utils/getDateRange.ts'
import type { ConversionLogItemType } from './types/ConversionLogItemType'
import { currencies } from './data/currencies.ts'
import HistoryPanel from './components/HistoryPanel.vue'
import CompareCurrency from './components/CompareCurrency.vue'
import FavoritesPanel from './components/FavoritesPanel.vue'
import LogPanel from './components/LogPanel.vue'
import { useLocalStorage } from './composables/useLocalStorage.ts'
import { fetchLatestRate, fetchComparisonRates, fetchRateHistory } from './services/frankfurter.ts'
import ConverterCard from './components/ConverterCard.vue'
import MarketTicker from './components/MarketTicker.vue'

const fromCurrency = ref('USD')
const sendAmount = ref('1000')
const toCurrency = ref('EUR')
const receiveAmount = ref('900')

const statusMessage = ref('')

const currentRate = ref(1)
const isLoading = ref(false)

const selectedRange = ref('1M')

const getRates = async (base: string, target: string) => {
  try {
    isLoading.value = false
    currentRate.value = await fetchLatestRate(base, target)
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = true
  }
}

const updateConversion = () => {
  const amount = parseFloat(sendAmount.value) || 0
  receiveAmount.value = (amount * currentRate.value).toFixed(2)
}

watch(
  [fromCurrency, toCurrency],
  async ([newBase, newTarget]) => {
    await getRates(newBase, newTarget)
    updateConversion()
    await loadComparisonRates(newBase)
  },
  { immediate: true },
)

watch(sendAmount, () => {
  updateConversion()
})

onMounted(async () => {
  await getRates(fromCurrency.value, toCurrency.value)
  updateConversion()
  await loadComparisonRates(fromCurrency.value)
})

const details = ['HISTORY', 'COMPARE', 'FAVORITES', 'LOG'] as const

const selectedDetail = useLocalStorage<(typeof details)[number]>(
  'selectedDetail',
  details[0] ?? 'HISTORY',
)

const comparisonRates = ref<Record<string, number>>({})

const loadComparisonRates = async (base: string) => {
  try {
    comparisonRates.value = await fetchComparisonRates(base)
  } catch (error) {
    console.error(error)
  }
}

const toggleFavorite = async (base: string, quote: string) => {
  const idx = favorites.value.findIndex((item) => item.base === base && item.quote === quote)

  if (idx !== -1) {
    favorites.value.splice(idx, 1)
    statusMessage.value = `${base}/${quote} removed from favorites`
  } else {
    if (base === quote) {
      favorites.value.push({
        base,
        quote,
        rate: 1,
        percentChange: 0,
      })
      statusMessage.value = `${base}/${quote} added to favorites`
      return
    }

    try {
      const { from, to } = getDateRange(selectedRange.value)
      const sortedRates = await fetchRateHistory(base, quote, from, to)
      const open = sortedRates[0]?.rate ?? 0
      const last = sortedRates[sortedRates.length - 1]?.rate ?? 0
      const percentChange = open === 0 ? 0 : ((last - open) / open) * 100
      favorites.value.push({
        base,
        quote,
        rate: last,
        percentChange,
      })
      statusMessage.value = `${base}/${quote} added to favorites`
    } catch (error) {
      console.error(error)
    }
  }
}

const isFavorite = (base: string, quote: string) => {
  return favorites.value.some((item) => item.base === base && item.quote === quote)
}

const favorites = useLocalStorage<FavoriteItemType[]>('favorites', [])
const conversionLog = useLocalStorage<ConversionLogItemType[]>('conversionLog', [])

watch(
  favorites,
  (value) => {
    localStorage.setItem('favorites', JSON.stringify(value))
  },
  { deep: true },
)

const logConversions = () => {
  conversionLog.value.unshift({
    id: crypto.randomUUID(),
    base: fromCurrency.value,
    quote: toCurrency.value,
    timestamp: new Date().toISOString(),
    sendAmount: Number(sendAmount.value),
    receiveAmount: Number(receiveAmount.value),
  })
  statusMessage.value = `Logged ${sendAmount.value} ${fromCurrency.value} to ${receiveAmount.value} ${toCurrency.value}`
}

watch(
  conversionLog,
  (value) => {
    localStorage.setItem('conversionLog', JSON.stringify(value))
  },
  { deep: true },
)

const deleteConversionLog = (log: ConversionLogItemType) => {
  conversionLog.value = conversionLog.value.filter((item) => item.id !== log.id)
}

const getDetailCount = (detail: string) => {
  if (detail === details[2]) return favorites.value.length
  else if (detail === details[3]) return conversionLog.value.length
  return null
}
</script>

<template>
  <div class="main-container min-h-screen bg-neutral-900 font-mono">
    <header class="">
      <div class="p-5 flex justify-between items-center">
        <img src="@/assets/images/logo.svg" alt="Foreign Exchange Checker Logo" />
        <div class="flex text-neutral-200 text-[10px] gap-2">
          <p>
            {{ currencies.length }} CURRENCIES
            <span class="" aria-hidden="true">·</span>
          </p>
          <p>
            EOD
            <span class="" aria-hidden="true">·</span>
          </p>
          <p>ECB DATA</p>
        </div>
      </div>
      <MarketTicker :base="fromCurrency" />
    </header>

    <main class="p-4 max-w-6xl mx-auto md:py-12">
      <section aria-labelledby="converter-heading">
        <h2 id="converter-heading" class="font-semibold text-neutral-50 text-xl">CHECK THE RATE</h2>

        <ConverterCard
          v-model:fromCurrency="fromCurrency"
          v-model:toCurrency="toCurrency"
          v-model:sendAmount="sendAmount"
          :receive-amount="receiveAmount"
          :currentRate="currentRate"
          :is-favorite="isFavorite(fromCurrency, toCurrency)"
          @toggle-favorite="toggleFavorite"
          @log-conversion="logConversions"
        />
      </section>

      <section aria-labelledby="details" class="text-neutral-50 mt-10">
        <Listbox
          as="div"
          v-model="selectedDetail"
          class="p-4 bg-neutral-700 border-neutral-400 border rounded-2xl sm:hidden"
        >
          <ListboxButton class="flex justify-between w-full text-base"
            >{{ selectedDetail }}
            <img src="@/assets/images/icon-chevron-down.svg" alt="Down Icon" class="w-5" />
          </ListboxButton>
          <ListboxOptions>
            <ListboxOption
              v-for="detail in details.filter((detail) => detail !== selectedDetail)"
              :key="detail"
              :value="detail"
              class="flex items-center gap-1.5"
            >
              {{ detail }}
              <span
                v-if="getDetailCount(detail)"
                class="bg-lime-800 text-lime-500 inline-flex items-center justify-center w-5 h-5 gap-1.5 text-[10px] rounded-full"
                >{{ getDetailCount(detail) }}</span
              >
            </ListboxOption>
          </ListboxOptions>
        </Listbox>

        <TabGroup
          class="hidden sm:block"
          :selected-index="details.indexOf(selectedDetail)"
          @change="(index) => (selectedDetail = details[index] ?? details[0])"
        >
          <TabList class="flex justify-center">
            <Tab as="template" v-for="detail in details" :key="detail" v-slot="{ selected }">
              <button
                type="button"
                class="px-4 py-3 border-b-2 focus:outline-0 inline-flex items-center gap-1.5 focus:outline-none focus:border-2 focus:rounded-xl cursor-pointer"
                :class="selected ? 'border-lime-500' : 'border-neutral-600'"
              >
                {{ detail }}
                <span
                  v-if="getDetailCount(detail)"
                  class="bg-lime-800 text-lime-500 inline-flex items-center justify-center w-5 h-5 gap-1.5 text-[10px] rounded-full"
                  >{{ getDetailCount(detail) }}</span
                >
              </button>
            </Tab>
          </TabList>
        </TabGroup>
      </section>

      <HistoryPanel
        v-if="selectedDetail === details[0]"
        :base="fromCurrency"
        :quotes="toCurrency"
        v-model:selected-range="selectedRange"
      />

      <CompareCurrency
        v-if="selectedDetail === details[1]"
        :fromCurrency="fromCurrency"
        :sendAmount="sendAmount"
        @toggle-favorite="toggleFavorite"
        :favorites="favorites"
        :currencies="currencies"
        :comparison-rates="comparisonRates"
      />

      <FavoritesPanel
        v-if="selectedDetail === details[2]"
        :favorites="favorites"
        @toggle-favorite="toggleFavorite"
      />

      <LogPanel
        v-if="selectedDetail === details[3]"
        :conversion-log="conversionLog"
        @delete-log="deleteConversionLog"
        @clear-all="conversionLog = []"
      />

      <p class="sr-only" aria-live="polite">{{ statusMessage }}</p>
    </main>
  </div>
</template>

<style scoped></style>
