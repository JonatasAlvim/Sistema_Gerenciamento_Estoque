<template>
    <v-navigation-drawer permanent>
      <v-list-item
        title="Sistema de Estoque"
        subtitle="Gerenciamento"
      />

      <v-divider />

      <v-list>
        <v-list-item
          title="Dashboard"
          prepend-icon="mdi-view-dashboard"
          to ="/"
        />

        <v-list-item
          title="Produtos"
          prepend-icon="mdi-package-variant"
          to="/produtos"
        />

        <v-list-item
          title="Categorias"
          prepend-icon="mdi-shape"
        />

        <v-list-item
          title="Fornecedores"
          prepend-icon="mdi-truck"
        />

        <v-list-item
          title="Estoque"
          prepend-icon="mdi-warehouse"
        />

        <v-list-item
          title="Movimentações"
          prepend-icon="mdi-swap-horizontal"
        />

        <v-list-item
          title="Relatórios"
          prepend-icon="mdi-chart-bar"
        />
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <slot />
 </v-main>
</template>

<script lang="ts">
export default {
  name: 'AppLayout',
}
</script>
