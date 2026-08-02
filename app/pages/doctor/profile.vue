<script setup lang="tsx">
import { useDoctorProfileQuery } from '~/composables/api/doctor/queries/useDoctorProfileQuery'

//API-SSR
const { data: initialDoctorProfile, error } = await useFetch<ApiResponse<any>>(
  '/api/doctor/profile',
  {
    key: 'doctor-profile',
  },
)

//API-CSR
const {
  data: doctorProfile,
  isFetching: doctorProfileLoading,
  error: doctorProfileError,
} = useDoctorProfileQuery(initialDoctorProfile.value)
</script>

<template>
  <div>نام :{{ initialDoctorProfile?.data?.firstName }}</div>
  <div>نام خانوادگی :{{ initialDoctorProfile?.data?.lastName }}</div>
</template>
