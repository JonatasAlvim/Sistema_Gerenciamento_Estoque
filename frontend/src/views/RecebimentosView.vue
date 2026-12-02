<template>
  <AppLayout>
    <v-container max-width="700">
      <h1>Recebimentos</h1>
      <p class="mb-4">
        Registre o que chegou do fornecedor. Depois, faça a entrada em Movimentações.
      </p>

      <v-select
        v-model="form.idfornecedor"
        :items="fornecedores"
        item-title="razao_social"
        item-value="idfornecedor"
        label="Fornecedor"
        variant="outlined"
      />

      <v-autocomplete
        v-model="form.idproduto"
        :items="produtos"
        item-title="nome"
        item-value="idproduto"
        label="Produto"
        variant="outlined"
      />

      <v-text-field v-model="form.numero_lote" label="Número do lote" variant="outlined" />

      <v-text-field
        v-model="form.data_validade"
        label="Validade do lote"
        type="date"
        variant="outlined"
      />

      <v-text-field
        v-model="form.quantidade_esperada"
        label="Quantidade esperada"
        type="number"
        variant="outlined"
      />

      <v-text-field
        v-model="form.quantidade_recebida"
        label="Quantidade recebida"
        type="number"
        variant="outlined"
      />

      <CampoMoeda v-model="form.preco_custo" label="Preço de custo" />
      <CampoMoeda v-model="form.preco_venda" label="Preço de venda" />

      <v-btn color="primary" @click="salvar">Registrar recebimento</v-btn>
    </v-container>
  </AppLayout>
</template>

<script lang="ts">
import { toast } from 'vue3-toastify'
import AppLayout from '@/layouts/AppLayout.vue'
import CampoMoeda from '@/components/CampoMoeda.vue'
import api, { mensagemErro } from '@/services/api'

function formularioVazio() {
  return {
    idfornecedor: null as number | null,
    idproduto: null as string | null,
    numero_lote: '',
    data_validade: '',
    quantidade_esperada: '',
    quantidade_recebida: '',
    preco_custo: 0,
    preco_venda: 0,
  }
}

export default {
  name: 'RecebimentosView',

  components: { AppLayout, CampoMoeda },

  data() {
    return {
      form: formularioVazio(),
      fornecedores: [] as any[],
      produtos: [] as any[],
    }
  },

  async mounted() {
    const fornecedores = await api.get('/fornecedores')
    this.fornecedores = fornecedores.data

    const produtos = await api.get('/produtos', { params: { limite: 100 } })
    this.produtos = produtos.data.dados
  },

  methods: {
    // se o lote já existe usa ele, senão cria um novo
    async buscarOuCriarLote() {
      const response = await api.get('/lotes')

      const existente = response.data.find(
        (lote: any) =>
          lote.produto.idproduto === this.form.idproduto &&
          lote.numero_lote === this.form.numero_lote,
      )

      if (existente) {
        return existente.idlote
      }

      const novo = await api.post('/lotes', {
        idproduto: this.form.idproduto,
        numero_lote: this.form.numero_lote,
        data_validade: this.form.data_validade || undefined,
      })

      return novo.data.idlote
    },

    async salvar() {
      try {
        const idlote = await this.buscarOuCriarLote()

        await api.post('/recebimentos', {
          idfornecedor: String(this.form.idfornecedor),
          itens: [
            {
              idlote: idlote,
              quantidade_esperada: String(this.form.quantidade_esperada),
              quantidade_recebida: String(this.form.quantidade_recebida),
              preco_custo: this.form.preco_custo.toFixed(2),
              preco_venda: this.form.preco_venda.toFixed(2),
            },
          ],
        })

        toast.success('Recebimento registrado com sucesso!')
        this.form = formularioVazio()
      } catch (error) {
        toast.error(mensagemErro(error))
      }
    },
  },
}
</script>
