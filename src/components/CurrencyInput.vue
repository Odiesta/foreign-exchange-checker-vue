<script setup lang="ts">
import formatRate from '@/utils/formatRate'
import { defineModel, computed, ref } from 'vue'

const amount = defineModel<string>()
const isFocused = ref(false)

const displayValue = computed({
  get() {
    if (isFocused.value) return amount.value ?? ''
    return amount.value ? formatRate(amount.value) : ''
  },
  set(value: string) {
    const cleanNumber = value.replace(/[^0-9.]/g, '')
    amount.value = cleanNumber
  },
})
</script>

<template>
  <input
    type="text"
    inputmode="decimal"
    v-model="displayValue"
    class="text-[32px] w-full min-w-0 border border-transparent focus:outline-none focus-within:border-b-neutral-500 focus-ring focus:rounded-xl focus:border-neutral-500"
    placeholder="0"
    @focus="isFocused = true"
    @blur="isFocused = false"
  />
</template>
