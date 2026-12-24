<script setup lang="ts">
import { ref, computed } from 'vue'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import getFlagUrl from '@/utils/getFlagUrl'
import { popularCodes } from '@/data/popularCodes'
import iconCheck from '@/assets/images/icon-check.svg'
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

const otherCurrencies = computed(() => {
  return props.currencies?.filter((c: { code: string }) => !popularCodes.includes(c.code))
})
</script>

<template>
  <Popover class="shrink-0">
    <PopoverButton
      class="text-neutral-50 flex items-center gap-2 bg-neutral-500 border border-neutral-400 p-2.5 rounded-xl hover:bg-neutral-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-offset-4 focus-visible:ring-offset-neutral-600 cursor-pointer"
    >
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
          class="text-neutral-50 border border-neutral-50 p-3.5 pl-9 w-full bg-transparent focus:outline-none rounded-lg focus-visible:border-lime-500"
          v-model="query"
        />
        <img
          src="@/assets/images/icon-search.svg"
          alt="Search Icon"
          class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none w-3 h-5"
        />
      </div>
      <div class="mt-3">
        <div
          class="p-2 border-b border-neutral-500 text-neutral-200 flex items-center justify-between"
        >
          <p class="">POPULAR</p>
          <p>{{ popularCodes.length }}</p>
        </div>
        <div class="max-h-36 overflow-y-auto p-1">
          <button
            type="button"
            v-for="currency in filteredCurrencies.filter((currency) =>
              popularCodes.includes(currency.code),
            )"
            :key="currency.code"
            class="text-neutral-50 w-full flex items-center justify-between gap-3 px-2 py-3 hover:border-neutral-200 active:border-lime-500 border border-transparent rounded-lg focus:outline-none focus-visible:ring-1 focus-visible:ring-lime-500"
            @click="handleSelectCurrency(currency.code, close)"
          >
            <div class="flex items-center gap-3">
              <img
                :src="getFlagUrl(currency.imageCode)"
                :alt="currency.name"
                class="w-5 h-5 rounded-full"
              />
              <p>{{ currency.code }}</p>
              <p class="text-neutral-200">{{ currency.name }}</p>
            </div>
            <img
              v-if="currency.code === model"
              :src="iconCheck"
              alt="Selected"
              class="w-4 h-4 ml-auto"
            />
          </button>
        </div>
      </div>
      <div class="mt-3">
        <div
          class="p-2 border-b border-neutral-500 text-neutral-200 flex items-center justify-between"
        >
          <p class="">OTHER CURRENCIES</p>
          <p>{{ otherCurrencies?.length }}</p>
        </div>
        <div class="max-h-48 overflow-y-auto p-1">
          <button
            type="button"
            v-for="currency in filteredCurrencies.filter(
              (currency) => !popularCodes.includes(currency.code),
            )"
            :key="currency.code"
            class="text-neutral-50 w-full flex items-center gap-3 px-2 py-3 hover:border-neutral-200 active:border-lime-500 border border-transparent rounded-lg focus:outline-none focus-visible:ring-1 focus-visible:ring-lime-500"
            @click="handleSelectCurrency(currency.code, close)"
          >
            <div class="flex items-center gap-3">
              <img
                :src="getFlagUrl(currency.imageCode)"
                :alt="currency.name"
                class="w-5 h-5 rounded-full"
              />
              <p>{{ currency.code }}</p>
              <p class="text-neutral-200">{{ currency.name }}</p>
            </div>
            <img
              v-if="currency.code === model"
              :src="iconCheck"
              alt="Selected"
              class="w-4 h-4 ml-auto"
            />
          </button>
        </div>
      </div>
    </PopoverPanel>
  </Popover>
</template>
