<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

//props
const props = defineProps({
  modelValue: [String, Number],
  label: String,
  placeholder: {
    type: String,
    default: 'انتخاب کنید',
  },
  error: String,
  dir: {
    type: String,
    default: 'rtl',
  },
  options: {
    type: Array,
    default: () => [],
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

//emit
const emit = defineEmits(['update:modelValue'])

//state
const isOpen = ref(false)
const dropdownRef = ref(null)

//handlers
const toggleDropdown = () => {
  if (props.disabled) return
  isOpen.value = !isOpen.value
}

const selectOption = (option) => {
  emit('update:modelValue', option.value)
  isOpen.value = false
}

const closeOnClickOutside = (e) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    isOpen.value = false
  }
}

//محاسبه‌ی متن نمایشی
const selectedLabel = computed(() => {
  const found = props.options.find((opt) => opt.value === props.modelValue)
  return found ? found.label : ''
})

//بستن با کلیک بیرون
onMounted(() => document.addEventListener('click', closeOnClickOutside))
onUnmounted(() => document.removeEventListener('click', closeOnClickOutside))
</script>

<template>
  <div ref="dropdownRef" class="flex flex-col gap-1 w-full relative">
    <label v-if="label" class="text-sm font-medium text-white">
      {{ label }}
    </label>

    <!-- trigger -->
    <div
      class="flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer select-none"
      :dir="dir"
      :class="[
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        error
          ? 'border-red-500'
          : isOpen
            ? 'border-secondary-foreground'
            : 'border-secondary focus-within:border-secondary-foreground',
      ]"
      @click="toggleDropdown"
    >
      <span
        class="flex-1 text-sm"
        :class="selectedLabel ? 'text-white' : 'text-gray-400'"
      >
        {{ selectedLabel || placeholder }}
      </span>

      <!-- آیکون پیش‌فرض (اگه slot ندی) -->
      <div
        v-if="$slots.default"
        class="flex items-center justify-center shrink-0"
      >
        <slot />
      </div>
      <svg
        v-else
        class="w-4 h-4 shrink-0 transition-transform"
        :class="isOpen ? 'rotate-180' : ''"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </div>

    <!-- dropdown list -->
    <Transition
      enter-active-class="transition duration-100 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <ul
        v-if="isOpen"
        class="absolute top-full mt-1 w-full bg-primary text-white border border-secondary rounded-lg shadow-lg z-50 max-h-60 overflow-auto"
        :dir="dir"
      >
        <li v-if="!options.length" class="px-3 py-2 text-sm text-gray-300">
          گزینه‌ای وجود ندارد
        </li>
        <li
          v-for="option in options"
          :key="option.value"
          class="px-3 py-2 text-sm cursor-pointer hover:bg-primary-dark transition-colors"
          :class="{
            'bg-primary-dark font-medium': option.value === modelValue,
          }"
          @click="selectOption(option)"
        >
          {{ option.label }}
        </li>
      </ul>
    </Transition>

    <span v-if="error" class="text-xs text-red-500">
      {{ error }}
    </span>
  </div>
</template>
