<template>
  <AppLayout>
    <v-container fluid>
      <!-- Cabeçalho -->
      <v-row align="center" justify="space-between">
        <v-col>
          <h1>Produtos</h1>
          <p>Gerenciamento de produtos.</p>
        </v-col>

        <v-col cols="auto">
          <v-btn color="primary" prepend-icon="mdi-plus" @click="abrirCadastro">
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
          <v-btn color="primary" block @click="filtrarProdutos"> Pesquisar </v-btn>
        </v-col>
      </v-row>

      <!-- Tabela de produtos -->
      <v-data-table-server
        v-model:page="pagina"
        v-model:items-per-page="porPagina"
        :headers="cabecalhos"
        :items="produtos"
        :items-length="total"
        :items-per-page-options="[10, 25, 50]"
        item-value="idproduto"
        no-data-text="Nenhum produto cadastrado."
        @update:options="carregarProdutos"
      >
        <template v-slot:item.preco="{ item }">
          {{ formatarMoeda(item.preco) }}
        </template>

        <template v-slot:item.data_validade="{ item }">
          {{ formatarData(item.data_validade) }}
        </template>

        <template v-slot:item.ativo="{ item }">
          <v-chip :color="item.ativo ? 'success' : 'error'" size="small">
            {{ item.ativo ? 'Ativo' : 'Inativo' }}
          </v-chip>
        </template>

        <!-- Destaques dos produtos críticos -->
        <template v-slot:item.alertas="{ item }">
          <v-chip v-if="venceEmBreve(item)" color="error" size="small" class="mr-1">
            Vence em breve
          </v-chip>

          <v-chip v-if="estoqueBaixo.includes(item.idproduto)" color="warning" size="small">
            Estoque baixo
          </v-chip>
        </template>

        <!-- Ações -->
        <template v-slot:item.acoes="{ item }">
          <v-btn size="small" variant="text" color="primary" @click="editarProduto(item)">
            <v-icon>mdi-pencil-outline</v-icon>
          </v-btn>

          <v-btn size="small" variant="text" color="error" @click="confirmarExclusao(item)">
            <v-icon>mdi-delete-outline</v-icon>
          </v-btn>
        </template>
      </v-data-table-server>

      <!-- Modal de cadastro e edição -->
      <v-dialog v-model="dialog" max-width="600">
        <v-card>
          <v-card-title>
            {{ idProdutoEdicao ? 'Editar produto' : 'Adicionar produto' }}
          </v-card-title>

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
                <v-text-field v-model="produto.nome" label="Nome" variant="outlined" />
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

              <v-col cols="12" sm="6">
                <CampoMoeda v-model="produto.preco" label="Preço" />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="produto.data_validade"
                  label="Data de validade"
                  type="date"
                  variant="outlined"
                  :disabled="!!idProdutoEdicao"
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

              <v-col cols="12">
                <v-switch
                  v-model="temNutricional"
                  label="Informar dados nutricionais"
                  color="primary"
                  hide-details
                />
              </v-col>

              <template v-if="temNutricional">
                <v-col cols="12" sm="6">
                  <v-text-field v-model="nutricional.porcao" label="Porção" variant="outlined" />
                </v-col>

                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="nutricional.alergenicos"
                    label="Alergênicos"
                    variant="outlined"
                  />
                </v-col>

                <v-col cols="12">
                  <v-textarea
                    v-model="nutricional.ingredientes"
                    label="Ingredientes"
                    variant="outlined"
                    rows="2"
                  />
                </v-col>

                <v-col cols="6" sm="4">
                  <v-text-field
                    v-model="nutricional.valor_energetico_kcal"
                    label="Calorias (kcal)"
                    type="number"
                    variant="outlined"
                  />
                </v-col>

                <v-col cols="6" sm="4">
                  <v-text-field
                    v-model="nutricional.carboidratos"
                    label="Carboidratos (g)"
                    type="number"
                    variant="outlined"
                  />
                </v-col>

                <v-col cols="6" sm="4">
                  <v-text-field
                    v-model="nutricional.proteinas"
                    label="Proteínas (g)"
                    type="number"
                    variant="outlined"
                  />
                </v-col>

                <v-col cols="6" sm="4">
                  <v-text-field
                    v-model="nutricional.gorduras_totais"
                    label="Gorduras (g)"
                    type="number"
                    variant="outlined"
                  />
                </v-col>

                <v-col cols="6" sm="4">
                  <v-text-field
                    v-model="nutricional.sodio"
                    label="Sódio (mg)"
                    type="number"
                    variant="outlined"
                  />
                </v-col>
              </template>
            </v-row>
          </v-card-text>

          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn @click="dialog = false">Cancelar</v-btn>
            <v-btn color="primary" @click="salvarProduto">
              {{ idProdutoEdicao ? 'Atualizar' : 'Salvar' }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Modal de confirmação de exclusão -->
      <v-dialog v-model="dialogExcluir" max-width="400">
        <v-card>
          <v-card-title>Excluir produto</v-card-title>

          <v-card-text>
            Deseja realmente desativar o produto
            <strong>{{ produtoParaExcluir?.nome }}</strong
            >?
          </v-card-text>

          <v-card-actions>
            <v-spacer></v-spacer>

            <v-btn @click="dialogExcluir = false"> Cancelar </v-btn>

            <v-btn color="error" @click="excluirProduto"> Confirmar exclusão </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-container>
  </AppLayout>
</template>

<script lang="ts">
import AppLayout from '@/layouts/AppLayout.vue'
import CampoMoeda from '@/components/CampoMoeda.vue'
import api, { mensagemErro } from '@/services/api'
import { formatarMoeda, formatarData } from '@/services/formatar'
import { toast } from 'vue3-toastify'

function produtoVazio() {
  return {
    codigo_produto: '',
    nome: '',
    descricao: '',
    unidade_medida: '',
    estoque_minimo: 0,
    preco: 0,
    data_validade: '',
    idcategoria: null as number | null,
    perecivel: true,
  }
}

export default {
  name: 'ProdutosView',

  components: { AppLayout, CampoMoeda },

  data() {
    return {
      dialog: false,
      idProdutoEdicao: null as string | null,

      dialogExcluir: false,
      produtoParaExcluir: null as any,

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

      categorias: [] as any[],

      produto: produtoVazio(),
      temNutricional: false,
      nutricional: {} as Record<string, string>,

      produtos: [] as any[],
      estoqueBaixo: [] as string[],
      total: 0,
      pagina: 1,
      porPagina: 10,

      cabecalhos: [
        { title: 'Código', key: 'codigo_produto' },
        { title: 'Nome', key: 'nome' },
        { title: 'Categoria', key: 'categoria.nome' },
        { title: 'Preço', key: 'preco' },
        { title: 'Validade', key: 'data_validade' },
        { title: 'Status', key: 'ativo' },
        { title: 'Alertas', key: 'alertas', sortable: false },
        { title: 'Ações', key: 'acoes', sortable: false },
      ],
    }
  },

  mounted() {
    this.carregarCategorias()
  },

  methods: {
    formatarMoeda,
    formatarData,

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
        const response = await api.get('/produtos', {
          params: {
            nome: this.filtroNome || undefined,
            status: this.filtroStatus || undefined,
            precoMin: this.precoMin ?? undefined,
            precoMax: this.precoMax ?? undefined,
            pagina: this.pagina,
            limite: this.porPagina,
          },
        })

        this.produtos = response.data.dados
        this.total = response.data.total

        // produtos com saldo abaixo do estoque mínimo
        const criticos = await api.get('/estoque-saldos/criticos')
        this.estoqueBaixo = criticos.data.map((item: any) => item.idproduto)
      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
        toast.error('Não foi possível carregar os produtos.')
      }
    },

    filtrarProdutos() {
      if (
        this.precoMin !== null &&
        this.precoMax !== null &&
        Number(this.precoMin) > Number(this.precoMax)
      ) {
        toast.warning('O preço mínimo não pode ser maior que o preço máximo.')
        return
      }

      // trocar de página já recarrega a lista
      if (this.pagina === 1) {
        this.carregarProdutos()
      } else {
        this.pagina = 1
      }
    },

    // vence em até 30 dias (ou já venceu)
    venceEmBreve(item: any) {
      if (!item.data_validade) {
        return false
      }

      const dias = (new Date(item.data_validade).getTime() - Date.now()) / 86400000
      return dias <= 30
    },

    abrirCadastro() {
      this.limparFormulario()
      this.dialog = true
    },

    async editarProduto(item: any) {
      const dados = item.raw || item

      this.idProdutoEdicao = dados.idproduto

      this.produto = {
        codigo_produto: dados.codigo_produto,
        nome: dados.nome,
        descricao: dados.descricao || '',
        unidade_medida: dados.unidade_medida,
        estoque_minimo: Number(dados.estoque_minimo),
        preco: Number(dados.preco),
        data_validade: dados.data_validade || '',
        idcategoria: dados.categoria?.idcategoria || null,
        perecivel: dados.perecivel,
      }

      // carrega os dados nutricionais
      this.nutricional = {}
      this.temNutricional = false

      const response = await api.get(`/produtos/${dados.idproduto}/nutricional`)

      if (response.data) {
        const n = response.data

        this.temNutricional = true
        this.nutricional = {
          porcao: n.porcao,
          ingredientes: n.ingredientes,
          alergenicos: n.alergenicos || '',
          valor_energetico_kcal: n.valor_energetico_kcal ?? '',
          carboidratos: n.carboidratos ?? '',
          proteinas: n.proteinas ?? '',
          gorduras_totais: n.gorduras_totais ?? '',
          sodio: n.sodio ?? '',
        }
      }

      this.dialog = true
    },

    async salvarProduto() {
      const dadosProduto: Record<string, unknown> = {
        codigo_produto: this.produto.codigo_produto,
        nome: this.produto.nome,
        descricao: this.produto.descricao,
        unidade_medida: this.produto.unidade_medida,
        estoque_minimo: Number(this.produto.estoque_minimo),
        preco: this.produto.preco,
        idcategoria: this.produto.idcategoria,
        perecivel: this.produto.perecivel,
      }

      if (this.temNutricional) {
        // campos vazios não são enviados
        dadosProduto.nutricional = Object.fromEntries(
          Object.entries(this.nutricional).filter(([, valor]) => valor !== ''),
        )
      }

      try {
        if (this.idProdutoEdicao) {
          // a validade não pode ser alterada
          await api.patch(`/produtos/${this.idProdutoEdicao}`, dadosProduto)

          toast.success('Produto atualizado com sucesso!')
        } else {
          if (this.produto.data_validade) {
            dadosProduto.data_validade = this.produto.data_validade
          }

          await api.post('/produtos', dadosProduto)

          toast.success('Produto cadastrado com sucesso!')
        }

        await this.carregarProdutos()
        this.limparFormulario()
        this.dialog = false
      } catch (error) {
        console.error('Erro ao salvar produto:', error)
        toast.error(mensagemErro(error))
      }
    },

    limparFormulario() {
      this.produto = produtoVazio()
      this.temNutricional = false
      this.nutricional = {}
      this.idProdutoEdicao = null
    },

    confirmarExclusao(item: any) {
      const dados = item.raw || item

      this.produtoParaExcluir = dados
      this.dialogExcluir = true
    },

    async excluirProduto() {
      try {
        await api.delete(`/produtos/${this.produtoParaExcluir.idproduto}`)

        toast.success('Produto desativado com sucesso!')

        this.dialogExcluir = false
        this.produtoParaExcluir = null

        await this.carregarProdutos()
      } catch (error) {
        console.error('Erro ao excluir produto:', error)
        toast.error('Não foi possível desativar o produto.')
      }
    },
  },
}
</script>
