<template>
  <v-main class="bg-grey-lighten-4">
    <v-container class="d-flex align-center justify-center" style="min-height: 100vh" fluid>
      <v-row justify="center" class="w-100">
        <v-col cols="12" sm="8" md="5" lg="4">
          <v-card class="pa-6" elevation="4">
            <v-card-title class="text-h5 text-center"> Estoque </v-card-title>

            <v-card-subtitle class="text-center mb-4"> Entre com suas credenciais </v-card-subtitle>

            <v-card-text>
              <v-form @submit.prevent="entrar">
                <v-text-field
                  v-model="email"
                  label="E-mail"
                  type="email"
                  prepend-inner-icon="mdi-email-outline"
                  variant="outlined"
                  required
                />

                <v-text-field
                  v-model="senha"
                  label="Senha"
                  type="password"
                  prepend-inner-icon="mdi-lock-outline"
                  variant="outlined"
                  required
                />

                <v-alert v-if="erro" type="error" density="compact" class="mb-4">
                  {{ erro }}
                </v-alert>

                <v-btn
                  color="primary"
                  block
                  size="large"
                  type="submit"
                  :loading="carregando"
                  :disabled="carregando"
                  class="mt-4"
                >
                  Entrar
                </v-btn>
                <v-btn to="/cadastro" variant="text" block class="mt-2"> Criar conta </v-btn>
              </v-form>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </v-main>
</template>

<script lang="ts">
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'LoginView',

  data() {
    return {
      email: '',
      senha: '',
      erro: '',
      carregando: false,
    }
  },

  methods: {
    async entrar() {
      this.erro = ''
      this.carregando = true

      try {
        const authStore = useAuthStore()

        await authStore.login(this.email, this.senha)

        await this.$router.push('/')
      } catch {
        this.erro = 'E-mail ou senha inválidos.'
      } finally {
        this.carregando = false
      }
    },
  },
}
</script>
