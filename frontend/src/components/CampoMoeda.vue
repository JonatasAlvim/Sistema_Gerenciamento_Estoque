<template>
  <v-text-field
    :model-value="texto"
    :label="label"
    variant="outlined"
    inputmode="numeric"
    @update:model-value="digitar"
  />
</template>

<script lang="ts">
import { formatarMoeda } from '@/services/formatar'

export default {
  name: 'CampoMoeda',

  props: {
    modelValue: { type: Number, default: 0 },
    label: { type: String, required: true },
  },

  emits: ['update:modelValue'],

  computed: {
    texto(): string {
      return formatarMoeda(this.modelValue)
    },
  },

  methods: {
    // os números digitados entram como centavos
    digitar(valor: string) {
      const centavos = Number(valor.replace(/\D/g, ''))
      this.$emit('update:modelValue', centavos / 100)
    },
  },
}
</script>
