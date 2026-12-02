<template>
  <AppLayout>
    <v-container fluid>
      <h1 class="text-h5">Dashboard</h1>

      <v-divider class="my-4" />

      <v-row>
        <v-col cols="12" md="6">
          <v-card title="Produtos com estoque baixo">
            <v-list>
              <v-list-item v-for="p in criticos" :key="p.idproduto">
                {{ p.nome }}: {{ formatarQuantidade(p.quantidade_atual) }} (mínimo
                {{ formatarQuantidade(p.estoque_minimo) }})
              </v-list-item>
              <v-list-item v-if="criticos.length === 0">Nenhum produto.</v-list-item>
            </v-list>
          </v-card>
        </v-col>

        <v-col cols="12" md="6">
          <v-card title="Lotes que vencem em até 30 dias">
            <v-list>
              <v-list-item v-for="l in vencendo" :key="l.idlote">
                {{ l.nome }} (lote {{ l.numero_lote }}): {{ formatarData(l.data_validade) }}
              </v-list-item>
              <v-list-item v-if="vencendo.length === 0">Nenhum lote.</v-list-item>
            </v-list>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </AppLayout>
</template>

<script lang="ts">
import AppLayout from '@/layouts/AppLayout.vue'
import api from '@/services/api'
import { formatarData, formatarQuantidade } from '@/services/formatar'

export default {
  name: 'HomeView',

  components: { AppLayout },

  data() {
    return {
      criticos: [] as any[],
      vencendo: [] as any[],
    }
  },

  async mounted() {
    this.criticos = (await api.get('/estoque-saldos/criticos')).data
    this.vencendo = (await api.get('/estoque-saldos/proximos-vencimento')).data
  },

  methods: { formatarData, formatarQuantidade },
}
</script>
