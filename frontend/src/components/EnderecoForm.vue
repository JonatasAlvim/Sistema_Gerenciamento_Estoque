<template>
  <v-row>
    <v-col cols="12" md="4">
      <v-select
        v-model="idestado"
        :items="estados"
        item-title="nome"
        item-value="idestado"
        label="Estado"
        variant="outlined"
        @update:model-value="trocarEstado"
      />
    </v-col>

    <v-col cols="12" md="8">
      <v-autocomplete
        v-model="endereco.idcidade"
        :items="cidades"
        item-title="nome"
        item-value="idcidade"
        label="Cidade"
        variant="outlined"
        :disabled="!idestado"
      />
    </v-col>

    <v-col cols="12" md="9">
      <v-text-field v-model="endereco.logradouro" label="Logradouro" variant="outlined" />
    </v-col>
    <v-col cols="12" md="3">
      <v-text-field v-model="endereco.numero" label="Número" variant="outlined" />
    </v-col>
    <v-col cols="12" md="4">
      <v-text-field v-model="endereco.bairro" label="Bairro" variant="outlined" />
    </v-col>
    <v-col cols="12" md="4">
      <v-text-field v-model="endereco.cep" label="CEP" variant="outlined" />
    </v-col>
    <v-col cols="12" md="4">
      <v-text-field v-model="endereco.complemento" label="Complemento" variant="outlined" />
    </v-col>
  </v-row>
</template>

<script lang="ts">
import api from '@/services/api'

export default {
  name: 'EnderecoForm',

  props: {
    endereco: { type: Object, required: true },
    estadoInicial: { type: Number, default: null },
  },

  data() {
    return {
      idestado: this.estadoInicial as number | null,
      estados: [] as any[],
      cidades: [] as any[],
    }
  },

  async mounted() {
    this.estados = (await api.get('/estados')).data
    await this.carregarCidades()
  },

  methods: {
    async carregarCidades() {
      if (this.idestado) {
        this.cidades = (await api.get(`/cidades/estado/${this.idestado}`)).data
      }
    },

    async trocarEstado() {
      this.endereco.idcidade = null
      await this.carregarCidades()
    },
  },
}
</script>
