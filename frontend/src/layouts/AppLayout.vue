<template>
  <v-navigation-drawer permanent color="primary">
    <v-list-item title="Sistema de Estoque" subtitle="Gerenciamento" />

    <v-divider />

    <v-list>
      <v-list-item title="Dashboard" prepend-icon="mdi-view-dashboard" to="/" />
      <v-list-item title="Produtos" prepend-icon="mdi-package-variant" to="/produtos" />
      <v-list-item title="Usuários" prepend-icon="mdi-account-group" to="/usuarios" />
      <v-list-item title="Recebimentos" prepend-icon="mdi-truck" to="/recebimentos" />
      <v-list-item title="Movimentações" prepend-icon="mdi-swap-horizontal" to="/movimentacoes" />
      <v-list-item title="Estoque" prepend-icon="mdi-warehouse" to="/estoque" />
    </v-list>

    <template #append>
      <v-list>
        <v-list-item title="Sair" prepend-icon="mdi-logout" @click="sair" />
      </v-list>
    </template>
  </v-navigation-drawer>

  <v-main class="bg-grey-lighten-4">
    <slot />
  </v-main>
</template>

<script lang="ts">
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'AppLayout',

  methods: {
    sair() {
      useAuthStore().logout()
      this.$router.push('/login')
    },
  },
}
</script>