<template>
  <v-main class="bg-grey-lighten-4">
    <v-container max-width="800">
      <v-card class="pa-4">
        <v-card-title>Criar conta</v-card-title>

        <v-card-text>
          <UsuarioForm @salvo="$router.push('/login')" />
        </v-card-text>

        <v-card-actions>
          <v-btn to="/login" variant="text">Voltar ao login</v-btn>
        </v-card-actions>
      </v-card>
    </v-container>
  </v-main>
</template>

<script lang="ts">
import UsuarioForm from '@/components/UsuarioForm.vue'

export default {
  name: 'CadastroView',

  components: { UsuarioForm },
}
</script>
