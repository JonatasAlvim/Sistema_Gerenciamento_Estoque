<template>
  <v-container fluid>
    <v-row align="center" justify="space-between">
      <v-col>
        <h1 class="text-h5">Sistema de Estoque</h1>
      </v-col>

      <v-col cols="auto">
        <v-btn color="error" variant="outlined" @click="sair">
          Sair
        </v-btn>
      </v-col>
    </v-row>

    <v-divider class="my-4" />

    <h2 class="text-h6">Bem-vindo ao sistema!</h2>
  </v-container>
</template>

<script lang="ts">
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'HomeView',

  methods: {
    sair() {
      const authStore = useAuthStore()

      authStore.logout()
      this.$router.push('/login')
    },
  },
}
</script>
