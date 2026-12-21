<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import type { ConversionLogItemType } from '@/types/ConversionLogItemType'

const props = defineProps<{
  conversionLog: ConversionLogItemType[]
}>()

const emit = defineEmits<{ deleteLog: [log: ConversionLogItemType]; clearAll: [] }>()
</script>

<template>
  <section
    aria-labelledby="log"
    class="mt-4 bg-neutral-700 p-4 border border-neutral-600 rounded-xl"
  >
    <h2 class="text-neutral-50">CONVERSION LOG</h2>
    <div class="flex justify-between items-center mt-2.5">
      <p class="text-neutral-200 text-xs">{{ props.conversionLog.length }} LOGGED</p>
      <button
        type="button"
        class="bg-neutral-600 border border-neutral-400 rounded-xl text-neutral-200 py-2 px-2.5 text-xs"
        @click="emit('clearAll')"
        :disabled="props.conversionLog.length === 0"
      >
        CLEAR ALL
      </button>
    </div>
    <div v-if="props.conversionLog.length === 0" class="flex flex-col gap-2">
      <p class="text-neutral-50 text-center">empty conversion log</p>
      <p class="text-neutral-50 text-center">please add conversion by clicking convert button</p>
    </div>
    <div class="mt-4" v-else>
      <div
        v-for="log in props.conversionLog"
        :key="log.id"
        class="mb-3 border border-neutral-500 flex justify-between bg-neutral-600 w-full p-3 rounded-xl"
      >
        <div class="text-neutral-50">
          <p class="text-xs text-neutral-200">
            {{ new Date(log.timestamp).toLocaleString() }}
          </p>
          <div class="flex items-center gap-2 mt-1">
            <p class="text-sm sm:text-base">{{ log.base }}</p>
            <img src="@/assets/images/icon-arrow-right.svg" alt="arrow right" />
            <p class="text-sm sm:text-base">
              {{ log.quote }}
            </p>
          </div>
        </div>
        <div class="text-neutral-50 flex items-center gap-2.5">
          <div>
            <h3 class="text-base text-right">{{ log.sendAmount }}</h3>
            <p class="text-base text-lime-500 text-right">{{ log.receiveAmount }}</p>
          </div>
          <button
            type="button"
            class="p-2 border border-neutral-500 rounded-lg"
            @click="emit('deleteLog', log)"
          >
            <img src="@/assets/images/icon-delete.svg" alt="icon delete" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
