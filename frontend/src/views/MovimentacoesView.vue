<template>
  <AppLayout>
    <v-container fluid>
      <h1>Movimentações</h1>
      <p class="mb-4">Entrada, saída e perda de produtos.</p>

      <v-row>
        <v-col cols="12" md="3">
          <v-select
            v-model="form.tipo"
            :items="['ENTRADA', 'SAIDA', 'PERDA']"
            label="Operação"
            variant="outlined"
            @update:model-value="trocarOperacao"
          />
        </v-col>

        <v-col v-if="form.tipo !== 'PERDA'" cols="12" md="3">
          <v-select
            v-model="form.motivo"
            :items="motivos[form.tipo]"
            label="Tipo"
            variant="outlined"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-autocomplete
            v-model="idproduto"
            :items="produtos"
            item-title="nome"
            item-value="idproduto"
            label="Produto"
            variant="outlined"
            @update:model-value="carregarOpcoes"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-select
            v-model="opcao"
            :items="opcoes"
            item-title="texto"
            return-object
            :label="form.tipo === 'ENTRADA' ? 'Lote recebido' : 'Lote e localização'"
            variant="outlined"
          />
        </v-col>

        <v-col v-if="form.tipo === 'ENTRADA'" cols="12" md="6">
          <v-select
            v-model="idlocalizacao"
            :items="localizacoes"
            item-title="texto"
            item-value="idlocalizacao"
            label="Guardar em"
            variant="outlined"
          />
        </v-col>

        <v-col cols="6" md="3">
          <v-text-field
            v-model="form.quantidade"
            label="Quantidade"
            type="number"
            variant="outlined"
          />
        </v-col>

        <v-col cols="6" md="3">
          <v-text-field v-model="dataMovimento" label="Data" type="date" variant="outlined" />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field v-model="form.observacao" label="Observação" variant="outlined" />
        </v-col>
      </v-row>

      <v-btn color="primary" :disabled="!opcao" @click="salvar">Registrar</v-btn>

      <!-- Histórico -->
      <h2 class="mt-8 mb-2">Histórico</h2>

      <v-row align="center">
        <v-col cols="12" md="3">
          <v-select
            v-model="filtros.idproduto"
            :items="produtos"
            item-title="nome"
            item-value="idproduto"
            label="Produto"
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
          />
        </v-col>

        <v-col cols="6" md="2">
          <v-select
            v-model="filtros.tipo"
            :items="['ENTRADA', 'SAIDA', 'PERDA']"
            label="Operação"
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
          />
        </v-col>

        <v-col cols="6" md="2">
          <v-text-field
            v-model="filtros.quantidade"
            label="Quantidade"
            type="number"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>

        <v-col cols="12" md="3">
          <v-select
            v-model="filtros.idusuario"
            :items="usuarios"
            item-title="nome"
            item-value="idusuario"
            label="Usuário"
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
          />
        </v-col>

        <v-col cols="6" md="2">
          <v-text-field
            v-model="filtros.dataInicio"
            label="De"
            type="date"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>

        <v-col cols="6" md="2">
          <v-text-field
            v-model="filtros.dataFim"
            label="Até"
            type="date"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>

        <v-col cols="12" md="2">
          <v-btn color="primary" block @click="filtrar">Filtrar</v-btn>
        </v-col>
      </v-row>

      <v-data-table-server
        v-model:page="pagina"
        v-model:items-per-page="porPagina"
        class="mt-2"
        :headers="cabecalhos"
        :items="historico"
        :items-length="total"
        :items-per-page-options="[10, 25, 50]"
        no-data-text="Nenhuma movimentação encontrada."
        @update:options="carregarHistorico"
      >
        <template v-slot:item.data_movimentacao="{ item }">
          {{ new Date(item.data_movimentacao).toLocaleDateString('pt-BR') }}
        </template>

        <template v-slot:item.registrado_em="{ item }">
          {{ new Date(item.registrado_em).toLocaleString('pt-BR') }}
        </template>

        <template v-slot:item.quantidade="{ item }">
          {{ formatarQuantidade(item.quantidade) }}
        </template>
      </v-data-table-server>
    </v-container>
  </AppLayout>
</template>

<script lang="ts">
import { toast } from 'vue3-toastify'
import AppLayout from '@/layouts/AppLayout.vue'
import api, { mensagemErro } from '@/services/api'
import { formatarQuantidade } from '@/services/formatar'

