<template>
  <AppLayout>
    <v-container fluid>
      <h1 class="mb-4">Estoque atual</h1>

      <v-data-table :headers="cabecalhos" :items="saldos" no-data-text="Nenhum item em estoque.">
        <template #item.validade="{ item }">
          {{ formatarData(item.recebimentoitem.lote.data_validade) }}
        </template>

        <template #item.localizacao="{ item }">
          {{ item.localizacao.corredor }} / {{ item.localizacao.prateleira }} /
          {{ item.localizacao.secao }}
        </template>

        <template #item.saldo="{ item }">
          {{ formatarQuantidade(item.quantidade) }}
          {{ item.recebimentoitem.lote.produto.unidade_medida }}
        </template>
      </v-data-table>
    </v-container>
  </AppLayout>
</template>

<script lang="ts">
import AppLayout from '@/layouts/AppLayout.vue'
import api from '@/services/api'
import { formatarData, formatarQuantidade } from '@/services/formatar'

export default {
  name: 'EstoqueView',

  components: { AppLayout },

  data() {
    return {
      saldos: [] as any[],
      cabecalhos: [
        { title: 'Produto', key: 'recebimentoitem.lote.produto.nome' },
        { title: 'Lote', key: 'recebimentoitem.lote.numero_lote' },
        { title: 'Validade', key: 'validade', sortable: false },
        { title: 'Localização', key: 'localizacao', sortable: false },
        { title: 'Saldo', key: 'saldo', sortable: false },
      ],
    }
  },

  async mounted() {
    this.saldos = (await api.get('/estoque-saldos')).data
  },

  methods: { formatarData, formatarQuantidade },
}
</script>
