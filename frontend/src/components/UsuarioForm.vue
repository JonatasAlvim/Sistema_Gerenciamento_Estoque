<template>
  <v-form @submit.prevent="salvar">
    <v-text-field v-model="form.nome" label="Nome" variant="outlined" />
    <v-text-field v-model="form.email" label="E-mail" type="email" variant="outlined" />

    <v-row v-if="!usuario">
      <v-col cols="12" md="6">
        <v-text-field v-model="form.cpf" label="CPF (só números)" maxlength="11" variant="outlined" />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field v-model="form.senha" label="Senha (mínimo 8)" type="password" variant="outlined" />
      </v-col>
    </v-row>

    <h3 class="mb-2">Contato</h3>
    <v-row>
      <v-col cols="4" md="2">
        <v-text-field v-model="form.contato.ddd" label="DDD" maxlength="2" variant="outlined" />
      </v-col>
      <v-col cols="8" md="5">
        <v-text-field v-model="form.contato.numero" label="Número" maxlength="9" variant="outlined" />
      </v-col>
      <v-col cols="12" md="5">
        <v-select
          v-model="form.contato.tipo"
          :items="['Celular', 'Comercial', 'Fixo', 'WhatsApp']"
          label="Tipo"
          variant="outlined"
        />
      </v-col>
    </v-row>

    <h3 class="mb-2">Endereço</h3>
    <EnderecoForm :endereco="form.endereco" :estado-inicial="estadoInicial" />

    <v-btn type="submit" color="primary" :loading="salvando">Salvar</v-btn>
  </v-form>
</template>

<script lang="ts">
import { toast } from 'vue3-toastify'
import api, { mensagemErro } from '@/services/api'
import EnderecoForm from '@/components/EnderecoForm.vue'

export default {
  name: 'UsuarioForm',

  components: { EnderecoForm },

  props: {
    usuario: { type: Object, default: null },
  },

  emits: ['salvo'],

  data() {
    const u = this.usuario

    return {
      salvando: false,
      estadoInicial: u?.endereco.cidade.estado.idestado ?? null,
      form: {
        nome: u?.nome ?? '',
        email: u?.email ?? '',
        cpf: '',
        senha: '',
        contato: {
          ddd: u?.contato?.ddd ?? '',
          numero: u?.contato?.numero ?? '',
          tipo: u?.contato?.tipo ?? 'Celular',
        },
        endereco: {
          logradouro: u?.endereco.logradouro ?? '',
          numero: u?.endereco.numero ?? '',
          complemento: u?.endereco.complemento ?? '',
          bairro: u?.endereco.bairro ?? '',
          cep: u?.endereco.cep ?? '',
          idcidade: u?.endereco.cidade.idcidade ?? null,
        },
      },
    }
  },

  methods: {
    async salvar() {
      this.salvando = true

      const endereco: Record<string, unknown> = { ...this.form.endereco }
      if (!endereco.complemento) {
        delete endereco.complemento
      }

      try {
        if (this.usuario) {
          await api.patch(`/usuarios/${this.usuario.idusuario}`, {
            nome: this.form.nome,
            email: this.form.email,
            contato: this.form.contato,
            endereco,
          })
          toast.success('Usuário atualizado com sucesso!')
        } else {
          await api.post('/usuarios', { ...this.form, endereco })
          toast.success('Usuário cadastrado com sucesso!')
        }

        this.$emit('salvo')
      } catch (error) {
        toast.error(mensagemErro(error))
      } finally {
        this.salvando = false
      }
    },
  },
}
</script>