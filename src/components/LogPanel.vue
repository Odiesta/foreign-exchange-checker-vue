<script setup lang="ts">
import { defineProps, defineEmits, ref, onMounted, onUnmounted } from 'vue'
import type { ConversionLogItemType } from '@/types/ConversionLogItemType'
import formatRelativeTime from '@/utils/formatRelativeTime'
import { formatAmount } from '@/utils/formatAmount'

const props = defineProps<{
  conversionLog: ConversionLogItemType[]
}>()

const emit = defineEmits<{ deleteLog: [log: ConversionLogItemType]; clearAll: [] }>()

const now = ref(Date.now())
let timer: number | undefined

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now()
  }, 60000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<template>
  <div
    v-if="props.conversionLog.length === 0"
    class="py-10 flex flex-col items-center justify-center gap-4"
  >
    <h2 class="text-neutral-100 text-xl">No conversions logged yet</h2>
    <p class="text-neutral-200 text-sm text-center">
      Every conversion is recorded here automatically when you tap LOG CONVERSION. Your log is
      private to this session and this browser.
    </p>
  </div>
  <section
    v-else
    aria-labelledby="log"
    class="mt-4 bg-neutral-700 p-4 border border-neutral-600 rounded-xl"
  >
    <div class="md:flex md:items-center md:justify-between">
      <h2 class="text-neutral-50">CONVERSION LOG</h2>
      <div class="flex justify-between items-center mt-2.5 md:gap-4 md:mt-0">
        <p class="text-neutral-200 text-xs">{{ props.conversionLog.length }} LOGGED</p>
        <button
          type="button"
          class="bg-neutral-600 border border-neutral-400 rounded-xl text-neutral-200 py-2 px-2.5 text-xs cursor-pointer hover:bg-neutral-500 focus-ring"
          @click="emit('clearAll')"
          :disabled="props.conversionLog.length === 0"
        >
          CLEAR ALL
        </button>
      </div>
    </div>
    <div v-if="props.conversionLog.length === 0" class="flex flex-col gap-2">
      <p class="text-neutral-50 text-center">empty conversion log</p>
      <p class="text-neutral-50 text-center">please add conversion by clicking convert button</p>
    </div>
    <div class="mt-4" v-else>
      <div
        v-for="log in props.conversionLog"
        :key="log.id"
        class="mb-3 border border-neutral-500 hover:border-neutral-300 active:border-lime-500 flex justify-between bg-neutral-600 w-full p-3 rounded-xl"
      >
        <div class="text-neutral-50 flex flex-col md:flex-row md:items-center md:gap-4">
          <p class="text-xs text-neutral-200 md:text-sm md:w-16">
            {{ formatRelativeTime(log.timestamp, now) }}
          </p>
          <div class="flex items-center gap-2 mt-1 md:mt-0">
            <p class="text-sm">{{ log.base }}</p>
            <img src="@/assets/images/icon-arrow-right.svg" alt="arrow right" />
            <p class="text-sm">
              {{ log.quote }}
            </p>
          </div>
        </div>
        <div class="text-neutral-50 flex items-center gap-2.5 md:gap-4">
          <div class="flex flex-col justify-end md:flex-row md:gap-5">
            <h3 class="text-base text-right">{{ formatAmount(log.sendAmount) }}</h3>
            <p class="text-base text-lime-500 text-right">{{ formatAmount(log.receiveAmount) }}</p>
          </div>
          <button
            type="button"
            class="p-2 border border-neutral-500 rounded-lg group cursor-pointer focus-ring"
            @click="emit('deleteLog', log)"
          >
            <img
              src="@/assets/images/icon-delete.svg"
              alt="icon delete"
              class="w-4 h-4 group-hover:hidden"
            />
            <img
              src="@/assets/images/icon-delete-filled.svg"
              alt="icon delete"
              class="w-4 h-4 hidden group-hover:block"
            />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
