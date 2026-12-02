<template>
  <AppLayout>
    <v-container fluid>
      <v-row align="center" justify="space-between">
        <v-col>
          <h1>Usuários</h1>
          <p>Gerenciamento de usuários.</p>
        </v-col>

        <v-col cols="auto">
          <v-btn color="primary" prepend-icon="mdi-plus" @click="abrir(null)"> Novo usuário </v-btn>
        </v-col>
      </v-row>

      <v-data-table-server
        v-model:page="pagina"
        v-model:items-per-page="porPagina"
        :headers="cabecalhos"
        :items="usuarios"
        :items-length="total"
        :items-per-page-options="[10, 25, 50]"
        no-data-text="Nenhum usuário cadastrado."
        @update:options="carregarUsuarios"
      >
        <template v-slot:item.contato="{ item }">
          {{ item.contato ? `(${item.contato.ddd}) ${item.contato.numero}` : '-' }}
        </template>

        <template v-slot:item.cidade="{ item }">
          {{ item.endereco.cidade.nome }} / {{ item.endereco.cidade.estado.uf }}
        </template>

        <template v-slot:item.acoes="{ item }">
          <v-btn size="small" variant="text" color="primary" @click="abrir(item)">
            <v-icon>mdi-pencil-outline</v-icon>
          </v-btn>
        </template>
      </v-data-table-server>

      <v-dialog v-model="dialog" max-width="800">
        <v-card class="pa-4">
          <v-card-title>
            {{ selecionado ? 'Editar usuário' : 'Novo usuário' }}
          </v-card-title>

          <v-card-text>
            <UsuarioForm v-if="dialog" :usuario="selecionado" @salvo="aoSalvar" />
          </v-card-text>
        </v-card>
      </v-dialog>
    </v-container>
  </AppLayout>
</template>

<script lang="ts">
import AppLayout from '@/layouts/AppLayout.vue'
import UsuarioForm from '@/components/UsuarioForm.vue'
import api from '@/services/api'

export default {
  name: 'UsuariosView',

  components: { AppLayout, UsuarioForm },

  data() {
    return {
      usuarios: [] as any[],
      total: 0,
      pagina: 1,
      porPagina: 10,

      dialog: false,
      selecionado: null as any,

      cabecalhos: [
        { title: 'Nome', key: 'nome' },
        { title: 'E-mail', key: 'email' },
        { title: 'Contato', key: 'contato', sortable: false },
        { title: 'Cidade', key: 'cidade', sortable: false },
        { title: 'Ações', key: 'acoes', sortable: false },
      ],
    }
  },

  methods: {
    async carregarUsuarios() {
      const response = await api.get('/usuarios', {
        params: { pagina: this.pagina, limite: this.porPagina },
      })

      this.usuarios = response.data.dados
      this.total = response.data.total
    },

    abrir(usuario: any) {
      this.selecionado = usuario
      this.dialog = true
    },

    aoSalvar() {
      this.dialog = false
      this.carregarUsuarios()
    },
  },
}
</script>