export default {
  name: 'MovimentacoesView',

  components: { AppLayout },

  data() {
    return {
      motivos: {
        ENTRADA: ['COMPRA', 'BONIFICACAO', 'DEVOLUCAO'],
        SAIDA: ['VENDA', 'USO_INTERNO', 'DEVOLUCAO_FORNECEDOR'],
        PERDA: [],
      } as Record<string, string[]>,

      form: {
        tipo: 'ENTRADA',
        motivo: 'COMPRA' as string | null,
        quantidade: '',
        observacao: '',
      },
      dataMovimento: new Date().toLocaleDateString('en-CA'),

      idproduto: null as string | null,
      opcao: null as any,
      opcoes: [] as any[],
      idlocalizacao: null as number | null,

      produtos: [] as any[],
      usuarios: [] as any[],
      localizacoes: [] as any[],

      filtros: {
        idproduto: null,
        tipo: null,
        quantidade: '',
        idusuario: null,
        dataInicio: '',
        dataFim: '',
      },
      historico: [] as any[],
      total: 0,
      pagina: 1,
      porPagina: 10,

      cabecalhos: [
        { title: 'Data', key: 'data_movimentacao', sortable: false },
        {
          title: 'Produto',
          key: 'estoquesaldo.recebimentoitem.lote.produto.nome',
          sortable: false,
        },
        { title: 'Operação', key: 'tipo_movimentacao', sortable: false },
        { title: 'Tipo', key: 'motivo', sortable: false },
        { title: 'Quantidade', key: 'quantidade', sortable: false },
        { title: 'Usuário', key: 'usuario.nome', sortable: false },
        { title: 'Registrado em', key: 'registrado_em', sortable: false },
        { title: 'Observação', key: 'observacao', sortable: false },
      ],
    }
  },

  async mounted() {
    const produtos = await api.get('/produtos', { params: { limite: 100 } })
    this.produtos = produtos.data.dados

    const usuarios = await api.get('/usuarios', { params: { limite: 100 } })
    this.usuarios = usuarios.data.dados

    const localizacoes = await api.get('/localizacoes')
    this.localizacoes = localizacoes.data.map((l: any) => ({
      idlocalizacao: l.idlocalizacao,
      texto: `Corredor ${l.corredor}, prateleira ${l.prateleira}, seção ${l.secao}`,
    }))
  },

  methods: {
    formatarQuantidade,
    trocarOperacao() {
      this.form.motivo = this.motivos[this.form.tipo]?.[0] ?? null
      this.carregarOpcoes()
    },

    async carregarOpcoes() {
      this.opcao = null
      this.opcoes = []

      if (!this.idproduto) {
        return
      }

      if (this.form.tipo === 'ENTRADA') {
        const response = await api.get(`/recebimentos/itens/produto/${this.idproduto}`)

        this.opcoes = response.data.map((item: any) => ({
          idrecebimentoItem: item.idrecebimento_item,
          texto: `Lote ${item.lote.numero_lote} - recebido: ${formatarQuantidade(item.quantidade_recebida)}`,
        }))
      } else {
        const response = await api.get(`/estoque-saldos/produto/${this.idproduto}`)

        this.opcoes = response.data
          .filter((saldo: any) => Number(saldo.quantidade) > 0)
          .map((saldo: any) => ({
            idrecebimentoItem: saldo.recebimentoitem.idrecebimento_item,
            idlocalizacao: saldo.localizacao.idlocalizacao,
            texto: `Lote ${saldo.recebimentoitem.lote.numero_lote}, corredor ${saldo.localizacao.corredor} - saldo: ${formatarQuantidade(saldo.quantidade)}`,
          }))
      }
    },

    async salvar() {
      const entrada = this.form.tipo === 'ENTRADA'

      try {
        await api.post('/movimentacoes', {
          tipo: this.form.tipo,
          motivo: this.form.motivo || undefined,
          quantidade: String(this.form.quantidade),
          observacao: this.form.observacao || undefined,
          idrecebimentoItem: this.opcao.idrecebimentoItem,
          idlocalizacao: entrada ? this.idlocalizacao : this.opcao.idlocalizacao,

          data_movimentacao: `${this.dataMovimento}T12:00:00-03:00`,
        })

        toast.success('Movimentação registrada com sucesso!')

        this.form.quantidade = ''
        await this.carregarOpcoes()
        await this.carregarHistorico()
      } catch (error) {
        toast.error(mensagemErro(error))
      }
    },

    async carregarHistorico() {
      const filtros = Object.fromEntries(Object.entries(this.filtros).filter(([, valor]) => valor))

      const response = await api.get('/movimentacoes', {
        params: { ...filtros, pagina: this.pagina, limite: this.porPagina },
      })

      this.historico = response.data.dados
      this.total = response.data.total
    },

    filtrar() {
      if (this.pagina === 1) {
        this.carregarHistorico()
      } else {
        this.pagina = 1
      }
    },
  },
}
</script>
