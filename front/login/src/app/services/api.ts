/**
 * services/api.ts
 * Camada única de comunicação com o backend.
 * Nenhum componente deve usar fetch() diretamente — sempre passe
 * por aqui. Isso centraliza a URL do backend, o tratamento de
 * erro e a leitura do token em um único lugar.
 */

// Endereço do backend. Em produção, troque para o domínio real.
const API_BASE_URL = 'http://localhost:3000';

// ── Erro tipado para diferenciar falha de rede de erro da API ──
export class ApiError extends Error {
  status: number;
  detalhes?: Array<{ campo: string; mensagem: string }>;

  constructor(
    message: string,
    status: number,
    detalhes?: Array<{ campo: string; mensagem: string }>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detalhes = detalhes;
  }
}

/**
 * Converte qualquer erro capturado em uma mensagem legível para
 * mostrar na tela. Usa os detalhes de validação do Zod quando existem.
 */
export function mensagemDeErro(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.detalhes && err.detalhes.length > 0) {
      return err.detalhes.map(d => d.mensagem).join(' ');
    }
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'Ocorreu um erro inesperado. Tente novamente.';
}

// ── Helpers internos de requisição ────────────────────────────
async function request<T>(
  path: string,
  options: { method: string; body?: unknown; token?: string }
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method,
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    // fetch() lança erro só quando nem consegue alcançar o servidor
    // (servidor desligado, CORS bloqueado, sem internet, etc.)
    throw new ApiError(
      `Não foi possível conectar ao servidor. Verifique se o backend está rodando em ${API_BASE_URL}`,
      0
    );
  }

  let data: any = {};
  try {
    data = await response.json();
  } catch {
    // corpo vazio — algumas respostas (ex: 204) não têm JSON
  }

  if (!response.ok) {
    throw new ApiError(data.erro || 'Ocorreu um erro. Tente novamente.', response.status, data.detalhes);
  }

  return data as T;
}

// ── Tipos compartilhados ───────────────────────────────────────
export type PerfilBackend = 'aluno' | 'refeicao' | 'direcao' | 'superadmin';

export interface LoginResponse {
  token: string;
  nome: string;
  perfil: PerfilBackend;
}

export interface PerfilResponse {
  nome: string;
  email: string;
  perfil: PerfilBackend;
  curso?: string;
  ano?: number;
  periodo?: string;
  data_nascimento?: string;
  foto_url?: string | null;
  refeicoes: string[]; // ex: ['Almoço', 'Lanche']
}

export interface CadastroPayload {
  nome: string;
  email: string;
  senha: string;
  data_nascimento: string; // formato AAAA-MM-DD
  curso: string;
  ano: number;
  periodo: string;
  refeicoes: string[]; // ex: ['Almoço', 'Lanche']
}

// ── Endpoints de autenticação ──────────────────────────────────
export function login(email: string, senha: string) {
  return request<LoginResponse>('/login', { method: 'POST', body: { email, senha } });
}

export function cadastro(payload: CadastroPayload) {
  return request<{ mensagem: string }>('/cadastro', { method: 'POST', body: payload });
}

export function recuperarSenha(email: string) {
  return request<{ mensagem: string }>('/recuperar-senha', { method: 'POST', body: { email } });
}

export function getPerfil(token: string) {
  return request<PerfilResponse>('/perfil', { method: 'GET', token });
}

export function putMinhasRefeicoes(refeicoes: string[], token: string) {
  return request<{ mensagem: string; refeicoes: string[] }>('/perfil/refeicoes', {
    method: 'PUT',
    body: { refeicoes },
    token,
  });
}

export function putMinhaSenha(senhaAtual: string, novaSenha: string, token: string) {
  return request<{ mensagem: string }>('/perfil/senha', {
    method: 'PUT',
    body: { senhaAtual, novaSenha },
    token,
  });
}

