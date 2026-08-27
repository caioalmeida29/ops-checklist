// Dados da demonstração. Tudo fictício: lojas, histórico e catálogo reduzido.
// O sistema real opera com um catálogo maior (77 questões); a estrutura é a mesma.

const META_PCT = 85;
const LIMIAR_CRITICO_PP = 15;

const PERGUNTAS = [
  { id: "A1", pilar: "Atendimento", texto: "Equipe uniformizada e identificada", peso: 1 },
  { id: "A2", pilar: "Atendimento", texto: "Tempo de espera dentro do padrão", peso: 2 },
  { id: "A3", pilar: "Atendimento", texto: "Cliente recebido na entrada", peso: 1 },
  { id: "L1", pilar: "Limpeza", texto: "Salão limpo e organizado", peso: 2 },
  { id: "L2", pilar: "Limpeza", texto: "Banheiro limpo e abastecido", peso: 2 },
  { id: "L3", pilar: "Limpeza", texto: "Área externa e fachada limpas", peso: 1 },
  { id: "E1", pilar: "Estrutura", texto: "Iluminação 100% funcionando", peso: 1 },
  { id: "E2", pilar: "Estrutura", texto: "Mobiliário sem avarias", peso: 1 },
  { id: "E3", pilar: "Estrutura", texto: "Letreiro sem defeito", peso: 1 },
  { id: "P1", pilar: "Processos", texto: "Checklist de abertura preenchido", peso: 2 },
  { id: "P2", pilar: "Processos", texto: "Estoque mínimo conferido", peso: 1 },
  { id: "P3", pilar: "Processos", texto: "Cardápio de delivery ativo no horário", peso: 1 },
];

const LOJAS = [
  {
    id: "aurora-centro",
    nome: "Aurora Centro",
    endereco: "Rua das Palmeiras, 120",
    historico: [
      { data: "2026-05-02", nota: 79.0 },
      { data: "2026-06-05", nota: 83.5 },
      { data: "2026-07-08", nota: 86.0 },
    ],
  },
  {
    id: "aurora-jardins",
    nome: "Aurora Jardins",
    endereco: "Av. Central, 45",
    historico: [
      { data: "2026-06-10", nota: 72.0 },
      { data: "2026-07-12", nota: 75.5 },
    ],
  },
  {
    id: "vega-praia",
    nome: "Vega Praia",
    endereco: "Av. Beira-Mar, 900",
    historico: [
      { data: "2026-06-01", nota: 84.1 },
      { data: "2026-07-03", nota: 88.2 },
    ],
  },
];

// Visita de exemplo: permite chegar ao resultado em dois cliques.
const VISITA_EXEMPLO = {
  A1: { valor: "sim" },
  A2: { valor: "sim" },
  A3: { valor: "sim" },
  L1: { valor: "sim" },
  L2: { valor: "nao", obs: "Faltou papel e sabonete no banheiro masculino" },
  L3: { valor: "sim" },
  E1: { valor: "sim" },
  E2: { valor: "nao", obs: "Duas cadeiras com estofado rasgado" },
  E3: { valor: "sim" },
  P1: { valor: "sim" },
  P2: { valor: "sim" },
  P3: { valor: "na", obs: "Loja não opera delivery" },
};
