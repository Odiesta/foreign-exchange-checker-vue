import { ref, watch, type Ref } from 'vue'

export function useLocalStorage<T>(key: string, defaultValue: T) {
  const items = localStorage.getItem(key)
  let initialValue: T = defaultValue
  if (items) {
    try {
      initialValue = JSON.parse(items) as T
    } catch {
      console.log('error parsing data')
    }
  }

  const state = ref(initialValue) as Ref<T>
  watch(state, (val) => localStorage.setItem(key, JSON.stringify(val)), { deep: true })
  return state
}