// Upload de foto usa FormData — não passa pelo helper `request()`,
// que sempre define Content-Type: application/json.
export async function postMinhaFoto(arquivo: File, token: string) {
  const formData = new FormData();
  formData.append('imagem', arquivo);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/perfil/foto`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique sua internet.');
  }

  const dados = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(dados.erro || 'Erro ao enviar a foto.');
  }
  return dados as { mensagem: string; foto_url: string };
}

// ── Conversão entre nomes usados no front e no backend ─────────
// O front usa ids curtos para os ícones (breakfast/lunch/snack);
// o backend usa os nomes completos definidos no banco (ENUM).
export const mealIdToLabel: Record<string, string> = {
  breakfast: 'Café da manhã',
  lunch: 'Almoço',
  snack: 'Lanche',
};

export const mealLabelToId: Record<string, string> = {
  'Café da manhã': 'breakfast',
  'Almoço': 'lunch',
  'Lanche': 'snack',
};

// O front usa 'refeitorio' como id de perfil; o backend usa 'refeicao'.
export function mapPerfilBackendParaFrontend(
  perfil: PerfilBackend
): 'aluno' | 'refeitorio' | 'direcao' | 'superadmin' {
  if (perfil === 'refeicao') return 'refeitorio';
  return perfil;
}

// ── Sessão (token salvo no login) ───────────────────────────────
export function getToken(): string | null {
  return localStorage.getItem('cardapio_token') || sessionStorage.getItem('cardapio_token');
}

// ── Cardápio ────────────────────────────────────────────────────
export interface PratoCardapio {
  id_cardapio: number;
  refeicao: string; // 'Café da manhã' | 'Almoço' | 'Lanche'
  data_cardapio: string;
  nome: string;
  descricao: string;
  categoria: string;
}

export function getCardapioHoje() {
  return request<PratoCardapio[]>('/cardapio/hoje', { method: 'GET' });
}

export function getCardapioPorData(data: string) {
  return request<PratoCardapio[]>(`/cardapio/${data}`, { method: 'GET' });
}

// ── Comentários ─────────────────────────────────────────────────
export interface ComentarioBackend {
  id_comentario: number;
  mensagem: string | null; // null quando ocultado pela moderação
  tipo: string;
  status?: string;
  criado_em: string;
  editado_em: string | null;
  id_pai: number | null;
  autor: string;
  ocultado?: boolean;
  midias?: { url: string; tipo: string }[];
}

export function getComentarios(idCardapio: number) {
  return request<ComentarioBackend[]>(`/comentarios/${idCardapio}`, { method: 'GET' });
}

export interface PostComentarioPayload {
  id_cardapio: number;
  tipo: string;
  mensagem: string;
  id_pai?: number | null;
}

export function postComentario(payload: PostComentarioPayload, token: string) {
  return request<{ mensagem: string; id_comentario: number; status?: string }>(
    '/comentarios',
    { method: 'POST', body: payload, token }
  );
}

// Variante com imagem anexada — precisa de FormData (multipart),
// então não passa pelo helper `request()` (que sempre manda JSON).
export async function postComentarioComImagem(payload: PostComentarioPayload, imagem: File, token: string) {
  const formData = new FormData();
  formData.append('id_cardapio', String(payload.id_cardapio));
  formData.append('tipo', payload.tipo);
  formData.append('mensagem', payload.mensagem);
  if (payload.id_pai) formData.append('id_pai', String(payload.id_pai));
  formData.append('imagem', imagem);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/comentarios`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique sua internet.');
  }

  const dados = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(dados.erro || 'Erro ao enviar o comentário.');
  }
  return dados as { mensagem: string; id_comentario: number; status?: string };
}

export function editarComentario(id: number, mensagem: string, token: string) {
  return request<{ mensagem: string }>(`/comentarios/${id}`, {
    method: 'PUT',
    body: { mensagem },
    token,
  });
}

export interface MeuComentario {
  id_comentario: number;
  mensagem: string;
  tipo: string;
  status: 'visivel' | 'oculto' | 'pendente' | 'recusado';
  criado_em: string;
  editado_em: string | null;
  data_cardapio: string;
}

export function getMeusComentarios(token: string) {
  return request<MeuComentario[]>('/comentarios/meus', { method: 'GET', token });
}

// ── Avisos ──────────────────────────────────────────────────────
export interface Aviso {
  id_aviso: number;
  titulo: string;
  mensagem: string;
  publicado_em: string;
  valido_ate: string | null;
  publicado_por_nome: string;
  status?: 'ativo' | 'inativo';
}

