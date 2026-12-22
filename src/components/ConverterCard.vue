<script setup lang="ts">
import { currencies } from '@/data/currencies'
import CurrencyInput from './CurrencyInput.vue'
import CurrencySelect from './CurrencySelect.vue'
import starIcon from '@/assets/images/icon-star.svg'
import starIconBlack from '@/assets/images/icon-star-black.svg'
import formatRate from '@/utils/formatRate.ts'

const fromCurrency = defineModel<string>('fromCurrency', { required: true })
const toCurrency = defineModel<string>('toCurrency', { required: true })
const sendAmount = defineModel<string>('sendAmount', { required: true })
defineProps<{ receiveAmount: string; currentRate: number; isFavorite: boolean }>()

const emit = defineEmits<{ toggleFavorite: [base: string, quote: string]; logConversion: [] }>()

const swapCurrencies = () => {
  const temp = fromCurrency.value
  fromCurrency.value = toCurrency.value
  toCurrency.value = temp
}
</script>

<template>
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
          <CurrencyInput :model-value="receiveAmount" class="text-lime-500" readonly />
          <CurrencySelect v-model="toCurrency" :currencies="currencies" />
        </div>
      </div>
    </div>

    <svg class="w-full h-px my-2" xmlns="http://www.w3.org/2000/svg">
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
        1 {{ fromCurrency }} = {{ formatRate(currentRate) }} {{ toCurrency }}
      </p>
      <div class="flex items-center justify-center gap-2 mt-4 sm:mt-0">
        <button
          type="button"
          class="bg-lime-500 py-2 px-3 rounded-xl flex items-center gap-2"
          @click="emit('toggleFavorite', fromCurrency, toCurrency)"
          :aria-pressed="isFavorite"
        >
          <img
            :src="isFavorite ? starIcon : starIconBlack"
            alt="Add to favorites"
            class="w-4 h-4"
          />FAVORITED
        </button>
        <button
          type="button"
          class="border border-lime-500 text-neutral-50 py-2 px-3 rounded-xl"
          @click="emit('logConversion')"
        >
          LOG CONVERSION
        </button>
      </div>
    </div>
  </form>
</template>
