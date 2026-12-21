<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import CurrencyInput from './components/CurrencyInput.vue'
import CurrencySelect from './components/CurrencySelect.vue'
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/vue'
import { TabGroup, TabList, Tab } from '@headlessui/vue'
import starIcon from './assets/images/icon-star.svg'
import starIconFilled from './assets/images/icon-star-filled.svg'
import type { FavoriteItemType } from './types/FavoriteItemType'
import getDateRange from './utils/getDatRange.ts'
import type { ConversionLogItemType } from './types/ConversionLogItemType'
import { currencies } from './data/currencies.ts'
import HistoryPanel from './components/HistoryPanel.vue'
import CompareCurrency from './components/CompareCurrency.vue'
import FavoritesPanel from './components/FavoritesPanel.vue'
import LogPanel from './components/LogPanel.vue'

const fromCurrency = ref('USD')
const sendAmount = ref('1000')
const toCurrency = ref('EUR')
const receiveAmount = ref('900')

const currentRate = ref(1)
const isLoading = ref(false)

const selectedRange = ref('1M')

const getRates = async (base: string, target: string) => {
  if (base === target) {
    currentRate.value = 1
    return
  }

  try {
    isLoading.value = false
    const res = await fetch(`https://api.frankfurter.dev/v2/rate/${base}/${target}`)
    if (!res.ok) throw new Error('Failed to fetch rates')
    const data = await res.json()
    currentRate.value = data.rate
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
    await fetchComparisonRates(newBase)
  },
  { immediate: true },
)

watch(sendAmount, () => {
  updateConversion()
})

onMounted(async () => {
  await getRates(fromCurrency.value, toCurrency.value)
  updateConversion()
  await fetchComparisonRates(fromCurrency.value)
})

const swapCurrencies = () => {
  const temp = fromCurrency.value
  fromCurrency.value = toCurrency.value
  toCurrency.value = temp
}

const details = ['HISTORY', 'COMPARE', 'FAVORITES', 'LOG']

const selectedDetail = ref(details[1])

const comparisonRates = ref<Record<string, number>>({})

const fetchComparisonRates = async (base: string) => {
  try {
    const res = await fetch(`https://api.frankfurter.dev/v2/rates?base=${base}`)
    if (!res.ok) throw new Error('Failed to fetch rates')
    const data = await res.json()
    comparisonRates.value = Object.fromEntries(
      data.map((item: { quote: string; rate: number }) => [item.quote, item.rate]),
    )
  } catch (error) {
    console.error(error)
  }
}

const toggleFavorite = async (base: string, quote: string) => {
  const idx = favorites.value.findIndex((item) => item.base === base && item.quote === quote)

  if (idx !== -1) {
    favorites.value.splice(idx, 1)
  } else {
    try {
      const { from, to } = getDateRange(selectedRange.value)
      const res = await fetch(
        `https://api.frankfurter.dev/v2/rates?base=${base}&quotes=${quote}&from=${from}&to=${to}`,
      )
      if (!res.ok) throw new Error('Failed to fetch rates')
      const data = await res.json()
      const sortedRates = data.sort((a: { date: string }, b: { date: string }) =>
        a.date.localeCompare(b.date),
      )
      const open = sortedRates[0]?.rate ?? 0
      const last = sortedRates[sortedRates.length - 1]?.rate ?? 0
      const percentChange = open === 0 ? 0 : ((last - open) / open) * 100
      favorites.value.push({
        base,
        quote,
        rate: last,
        percentChange,
      })
    } catch (error) {
      console.error(error)
    }
  }
}

const isFavorite = (base: string, quote: string) => {
  return favorites.value.some((item) => item.base === base && item.quote === quote)
}

const favorites = ref<FavoriteItemType[]>(JSON.parse(localStorage.getItem('favorites') || '[]'))
const conversionLog = ref<ConversionLogItemType[]>(
  JSON.parse(localStorage.getItem('conversionLog') || '[]'),
)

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
  <div class="main-container bg-neutral-900 font-mono">
    <header class="p-4">
      <img src="@/assets/images/logo.svg" alt="Foreign Exchange Checker Logo" />
    </header>

    <main class="p-4">
      <section aria-labelledby="converter-heading">
        <h2 id="converter-heading" class="font-semibold text-neutral-50 text-xl">CHECK THE RATE</h2>

        <form class="bg-neutral-700 rounded-2xl pb-4">
          <div class="p-4 flex flex-col gap-4 mt-4 sm:flex-row sm:items-center">
            <div
              class="relative bg-neutral-600 border-neutral-500 border p-4 rounded-2xl flex flex-col gap-5"
            >
              <p class="text-neutral-100">SEND</p>
              <div class="flex justify-between items-center">
                <CurrencyInput v-model="sendAmount" class="text-neutral-50" />
                <CurrencySelect v-model="fromCurrency" :currencies="currencies" />
              </div>
            </div>

            <div
              class="bg-neutral-600 border-neutral-500 border mx-auto flex items-center justify-center w-12 h-12 rounded-xl sm:shrink-0"
            >
              <button type="button" @click="swapCurrencies">
                <img src="@/assets/images/icon-exchange-vertical.svg" alt="Swap currencies" />
              </button>
            </div>

            <div
              class="relative bg-neutral-600 border-neutral-500 border p-4 rounded-2xl flex flex-col gap-5"
            >
              <p class="text-neutral-100">RECEIVE</p>
              <div class="flex justify-between">
                <CurrencyInput v-model="receiveAmount" class="text-lime-500" readonly />
                <CurrencySelect v-model="toCurrency" :currencies="currencies" />
              </div>
            </div>
          </div>

          <svg class="w-full h-[1px] my-2" xmlns="http://www.w3.org/2000/svg">
            <!-- 8 is the dash length, 6 is the space between dashes -->
            <line
              x1="0"
              y1="0"
              x2="100%"
              y2="0"
              stroke="currentColor"
              stroke-dasharray="8 6"
              class="text-neutral-400"
            />
          </svg>

          <div class="sm:flex sm:justify-between sm:items-center sm:px-5 sm:py-4">
            <p class="text-center text-neutral-50 text-[10px] sm:text-xs">
              1 {{ fromCurrency }} = {{ currentRate.toFixed(4) }} {{ toCurrency }}
            </p>
            <div class="flex items-center justify-center gap-2 mt-4 sm:mt-0">
              <button
                type="button"
                class="bg-lime-500 py-2 px-3 rounded-xl flex items-center gap-2"
                @click="toggleFavorite(fromCurrency, toCurrency)"
                :aria-pressed="isFavorite(fromCurrency, toCurrency)"
              >
                <img
                  :src="isFavorite(fromCurrency, toCurrency) ? starIconFilled : starIcon"
                  alt="Add to favorites"
                  class="w-4 h-4"
                />FAVORITED
              </button>
              <button
                type="button"
                class="border border-lime-500 text-neutral-50 py-2 px-3 rounded-xl"
                @click="logConversions"
              >
                LOG CONVERSION
              </button>
            </div>
          </div>
        </form>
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
                class="px-4 py-3 border-b focus:outline-0 inline-flex items-center gap-1.5"
                :class="selected ? 'border-lime-500' : 'border-neutral-500'"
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
    </main>
  </div>
</template>

<style scoped></style>