// Pública — qualquer pessoa vê os avisos ativos (usado no dashboard do aluno)
// ── Avaliações (estrelas de 1 a 5 por cardápio do dia) ──────────
export interface MediaAvaliacao {
  media: number | null;
  total: number;
}

export function getMediaAvaliacao(idCardapio: number) {
  return request<MediaAvaliacao>(`/avaliacoes/${idCardapio}`, { method: 'GET' });
}

export function getMinhaAvaliacao(idCardapio: number, token: string) {
  return request<{ nota: number | null }>(`/avaliacoes/${idCardapio}/minha`, { method: 'GET', token });
}

export function postAvaliacao(idCardapio: number, nota: number, token: string) {
  return request<{ mensagem: string }>('/avaliacoes', {
    method: 'POST',
    body: { id_cardapio: idCardapio, nota },
    token,
  });
}

export function getAvisos() {
  return request<Aviso[]>('/avisos', { method: 'GET' });
}

// Administrativa — direção/superadmin veem todos (inclusive inativos)
export function getAdminAvisos(token: string) {
  return request<Aviso[]>('/admin/avisos', { method: 'GET', token });
}

export function postAdminAviso(payload: { titulo: string; mensagem: string; valido_ate?: string }, token: string) {
  return request<{ mensagem: string; id: number }>('/admin/avisos', { method: 'POST', body: payload, token });
}

export function patchAdminAvisoStatus(id: number, status: 'ativo' | 'inativo', token: string) {
  return request<{ mensagem: string }>(`/admin/avisos/${id}/status`, { method: 'PATCH', body: { status }, token });
}

export function apagarComentario(id: number, token: string) {
  return request<{ mensagem: string }>(`/comentarios/${id}`, { method: 'DELETE', token });
}

export function moderarComentario(id: number, acao: 'ocultar' | 'revelar', motivo: string, token: string) {
  return request<{ mensagem: string }>(`/comentarios/${id}/moderar`, {
    method: 'PATCH',
    body: { acao, motivo },
    token,
  });
}

export interface ModeracaoHistorico {
  id_moderacao: number;
  acao: 'ocultar' | 'revelar';
  motivo: string;
  feito_em: string;
  feito_por: string;
}

export function getHistoricoModeracao(idComentario: number, token: string) {
  return request<ModeracaoHistorico[]>(`/comentarios/${idComentario}/moderacoes`, { method: 'GET', token });
}

// ── Admin — estatísticas do dashboard ──────────────────────────
export interface AdminStats {
  alunos: number;
  cardapios: number;
  comentarios: number;
  funcionarios: number;
  comentariosHoje: number;
  cardapiosHoje: number;
  atividade: { acao: string; usuario: string; data_hora: string }[];
}

export function getAdminStats(token: string) {
  return request<AdminStats>('/admin/stats', { method: 'GET', token });
}

// ── Admin — pratos (catálogo) ──────────────────────────────────
export interface PratoAdmin {
  id_prato: number;
  id_escola: number;
  nome: string;
  descricao: string | null;
  categoria: string | null;
  imagem_url: string | null;
  ativo: 0 | 1;
}

export function getAdminPratos(token: string) {
  return request<PratoAdmin[]>('/admin/pratos', { method: 'GET', token });
}

export interface PratoPayload {
  nome: string;
  descricao?: string;
  categoria?: string;
  imagem_url?: string;
  ativo?: 0 | 1;
}

export function postAdminPrato(payload: PratoPayload, token: string) {
  return request<{ mensagem: string; id: number }>('/admin/pratos', { method: 'POST', body: payload, token });
}

export function putAdminPrato(id: number, payload: PratoPayload, token: string) {
  return request<{ mensagem: string }>(`/admin/pratos/${id}`, { method: 'PUT', body: payload, token });
}

export function deleteAdminPrato(id: number, token: string) {
  return request<{ mensagem: string }>(`/admin/pratos/${id}`, { method: 'DELETE', token });
}

