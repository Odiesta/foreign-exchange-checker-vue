<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import CurrencyInput from './components/CurrencyInput.vue'
import CurrencySelect from './components/CurrencySelect.vue'
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/vue'
import type { RateHistoryType } from './types/RateHistoryType'
import RateChart from './components/RateChart.vue'
import type { RateStatsType } from './types/RateStatsType'

const fromCurrency = ref('USD')
const sendAmount = ref('1000')
const toCurrency = ref('EUR')
const receiveAmount = ref('900')

const currentRate = ref(1)
const isLoading = ref(false)
const rateHistories = ref<RateHistoryType[]>([])

const ranges = ['1D', '1W', '1M', '3M', '6M', '1Y', '5Y']
const selectedRange = ref('1M')

const rateStats = ref<RateStatsType | null>(null)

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

const getRateHistory = async (from: string, to: string) => {
  try {
    isLoading.value = false
    const res = await fetch(
      `https://api.frankfurter.dev/v2/rates?base=${fromCurrency.value}&quotes=${toCurrency.value}&from=${from}&to=${to}`,
    )
    if (!res.ok) throw new Error('Failed to fetch rates')
    const data = await res.json()
    rateHistories.value = data as RateHistoryType[]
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

watch([fromCurrency, toCurrency], async ([newBase, newTarget]) => {
  await getRates(newBase, newTarget)
  updateConversion()
})

watch(sendAmount, () => {
  updateConversion()
})

onMounted(async () => {
  await getRates(fromCurrency.value, toCurrency.value)
  updateConversion()
})

const currencies = [
  { code: 'EUR', name: 'Euro', imageCode: 'eu' },
  { code: 'USD', name: 'US Dollar', imageCode: 'us' },
  { code: 'GBP', name: 'British Pound', imageCode: 'gb' },
  { code: 'JPY', name: 'Japanese Yen', imageCode: 'jp' },
  { code: 'CAD', name: 'Canadian Dollar', imageCode: 'ca' },
  { code: 'AUD', name: 'Australian Dollar', imageCode: 'au' },
  { code: 'CHF', name: 'Swiss Franc', imageCode: 'ch' },
  { code: 'CNY', name: 'Chinese Yuan', imageCode: 'cn' },
  { code: 'SEK', name: 'Swedish Krona', imageCode: 'se' },
  { code: 'NZD', name: 'New Zealand Dollar', imageCode: 'nz' },
  { code: 'IDR', name: 'Indonesian Rupiah', imageCode: 'id' },
  { code: 'AED', name: 'UAE Dirham', imageCode: 'ae' },
  { code: 'ARS', name: 'Argentine Peso', imageCode: 'ar' },
  { code: 'BDT', name: 'Bangladeshi Taka', imageCode: 'bd' },
  { code: 'BGN', name: 'Bulgarian Lev', imageCode: 'bg' },
  { code: 'BHD', name: 'Bahraini Dinar', imageCode: 'bh' },
  { code: 'BRL', name: 'Brazilian Real', imageCode: 'br' },
  { code: 'CLP', name: 'Chilean Peso', imageCode: 'cl' },
  { code: 'COP', name: 'Colombian Peso', imageCode: 'co' },
  { code: 'CZK', name: 'Czech Koruna', imageCode: 'cz' },
  { code: 'DKK', name: 'Danish Krone', imageCode: 'dk' },
  { code: 'EGP', name: 'Egyptian Pound', imageCode: 'eg' },
  { code: 'HKD', name: 'Hong Kong Dollar', imageCode: 'hk' },
  { code: 'HNL', name: 'Honduran Lempira', imageCode: 'hn' },
  { code: 'HTG', name: 'Haitian Gourde', imageCode: 'ht' },
  { code: 'HUF', name: 'Hungarian Forint', imageCode: 'hu' },
  { code: 'INR', name: 'Indian Rupee', imageCode: 'in' },
  { code: 'ISK', name: 'Icelandic Krona', imageCode: 'is' },
  { code: 'JOD', name: 'Jordanian Dinar', imageCode: 'jo' },
  { code: 'KES', name: 'Kenyan Shilling', imageCode: 'ke' },
  { code: 'KRW', name: 'South Korean Won', imageCode: 'kr' },
  { code: 'KWD', name: 'Kuwaiti Dinar', imageCode: 'kw' },
  { code: 'LBP', name: 'Lebanese Pound', imageCode: 'lb' },
  { code: 'XCD', name: 'East Caribbean Dollar', imageCode: 'lc' },
  { code: 'LKR', name: 'Sri Lankan Rupee', imageCode: 'lk' },
  { code: 'MAD', name: 'Moroccan Dirham', imageCode: 'ma' },
  { code: 'MXN', name: 'Mexican Peso', imageCode: 'mx' },
  { code: 'MYR', name: 'Malaysian Ringgit', imageCode: 'my' },
  { code: 'NGN', name: 'Nigerian Naira', imageCode: 'ng' },
  { code: 'NOK', name: 'Norwegian Krone', imageCode: 'no' },
  { code: 'NPR', name: 'Nepalese Rupee', imageCode: 'np' },
  { code: 'OMR', name: 'Omani Rial', imageCode: 'om' },
  { code: 'PEN', name: 'Peruvian Sol', imageCode: 'pe' },
  { code: 'PHP', name: 'Philippine Peso', imageCode: 'ph' },
  { code: 'PKR', name: 'Pakistani Rupee', imageCode: 'pk' },
  { code: 'PLN', name: 'Polish Zloty', imageCode: 'pl' },
  { code: 'QAR', name: 'Qatari Riyal', imageCode: 'qa' },
  { code: 'RON', name: 'Romanian Leu', imageCode: 'ro' },
  { code: 'RUB', name: 'Russian Ruble', imageCode: 'ru' },
  { code: 'SAR', name: 'Saudi Riyal', imageCode: 'sa' },
  { code: 'SGD', name: 'Singapore Dollar', imageCode: 'sg' },
  { code: 'THB', name: 'Thai Baht', imageCode: 'th' },
  { code: 'TRY', name: 'Turkish Lira', imageCode: 'tr' },
  { code: 'TWD', name: 'New Taiwan Dollar', imageCode: 'tw' },
  { code: 'UAH', name: 'Ukrainian Hryvnia', imageCode: 'ua' },
  { code: 'VND', name: 'Vietnamese Dong', imageCode: 'vn' },
  { code: 'ZAR', name: 'South African Rand', imageCode: 'za' },
]

const swapCurrencies = () => {
  const temp = fromCurrency.value
  fromCurrency.value = toCurrency.value
  toCurrency.value = temp
}

const details = ['HISTORY', 'COMPARE', 'FAVORITES', 'LOG']

const selectedDetail = ref(details[0])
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
          <div class="p-4 flex flex-col gap-4 mt-4">
            <div
              class="bg-neutral-600 border-neutral-500 border p-4 rounded-2xl flex flex-col gap-5"
            >
              <p class="text-neutral-100">SEND</p>
              <div class="flex justify-between">
                <CurrencyInput v-model="sendAmount" class="text-neutral-50" />
                <CurrencySelect v-model="fromCurrency" :currencies="currencies" />
              </div>
            </div>

            <div
              class="bg-neutral-600 border-neutral-500 border mx-auto flex items-center justify-center w-12 h-12 rounded-xl"
            >
              <button type="button" @click="swapCurrencies">
                <img src="@/assets/images/icon-exchange-vertical.svg" alt="Swap currencies" />
              </button>
            </div>

            <div
              class="bg-neutral-600 border-neutral-500 border p-4 rounded-2xl flex flex-col gap-5"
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

          <div>
            <p class="text-center text-neutral-50 text-[10px]">
              1 {{ fromCurrency }} = {{ currentRate.toFixed(4) }} {{ toCurrency }}
            </p>
            <div class="flex items-center justify-center gap-2 mt-4">
              <button
                type="button"
                class="bg-lime-500 py-2 px-3 rounded-xl flex items-center gap-2"
              >
                <img
                  src="@/assets/images/icon-star-black.svg"
                  alt="Add to favorites"
                  class="w-4 h-4"
                />FAVORITED
              </button>
              <button
                type="button"
                class="border border-lime-500 text-neutral-50 py-2 px-3 rounded-xl"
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
          class="p-4 bg-neutral-700 border-neutral-400 border rounded-2xl"
        >
          <ListboxButton class="flex justify-between w-full text-base"
            >{{ selectedDetail }}
            <img src="`@/assets/images/icon-chevron-down.svg`" alt="Down Icon" class="w-5" />
          </ListboxButton>
          <ListboxOptions>
            <ListboxOption v-for="detail in details" :key="detail" :value="detail">
              {{ detail }}
            </ListboxOption>
          </ListboxOptions>
        </Listbox>
      </section>

      <section aria-labelledby="history" class="mt-4">
        <div class="grid grid-cols-2 gap-2.5">
          <div
            class="flex flex-col bg-neutral-700 border border-neutral-600 rounded-2xl px-5 py-3 gap-4"
          >
            <p class="text-neutral-50 opacity-70 text-sm">OPEN</p>
            <p class="text-neutral-50 text-xl">{{ rateStats?.open.toFixed(4) }}</p>
          </div>
          <div
            class="flex flex-col bg-neutral-700 border border-neutral-600 rounded-2xl px-5 py-3 gap-4"
          >
            <p class="text-neutral-50 opacity-70 text-sm">LAST</p>
            <p class="text-neutral-50 text-xl">{{ rateStats?.last.toFixed(4) }}</p>
          </div>
          <div
            class="flex flex-col bg-neutral-700 border border-neutral-600 rounded-2xl px-5 py-3 gap-4"
          >
            <p class="text-neutral-50 opacity-70 text-sm">CHANGE</p>
            <p
              class="text-xl"
              :class="[(rateStats?.change ?? 0) >= 0 ? 'text-green-500' : 'text-red-500']"
            >
              {{ (rateStats?.change ?? 0) > 0 ? '+' : '' }}{{ rateStats?.change.toFixed(4) }}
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

        <div class="flex mt-5 text-neutral-200 bg-neutral-700 rounded-xl w-9/10">
          <button
            v-for="range in ranges"
            :key="range"
            type="button"
            class="px-4 py-3 hover:bg-neutral-500 hover:text-neutral-50 rounded-xl"
            @click="selectedRange = range"
            :class="{ 'bg-neutral-500': selectedRange === range }"
          >
            {{ range }}
          </button>
        </div>

        <div class="mt-4 text-neutral-50">
          <RateChart
            :base="fromCurrency"
            :quotes="toCurrency"
            :selectedRange="selectedRange"
            @stats-updated="(newStats) => (rateStats = newStats)"
          />
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped></style>
