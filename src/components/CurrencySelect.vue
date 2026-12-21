<script setup lang="ts">
import { ref, computed } from 'vue'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import getFlagUrl from '@/utils/getFlagUrl'
import { popularCodes } from '@/data/popularCodes'
const model = defineModel<string>()
const props = defineProps({
  currencies: Array<{ code: string; name: string; imageCode: string }>,
})
const query = ref('')
const list = props.currencies || []
const filteredCurrencies = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (currency) =>
      currency.code.toLowerCase().includes(q) || currency.name.toLowerCase().includes(q),
  )
})

const selectedCurrency = computed(() => {
  return props.currencies?.find((c: { code: string }) => c.code === model.value)
})

const handleSelectCurrency = (code: string, close: () => void) => {
  model.value = code
  query.value = ''
  close()
}
</script>

<template>
  <Popover class="bg-neutral-500 border border-neutral-400 p-2.5 rounded-xl shrink-0">
    <PopoverButton class="text-neutral-50 flex items-center gap-2">
      <img
        :src="getFlagUrl(selectedCurrency?.imageCode || '')"
        :alt="selectedCurrency?.name || ''"
        class="w-5 h-5 rounded-xl"
      />{{ selectedCurrency?.code }}
      <img
        src="@/assets/images/icon-chevron-down.svg"
        alt="Down Icon"
        class="w-5 h-5 rounded-full"
      />
    </PopoverButton>
    <PopoverPanel
      class="absolute top-full left-0 right-0 mt-2 bg-neutral-600 border border-neutral-400 p-2.5 rounded-xl z-10"
      v-slot="{ close }"
    >
      <div class="flex items-center gap-2 relative">
        <input
          type="text"
          placeholder="Search currencies..."
          class="text-neutral-50 border border-neutral-50 p-3.5 pl-9 w-full bg-transparent focus:outline-none rounded-lg"
          v-model="query"
        />
        <img
          src="@/assets/images/icon-search.svg"
          alt="Search Icon"
          class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none w-3 h-5"
        />
      </div>
      <div class="mt-3">
        <p class="text-neutral-200 p-2 border-b border-neutral-500">POPULAR</p>
        <div class="max-h-36 overflow-y-auto">
          <button
            type="button"
            v-for="currency in filteredCurrencies.filter((currency) =>
              popularCodes.includes(currency.code),
            )"
            :key="currency.code"
            class="text-neutral-50 flex items-center gap-3 px-2 py-3"
            @click="handleSelectCurrency(currency.code, close)"
          >
            <img
              :src="getFlagUrl(currency.imageCode)"
              :alt="currency.name"
              class="w-5 h-5 rounded-full"
            />
            <p>{{ currency.code }}</p>
            <p class="text-neutral-200">{{ currency.name }}</p>
          </button>
        </div>
      </div>
      <div class="mt-3">
        <p class="text-neutral-200 p-2 border-b border-neutral-500">OTHER CURRENCIES</p>
        <div class="max-h-48 overflow-y-auto">
          <button
            type="button"
            v-for="currency in filteredCurrencies.filter(
              (currency) => !popularCodes.includes(currency.code),
            )"
            :key="currency.code"
            class="text-neutral-50 flex items-center gap-3 px-2 py-3"
            @click="handleSelectCurrency(currency.code, close)"
          >
            <img
              :src="getFlagUrl(currency.imageCode)"
              :alt="currency.name"
              class="w-5 h-5 rounded-full"
            />
            <p>{{ currency.code }}</p>
            <p class="text-neutral-200">{{ currency.name }}</p>
          </button>
        </div>
      </div>
    </PopoverPanel>
  </Popover>
</template>
