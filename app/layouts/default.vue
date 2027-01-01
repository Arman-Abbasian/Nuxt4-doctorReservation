<script setup lang="ts">
import { useLogout } from '~/composables/api/auth/mutations/useLogout'
import type { AuthUser } from '~~/shared/types/auth'
import type { ApiResponse } from '~~/shared/types/types'

const list = [
  { id: 0, name: 'خانه', link: '/' },
  { id: 1, name: 'پزشکان', link: '/doctors' },
  { id: 2, name: 'درباره ما', link: '/about-us' },
  { id: 3, name: 'تماس با ما', link: '/contact-us' },
]

const authUser = useState<AuthUser | null>('auth-user', () => null)

const { data: meData } = await useFetch<ApiResponse<AuthUser>>('/api/auth/me', {
  key: 'layout-auth-me',
  ignoreResponseError: true,
})

watch(
  () => meData.value,
  (res) => {
    if (res?.isSuccess && res.data) {
      authUser.value = res.data
    }
  },
  { immediate: true },
)

const panelLink = computed(() => {
  if (!authUser.value) return '/auth'
  if (authUser.value.role === 'admin') return '/admin'
  if (authUser.value.role === 'doctor') return '/doctor'
  return '/user'
})

const logout = useLogout()
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <nav
      class="h-16 shadow-md flex items-center justify-between px-6 w-full bg-primary"
    >
      <ul class="flex items-center gap-4">
        <li
          v-for="item in list"
          :key="item.id"
          class="cursor-pointer py-2 px-3 rounded-md hover:bg-primary-dark transition-colors text-sm"
        >
          <NuxtLink :to="item.link">
            {{ item.name }}
          </NuxtLink>
        </li>
      </ul>

      <div class="flex items-center gap-3">
        <template v-if="authUser">
          <NuxtLink
            :to="panelLink"
            class="flex items-center gap-2 px-3 py-1.5 rounded-md bg-primary-dark hover:bg-white/10 text-sm"
          >
            <Icon name="lucide:user-round" size="18px" />
            <span>{{ authUser.firstName || 'حساب کاربری' }}</span>
          </NuxtLink>
          <button
            type="button"
            class="px-3 py-1.5 rounded-md border border-white/20 hover:bg-white/10 text-xs disabled:opacity-50"
            :disabled="logout.isPending.value"
            @click="logout.mutate()"
          >
            خروج
          </button>
        </template>

        <NuxtLink
          v-else
          to="/auth"
          class="flex items-center gap-2 px-4 py-1.5 rounded-md bg-primary-dark hover:bg-white/10 text-sm"
        >
          <Icon name="lucide:log-in" size="18px" />
          <span>ورود / ثبت‌نام</span>
        </NuxtLink>
      </div>
    </nav>

    <main class="flex-1">
      <slot />
    </main>
  </div>
</template>
