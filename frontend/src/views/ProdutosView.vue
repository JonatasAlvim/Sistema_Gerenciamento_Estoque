
<template>
  <v-container fluid>
    <!-- Cabeçalho -->
    <v-row align="center" justify="space-between">
      <v-col>
        <h1>Produtos</h1>
        <p>Gerenciamento de produtos.</p>
      </v-col>

      <v-col cols="auto">
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          @click="dialog = true"
        >
          Adicionar produto
        </v-btn>
      </v-col>
    </v-row>

    <!-- Filtros -->
    <v-row align="center" class="mt-4 mb-2">
      <v-col cols="12" md="4">
        <v-text-field
          v-model="filtroNome"
          label="Pesquisar produto"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="comfortable"
          clearable
          hide-details
          @keyup.enter="filtrarProdutos"
        />
      </v-col>

      <v-col cols="12" md="2">
        <v-select
          v-model="filtroStatus"
          :items="statusProdutos"
          label="Status"
          variant="outlined"
          density="comfortable"
          clearable
          hide-details
        />
      </v-col>

      <v-col cols="12" md="2">
        <v-text-field
          v-model="precoMin"
          label="Preço mínimo"
          type="number"
          min="0"
          step="0.01"
          prefix="R$"
          variant="outlined"
          density="comfortable"
          hide-details
        />
      </v-col>

      <v-col cols="12" md="2">
        <v-text-field
          v-model="precoMax"
          label="Preço máximo"
          type="number"
          min="0"
          step="0.01"
          prefix="R$"
          variant="outlined"
          density="comfortable"
          hide-details
        />
      </v-col>

      <v-col cols="12" md="2">
        <v-btn
          color="primary"
          block
          @click="filtrarProdutos"
        >
          Pesquisar
        </v-btn>
      </v-col>
    </v-row>

    <!-- Tabela de produtos -->
    <v-data-table
      :headers="cabecalhos"
      :items="produtos"
      item-value="idproduto"
      no-data-text="Nenhum produto cadastrado."
    >
      <template v-slot:item.ativo="{ item }">
        <v-chip
          :color="item.ativo ? 'success' : 'error'"
          size="small"
        >
          {{ item.ativo ? 'Ativo' : 'Inativo' }}
        </v-chip>
      </template>
    </v-data-table>

    <!-- Modal de cadastro -->
    <v-dialog v-model="dialog" max-width="600">
      <v-card>
        <v-card-title>Adicionar produto</v-card-title>

        <v-card-text>
          <v-row>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="produto.codigo_produto"
                label="Código do produto"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="produto.nome"
                label="Nome"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="produto.descricao"
                label="Descrição"
                variant="outlined"
                rows="2"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-select
                v-model="produto.unidade_medida"
                :items="unidades"
                label="Unidade de medida"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="produto.estoque_minimo"
                label="Estoque mínimo"
                type="number"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-select
                v-model="produto.idcategoria"
                :items="categorias"
                item-title="nome"
                item-value="idcategoria"
                label="Categoria"
                variant="outlined"
                placeholder="Selecione uma categoria"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="produto.perecivel"
                label="Produto perecível"
                color="primary"
                hide-details
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" @click="salvarProduto">
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script lang="ts">
import api from '@/services/api'

export default {
  name: 'ProdutosView',

  data() {
    return {
      dialog: false,

      filtroNome: '',
      filtroStatus: null as string | null,
      precoMin: null as number | null,
      precoMax: null as number | null,

      statusProdutos: [
        { title: 'Ativo', value: 'ativo' },
        { title: 'Inativo', value: 'inativo' },
      ],

      unidades: [
        { title: 'Unidade', value: 'UN' },
        { title: 'Quilograma', value: 'KG' },
        { title: 'Litro', value: 'L' },
        { title: 'Caixa', value: 'CX' },
        { title: 'Pacote', value: 'PCT' },
        { title: 'Dúzia', value: 'DZ' },
        { title: 'Grama', value: 'G' },
        { title: 'Mililitro', value: 'ML' },
      ],

      categorias: [],

      produto: {
        codigo_produto: '',
        nome: '',
        descricao: '',
        unidade_medida: '',
        estoque_minimo: 0,
        idcategoria: null as number | null,
        perecivel: true,
      },

      produtos: [],

      cabecalhos: [
        { title: 'Código', key: 'codigo_produto' },
        { title: 'Nome', key: 'nome' },
        { title: 'Categoria', key: 'categoria.nome' },
        { title: 'Unidade', key: 'unidade_medida' },
        { title: 'Status', key: 'ativo' },
      ],
    }
  },

  mounted() {
    this.carregarCategorias()
    this.carregarProdutos()
  },

  methods: {
    async carregarCategorias() {
      try {
        const response = await api.get('/categorias')
        this.categorias = response.data
      } catch (error) {
        console.error('Erro ao carregar categorias:', error)
      }
    },

    async carregarProdutos() {
      try {
        const response = await api.get('/produtos')
        this.produtos = response.data
      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
      }
    },

    async filtrarProdutos() {
      if (
        this.precoMin !== null &&
        this.precoMax !== null &&
        Number(this.precoMin) > Number(this.precoMax)
      ) {
        alert('O preço mínimo não pode ser maior que o preço máximo.')
        return
      }

      try {
        const response = await api.get('/produtos', {
          params: {
            nome: this.filtroNome,
            status: this.filtroStatus,
            precoMin: this.precoMin,
            precoMax: this.precoMax,
          },
        })

        this.produtos = response.data
      } catch (error) {
        console.error('Erro ao filtrar produtos:', error)
        alert('Não foi possível filtrar os produtos.')
      }
    },

    async salvarProduto() {
      try {
        await api.post('/produtos', {
          codigo_produto: this.produto.codigo_produto,
          nome: this.produto.nome,
          descricao: this.produto.descricao,
          unidade_medida: this.produto.unidade_medida,
          estoque_minimo: Number(this.produto.estoque_minimo),
          idcategoria: this.produto.idcategoria,
          perecivel: this.produto.perecivel,
        })

        alert('Produto cadastrado com sucesso!')

        await this.carregarProdutos()
        this.limparFormulario()
        this.dialog = false
      } catch (error) {
        console.error('Erro ao cadastrar produto:', error)
        alert('Não foi possível cadastrar o produto.')
      }
    },

    limparFormulario() {
      this.produto = {
        codigo_produto: '',
        nome: '',
        descricao: '',
        unidade_medida: '',
        estoque_minimo: 0,
        idcategoria: null,
        perecivel: true,
      }
    },
  },
}
</script>