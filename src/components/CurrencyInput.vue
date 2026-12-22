<script setup lang="ts">
import formatRate from '@/utils/formatRate'
import { defineModel, computed } from 'vue'

const amount = defineModel<string>()

const displayValue = computed({
  get() {
    return amount.value ? formatRate(amount.value) : ''
  },
  set(value: string) {
    const cleanNumber = value.replace(/,/g, '')
    amount.value = cleanNumber
  },
})
</script>

<template>
  <input
    type="text"
    inputmode="decimal"
    v-model="displayValue"
    class="text-[32px] w-full min-w-0"
    placeholder="1,000"
  />
</template>
