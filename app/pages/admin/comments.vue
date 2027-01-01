<script setup lang="ts">
import { useChangeCommentStatus } from '~/composables/api/admin/mutations/useChangeCommentStatus'
import { useAdminCommentsQuery } from '~/composables/api/admin/queries/useAdminCommentsQuery'
import type { AdminCommentType, CommentStatus } from '~~/shared/types/admin'
import type { ApiResponse } from '~~/shared/types/types'

const { data: initialComments } = await useFetch<
  ApiResponse<AdminCommentType[]>
>('/api/comment', {
  key: 'admin-comments-list',
})

const { data: commentsRes, isFetching } = useAdminCommentsQuery(
  initialComments.value,
)
const changeStatus = useChangeCommentStatus()

const activeFilter = ref<'all' | CommentStatus>('all')

const statusLabels: Record<CommentStatus, string> = {
  pending: 'در انتظار تأیید',
  approved: 'تأیید شده',
  rejected: 'رد شده',
}

const statusClasses: Record<CommentStatus, string> = {
  pending: 'bg-yellow-500/20 text-yellow-300',
  approved: 'bg-green-500/20 text-green-300',
  rejected: 'bg-red-500/20 text-red-300',
}

const filteredComments = computed(() => {
  const list = commentsRes.value?.data ?? []
  if (activeFilter.value === 'all') return list
  return list.filter((item) => item.status === activeFilter.value)
})

const updateStatus = async (commentId: string, status: CommentStatus) => {
  try {
    await changeStatus.mutateAsync({ commentId, status })
  } catch {
    alert('خطا در تغییر وضعیت نظر')
  }
}

const fullName = (person?: { firstName: string | null; lastName: string | null } | null) => {
  if (!person) return 'نامشخص'
  const name = `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim()
  return name || 'بدون نام'
}
</script>

<template>
  <div class="p-6 space-y-6">
    <h1 class="text-2xl font-bold">مدیریت نظرات</h1>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in [
          { key: 'all', label: 'همه' },
          { key: 'pending', label: 'در انتظار' },
          { key: 'approved', label: 'تأیید شده' },
          { key: 'rejected', label: 'رد شده' },
        ]"
        :key="tab.key"
        type="button"
        class="px-4 py-2 rounded-lg text-sm transition-colors"
        :class="
          activeFilter === tab.key
            ? 'bg-primary text-primary-foreground'
            : 'bg-white/10 hover:bg-white/20'
        "
        @click="activeFilter = tab.key as 'all' | CommentStatus"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-if="isFetching && !commentsRes?.data" class="animate-pulse">
      در حال بارگذاری...
    </div>

    <div v-else-if="!filteredComments.length" class="text-gray-300">
      نظری برای نمایش وجود ندارد.
    </div>

    <div v-else class="grid gap-4">
      <div
        v-for="item in filteredComments"
        :key="item._id"
        class="p-4 rounded-lg bg-white/10 border border-white/10 space-y-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="space-y-1 text-sm">
            <p>
              <span class="text-gray-300">کاربر:</span>
              {{ fullName(item.userId) }}
              <span v-if="item.userId?.mobile" class="text-gray-400">
                ({{ item.userId.mobile }})
              </span>
            </p>
            <p>
              <span class="text-gray-300">پزشک:</span>
              {{ fullName(item.doctorId) }}
            </p>
            <p v-if="item.reservationId">
              <span class="text-gray-300">نوبت:</span>
              {{ item.reservationId.date }} — {{ item.reservationId.time }}
            </p>
          </div>

          <div class="flex items-center gap-3">
            <span class="text-yellow-300 font-bold">{{ item.rating }} / 5</span>
            <span
              class="px-3 py-1 rounded-full text-xs"
              :class="statusClasses[item.status]"
            >
              {{ statusLabels[item.status] }}
            </span>
          </div>
        </div>

        <p v-if="item.comment" class="text-sm leading-relaxed">
          {{ item.comment }}
        </p>

        <div class="flex items-center gap-2 pt-2">
          <button
            v-if="item.status !== 'approved'"
            type="button"
            class="px-3 py-1.5 rounded-md text-xs bg-green-600 hover:bg-green-700 disabled:opacity-50"
            :disabled="changeStatus.isPending.value"
            @click="updateStatus(item._id, 'approved')"
          >
            تأیید نظر
          </button>
          <button
            v-if="item.status !== 'rejected'"
            type="button"
            class="px-3 py-1.5 rounded-md text-xs bg-red-600 hover:bg-red-700 disabled:opacity-50"
            :disabled="changeStatus.isPending.value"
            @click="updateStatus(item._id, 'rejected')"
          >
            رد نظر
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
