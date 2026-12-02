import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import CadastroView from '@/views/CadastroView.vue'
import ProdutosView from '@/views/ProdutosView.vue'
import UsuariosView from '@/views/UsuariosView.vue'
import RecebimentosView from '@/views/RecebimentosView.vue'
import MovimentacoesView from '@/views/MovimentacoesView.vue'
import EstoqueView from '@/views/EstoqueView.vue'
import { useAuthStore } from '@/stores/auth.ts'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/produtos', name: 'produtos', component: ProdutosView },
    { path: '/usuarios', name: 'usuarios', component: UsuariosView },
    { path: '/recebimentos', name: 'recebimentos', component: RecebimentosView },
    { path: '/movimentacoes', name: 'movimentacoes', component: MovimentacoesView },
    { path: '/estoque', name: 'estoque', component: EstoqueView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/cadastro', name: 'cadastro', component: CadastroView },
  ],
})

const paginasPublicas = ['login', 'cadastro']

router.beforeEach((to) => {
  const authStore = useAuthStore()
  const publica = paginasPublicas.includes(String(to.name))

  if (!publica && !authStore.token) {
    return { name: 'login' }
  }

  if (publica && authStore.token) {
    return { name: 'home' }
  }
})

export default router