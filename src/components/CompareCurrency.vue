<script setup lang="ts">
import starIcon from '../assets/images/icon-star.svg'
import starIconFilled from '../assets/images/icon-star-filled.svg'
import type { FavoriteItemType } from '@/types/FavoriteItemType'
import formatRate from '@/utils/formatRate'
import getFlagUrl from '@/utils/getFlagUrl'
import { formatAmount } from '@/utils/formatAmount'

const props = defineProps<{
  fromCurrency: string
  sendAmount: string
  comparisonRates: Record<string, number>
  favorites: FavoriteItemType[]
  currencies: Array<{ code: string; name: string; imageCode: string }>
}>()

const emit = defineEmits<{ toggleFavorite: [from: string, to: string] }>()

const isFavorite = (base: string, quote: string) =>
  props.favorites.some((item) => item.base === base && item.quote === quote)
</script>

<template>
  <section
    aria-labelledby="compare"
    class="mt-4 bg-neutral-700 p-4 border border-neutral-600 rounded-xl"
  >
    <h2 class="text-neutral-200">
      MULTI-CURRENCY
      <span class="text-neutral-50">{{ formatAmount(sendAmount, 0) }} FROM {{ fromCurrency }}</span>
    </h2>
    <p class="text-neutral-200 text-xs mt-2.5">8 PAIRS</p>
    <div class="mt-4">
      <div
        v-for="currency in currencies.slice(0, 8)"
        :key="currency.code"
        class="mb-3 border border-neutral-500 hover:border-neutral-300 active:border-lime-500 flex justify-between bg-neutral-600 w-full p-3 rounded-xl"
      >
        <div class="text-neutral-50 flex items-center gap-2.5">
          <img
            :src="getFlagUrl(currency.imageCode || '')"
            :alt="currency.name"
            class="w-6 h-6 rounded-xl"
          />
          <div class="flex flex-col gap-1.5">
            <h3 class="text-sm sm:text-base">{{ currency.code }}</h3>
            <p class="text-xs sm:text-sm text-neutral-200">{{ currency.name }}</p>
          </div>
        </div>
        <div class="text-neutral-50 flex items-center gap-2.5">
          <div>
            <h3 class="text-base">
              {{ formatRate(Number(sendAmount) * (comparisonRates[currency.code] ?? 0)) }}
            </h3>
            <p class="text-[10px] sm:text-sm text-neutral-200">
              @ {{ formatRate(comparisonRates[currency.code] ?? 0) }}
            </p>
          </div>
          <button
            type="button"
            class="p-2 rounded-lg border cursor-pointer hover:bg-neutral-500 hover:border-neutral-400 focus-ring focus:scale-110"
            :class="
              isFavorite(fromCurrency, currency.code)
                ? 'border-lime-500 hover:border-neutral-400 focus:border-0'
                : 'border-neutral-500'
            "
            @click="emit('toggleFavorite', props.fromCurrency, currency.code)"
            :aria-pressed="isFavorite(fromCurrency, currency.code)"
          >
            <img
              :src="isFavorite(fromCurrency, currency.code) ? starIconFilled : starIcon"
              alt="icon star"
              class="w-4 h-4"
            />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