// ── Admin — cardápios (gestão de dias/refeições) ───────────────
export interface CardapioAdmin {
  id_cardapio: number;
  refeicao: string;
  data_cardapio: string;
  criado_em: string;
  criado_por_nome: string;
  pratos: string | null; // nomes separados por vírgula, ex: "Arroz, Feijão"
}

export function getAdminCardapios(token: string, filtro?: { data?: string; mes?: string }) {
  const params = new URLSearchParams();
  if (filtro?.data) params.set('data', filtro.data);
  if (filtro?.mes) params.set('mes', filtro.mes);
  const query = params.toString() ? `?${params.toString()}` : '';
  return request<CardapioAdmin[]>(`/admin/cardapios${query}`, { method: 'GET', token });
}

export interface CardapioDetalhe {
  id_cardapio: number;
  refeicao: string;
  data_cardapio: string;
  pratos: { id_prato: number; nome: string }[];
}

export function getAdminCardapioDetalhe(id: number, token: string) {
  return request<CardapioDetalhe>(`/admin/cardapios/${id}`, { method: 'GET', token });
}

export interface CardapioPayload {
  data_cardapio: string;
  refeicao: string;
  id_pratos: number[];
}

export function postAdminCardapio(payload: CardapioPayload, token: string) {
  return request<{ mensagem: string; id_cardapio: number }>('/admin/cardapios', { method: 'POST', body: payload, token });
}

export function putAdminCardapio(id: number, id_pratos: number[], token: string) {
  return request<{ mensagem: string }>(`/admin/cardapios/${id}`, { method: 'PUT', body: { id_pratos }, token });
}

export function deleteAdminCardapio(id: number, token: string) {
  return request<{ mensagem: string }>(`/admin/cardapios/${id}`, { method: 'DELETE', token });
}

// ── Admin — comentários (leitura + moderação por data) ─────────
export interface ComentarioAdmin {
  id_comentario: number;
  mensagem: string | null;
  tipo: string;
  status: 'visivel' | 'oculto' | 'pendente' | 'recusado';
  score: number;
  criado_em: string;
  editado_em: string | null;
  autor: string;
  data_cardapio: string;
}

export function getAdminComentarios(token: string, filtro?: { data?: string; status?: string }) {
  const params = new URLSearchParams();
  if (filtro?.data) params.set('data', filtro.data);
  if (filtro?.status) params.set('status', filtro.status);
  const query = params.toString() ? `?${params.toString()}` : '';
  return request<ComentarioAdmin[]>(`/admin/comentarios${query}`, { method: 'GET', token });
}

// ── Admin — alunos ──────────────────────────────────────────────
export interface AlunoAdmin {
  id_aluno: number;
  nome: string;
  email: string;
  curso: string;
  ano: number;
  periodo: string;
  status: 0 | 1;
  email_verificado: 0 | 1;
  criado_em: string;
}

export function getAdminAlunos(token: string) {
  return request<AlunoAdmin[]>('/admin/alunos', { method: 'GET', token });
}

export function patchAlunoStatus(id: number, status: 0 | 1, token: string) {
  return request<{ mensagem: string }>(`/admin/alunos/${id}/status`, { method: 'PATCH', body: { status }, token });
}

// ── Admin — funcionários ─────────────────────────────────────
export interface FuncionarioAdmin {
  id_funcionario: number;
  nome: string;
  email: string;
  perfil: 'refeicao' | 'direcao' | 'superadmin';
  status: 0 | 1;
  criado_em: string;
}

export function getAdminFuncionarios(token: string) {
  return request<FuncionarioAdmin[]>('/admin/funcionarios', { method: 'GET', token });
}

export interface FuncionarioPayload {
  nome: string;
  email: string;
  senha: string;
  perfil: 'refeicao' | 'direcao';
}

export function postAdminFuncionario(payload: FuncionarioPayload, token: string) {
  return request<{ mensagem: string; id: number }>('/admin/funcionarios', { method: 'POST', body: payload, token });
}

export function putAdminFuncionario(id: number, payload: { perfil: string; status: 0 | 1 }, token: string) {
  return request<{ mensagem: string }>(`/admin/funcionarios/${id}`, { method: 'PUT', body: payload, token });
}
