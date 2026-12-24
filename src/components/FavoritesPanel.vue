<script setup lang="ts">
import type { FavoriteItemType } from '@/types/FavoriteItemType'
import formatRate from '@/utils/formatRate'

const props = defineProps<{ favorites: FavoriteItemType[] }>()

const emit = defineEmits<{ toggleFavorite: [base: string, quote: string] }>()
</script>

<template>
  <div
    v-if="props.favorites.length === 0"
    class="py-10 flex flex-col items-center justify-center gap-4"
  >
    <h2 class="text-neutral-100 text-xl p-4">No pinned pairs yet</h2>
    <p class="text-neutral-200 text-sm text-center p-4">
      Pin a pair to track its rate here. Tap the star icon on any conversion or comparison row.
    </p>
  </div>

  <section
    v-else
    aria-labelledby="favorites"
    class="mt-4 bg-neutral-700 p-4 border border-neutral-600 rounded-xl"
  >
    <div class="flex justify-between items-center">
      <h2 class="text-neutral-50">PINNED PAIRS</h2>
      <p class="text-neutral-200 text-xs">{{ props.favorites.length }} FAVORITES</p>
    </div>

    <div class="mt-4">
      <div
        v-for="fav in props.favorites"
        :key="fav.base + fav.quote"
        class="mb-3 border border-neutral-500 hover:border-neutral-300 active:border-lime-500 flex justify-between bg-neutral-600 w-full p-3 rounded-xl"
      >
        <div class="text-neutral-50 flex items-center gap-2.5">
          <h3 class="text-sm sm:text-base">{{ fav.base }} -> {{ fav.quote }}</h3>
        </div>
        <div class="text-neutral-50 flex items-center gap-3">
          <div class="text-right">
            <h3 class="text-base">{{ formatRate(fav.rate) }}</h3>
            <p
              class="text-[10px]"
              :class="fav.percentChange >= 0 ? 'text-green-500' : 'text-red-500'"
            >
              {{ fav.percentChange >= 0 ? '▲' : '▼' }} {{ fav.percentChange.toFixed(2) }}%
            </p>
          </div>
          <button
            type="button"
            class="p-2 border border-lime-500 rounded-lg focus-ring focus:scale-110 hover:border-neutral-400 focus:border-0"
            @click="emit('toggleFavorite', fav.base, fav.quote)"
          >
            <img src="@/assets/images/icon-star-filled.svg" alt="icon star" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
