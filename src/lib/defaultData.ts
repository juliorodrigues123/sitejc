import type {
  BlogPost,
  InstitutionalContent,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '../shared/types.ts';

const INITIAL_TIMESTAMP = '2026-12-01T12:00:00.000Z';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: 'JC Soluções Financeiras',
  siteDomain: '',
  commercialEmail: 'contato@jcsolucoesfinanceiras.com.br',
  phone: '(00) 0000-0000 (Provisório editável)',
  whatsappNumber: '',
  whatsappDefaultMessage:
    'Olá! Gostaria de conversar com a equipe da JC Soluções Financeiras sobre soluções disponíveis.',
  businessHours: 'Segunda a sexta, das 09h às 18h (editável no painel)',
  address: 'Endereço comercial ainda não confirmado — editável no painel administrativo',
  addressConfirmed: false,
  instagramUrl: '',
  linkedinUrl: '',
  facebookUrl: '',
  gaMeasurementId: '',
  searchConsoleToken: '',
  provisionalBannerNote:
    'Alguns dados comerciais de contato exibidos nesta versão são provisórios e podem ser atualizados a qualquer momento no Painel Administrativo.',
};

export const DEFAULT_INSTITUTIONAL_CONTENT: InstitutionalContent = {
  homeHeroTitle: 'Suas conquistas começam com as soluções certas.',
  homeHeroSubtitle:
    'Na JC Soluções Financeiras, conectamos você às melhores possibilidades para organizar sua vida financeira, realizar projetos e conquistar seus objetivos.',
  homeAboutKicker: 'Consultoria e Direcionamento Financeiro',
  homeAboutTitle: 'Clareza técnica e atendimento humano em cada decisão financeira.',
  homeAboutDescription:
    'A JC Soluções Financeiras atua com foco em escuta ativa, análise responsável e apresentação transparente de alternativas para pessoas físicas e empresas. Nosso papel é simplificar escolhas complexas sem promessas irreais.',
  homeCommitmentNote:
    'Todas as solicitações passam por análise individualizada e confirmação de disponibilidade junto à nossa equipe.',
  aboutTitle: 'Mais do que soluções financeiras, construímos possibilidades.',
  aboutHistory:
    'A JC Soluções Financeiras nasceu com o propósito de tornar o acesso à orientação financeira mais claro, acessível e responsável. Este texto institucional é totalmente editável no painel administrativo para refletir marcos reais da trajetória da empresa sem informações presumidas.',
  aboutMission:
    'Conectar pessoas e empresas a alternativas financeiras adequadas à sua realidade, por meio de atendimento transparente, ético e orientado ao planejamento sustentável.',
  aboutVision:
    'Ser reconhecida pela seriedade na condução de cada atendimento e pela confiança construída com clientes que valorizam clareza e responsabilidade.',
  aboutValues: [
    'Transparência em todas as condições, prazos e custos apresentados.',
    'Responsabilidade na recomendação apenas de caminhos compatíveis com o perfil do cliente.',
    'Atendimento humanizado, respeitando o momento e os objetivos de cada pessoa ou empresa.',
    'Proteção rigorosa dos dados pessoais e empresariais conforme a LGPD.',
  ],
  aboutCommitment:
    'Não fazemos promessas de aprovação automática nem apresentamos condições inexistentes. Cada atendimento começa ouvindo sua necessidade para buscar alternativas viáveis com total clareza.',
  faqItems: [
    {
      question: 'A simulação ou envio do formulário garante aprovação imediata?',
      answer:
        'Não. O envio da solicitação inicia um atendimento consultivo e uma análise preliminar junto à equipe da JC Soluções Financeiras. A viabilidade, disponibilidade do produto e eventuais condições dependem de confirmação e avaliação individualizada.',
    },
    {
      question: 'Preciso informar CPF ou CNPJ logo no primeiro contato?',
      answer:
        'O preenchimento de CPF ou CNPJ é opcional na etapa inicial de solicitação. Caso opte por informar para agilizar o entendimento do perfil, os dados são tratados em ambiente seguro e protegidos conforme a LGPD.',
    },
    {
      question: 'A JC atende tanto pessoas físicas quanto empresas?',
      answer:
        'Sim. Contamos com frentes específicas para objetivos pessoais (organização financeira, aquisição de bens, consórcios e crédito) e para empresas (capital de giro, fluxo de caixa e expansão).',
    },
    {
      question: 'Como funciona o atendimento após eu enviar minha solicitação?',
      answer:
        'Nossa equipe recebe seu pedido com o melhor horário informado, analisa a categoria de interesse e entra em contato por e-mail, telefone ou WhatsApp para orientar os próximos passos com clareza.',
    },
  ],
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-emprestimos-credito',
    title: 'Empréstimos e Crédito Pessoal',
    category: 'Empréstimos e crédito',
    description:
      'Estruturação e busca de alternativas de crédito pessoal adequadas à sua capacidade de pagamento, com orientação transparente sobre prazos e encargos.',
    features: [
      'Análise consultiva do perfil e necessidade real',
      'Comparação criteriosa entre modalidades disponíveis',
      'Clareza sobre custos totais antes de qualquer contratação',
    ],
    targetProfile: 'Pessoas físicas que buscam organizar compromissos ou viabilizar projetos pessoais.',
    availabilityNote: 'Disponibilidade e condições sujeitas à confirmação pela equipe JC e análise cadastral.',
    isActive: true,
    sortOrder: 1,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-financiamentos',
    title: 'Financiamentos Imobiliários e Veiculares',
    category: 'Financiamentos',
    description:
      'Apoio completo na avaliação de linhas de financiamento para aquisição de imóveis ou veículos, equilibrando entrada, prazo e comprometimento mensal.',
    features: [
      'Orientação documental do início ao fechamento',
      'Estudo comparativo entre prazos e parcelas',
      'Acompanhamento próximo em todas as etapas',
    ],
    targetProfile: 'Compradores de primeiro imóvel, troca de veículo ou investimento patrimonial.',
    availabilityNote: 'Disponibilidade e condições sujeitas à confirmação pela equipe JC e análise da operação.',
    isActive: true,
    sortOrder: 2,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-consorcios',
    title: 'Consórcios Planejados',
    category: 'Consórcios',
    description:
      'Alternativa programada sem incidência de juros para aquisição de bens ou serviços, ideal para quem prioriza planejamento de médio e longo prazo.',
    features: [
      'Estratégias de lance e escolha de grupo compatível',
      'Planejamento alinhado ao orçamento familiar ou empresarial',
      'Atendimento consultivo sem pressão comercial',
    ],
    targetProfile: 'Pessoas físicas e empresas que planejam aquisições de forma programada.',
    availabilityNote: 'Disponibilidade e cartas de crédito sujeitas à confirmação da equipe JC.',
    isActive: true,
    sortOrder: 3,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-refinanciamento-veiculos',
    title: 'Refinanciamento de Veículos',
    category: 'Refinanciamento de veículos',
    description:
      'Possibilidade de utilizar veículo quitado ou parcialmente quitado como base de garantia para obter recursos com prazos mais estendidos.',
    features: [
      'Avaliação técnica das condições da operação',
      'Manutenção do uso normal do veículo durante o contrato',
      'Orientação clara sobre prazos, vistoria e documentação',
    ],
    targetProfile: 'Proprietários de veículos que buscam reorganizar passivos ou levantar recursos.',
    availabilityNote: 'Disponibilidade sujeita à confirmação da equipe JC e elegibilidade do bem.',
    isActive: true,
    sortOrder: 4,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-refinanciamento-imobiliario',
    title: 'Refinanciamento Imobiliário',
    category: 'Refinanciamento imobiliário',
    description:
      'Estruturação de operações com imóvel como garantia para projetos de maior porte, consolidação de dívidas ou capitalização estruturada.',
    features: [
      'Prazos alongados para preservar o fluxo mensal',
      'Assessoria na organização de certidões e matrícula',
      'Estudo prévio de viabilidade sem compromisso',
    ],
    targetProfile: 'Proprietários de imóveis residenciais ou comerciais com metas de longo prazo.',
    availabilityNote: 'Disponibilidade sujeita à confirmação da equipe JC e avaliação jurídica do imóvel.',
    isActive: true,
    sortOrder: 5,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-credito-garantia',
    title: 'Crédito com Garantia',
    category: 'Crédito com garantia',
    description:
      'Estudo de linhas estruturadas apoiadas por garantias reais ou recebíveis, buscando condições mais equilibradas conforme o perfil da operação.',
    features: [
      'Enquadramento personalizado conforme ativo disponível',
      'Transparência total sobre garantias e obrigações',
      'Atendimento técnico dedicado durante a análise',
    ],
    targetProfile: 'Clientes pessoa física ou jurídica com bens ou garantias elegíveis.',
    availabilityNote: 'Disponibilidade sujeita à confirmação da equipe JC e análise técnica.',
    isActive: true,
    sortOrder: 6,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-portabilidade',
    title: 'Portabilidade de Crédito',
    category: 'Portabilidade de crédito',
    description:
      'Avaliação de contratos vigentes para identificar oportunidades de migração para condições mais aderentes ao seu momento financeiro.',
    features: [
      'Leitura técnica de saldo devedor e Custo Efetivo Total',
      'Acompanhamento completo do pedido de transferência',
      'Foco em redução de pressão no orçamento mensal',
    ],
    targetProfile: 'Clientes com contratos ativos que desejam revisar condições vigentes.',
    availabilityNote: 'Viabilidade sujeita à confirmação da equipe JC e regras do contrato atual.',
    isActive: true,
    sortOrder: 7,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-planejamento',
    title: 'Planejamento Financeiro Consultivo',
    category: 'Planejamento financeiro',
    description:
      'Diagnóstico estruturado de receitas, compromissos e objetivos para construir um plano prático de organização e tomada de decisão consciente.',
    features: [
      'Mapeamento claro de prioridades financeiras',
      'Estratégia realista para reservas e quitação de passivos',
      'Atendimento humanizado focado em autonomia do cliente',
    ],
    targetProfile: 'Famílias, profissionais liberais e gestores que buscam previsibilidade financeira.',
    availabilityNote: 'Formato de atendimento sujeito à agenda e confirmação da equipe JC.',
    isActive: true,
    sortOrder: 8,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-empresas',
    title: 'Soluções Financeiras para Empresas',
    category: 'Soluções para empresas',
    description:
      'Atendimento corporativo voltado a capital de giro, expansão operacional, equilíbrio de fluxo de caixa e reorganização de passivos empresariais.',
    features: [
      'Leitura do ciclo financeiro e necessidade de caixa da empresa',
      'Busca de alternativas adequadas ao porte do negócio',
      'Canal direto para atendimento a sócios e diretores financeiros',
    ],
    targetProfile: 'Pequenas, médias empresas e empreendedores em fase de consolidação ou crescimento.',
    availabilityNote: 'Disponibilidade e enquadramento sujeitos à confirmação pela equipe JC.',
    isActive: true,
    sortOrder: 9,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-outras',
    title: 'Outras Soluções Financeiras Sob Medida',
    category: 'Outras soluções financeiras',
    description:
      'Atendimento consultivo para demandas financeiras específicas que exigem análise personalizada antes da indicação do caminho ideal.',
    features: [
      'Escuta ativa para cenários financeiros complexos',
      'Estudo preliminar sem promessas padronizadas',
      'Direcionamento responsável conforme viabilidade real',
    ],
    targetProfile: 'Clientes com demandas específicas não enquadradas nas categorias padrão.',
    availabilityNote: 'Sujeito a diagnóstico inicial e confirmação de viabilidade pela equipe JC.',
    isActive: true,
    sortOrder: 10,
    updatedAt: INITIAL_TIMESTAMP,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-custo-efetivo-total',
    slug: 'como-avaliar-o-custo-efetivo-total-antes-de-contratar-credito',
    title: 'Como avaliar o Custo Efetivo Total antes de escolher uma linha de crédito',
    category: 'Crédito e financiamento',
    summary:
      'Entenda por que olhar apenas a parcela mensal não basta e quais elementos compõem o custo real de qualquer operação financeira.',
    content: `Ao analisar propostas de crédito ou financiamento, muitas pessoas comparam apenas a taxa nominal anunciada ou o valor isolado da parcela. Contudo, uma decisão financeiramente saudável exige observar o Custo Efetivo Total (CET), que reúne encargos, seguros obrigatórios, tarifas operacionais e tributos.\n\nAntes de avançar para qualquer contratação, organize três perguntas práticas:\n\n1. Qual é o impacto da parcela no meu orçamento líquido mensal sem comprometer reservas básicas?\n2. O prazo escolhido equilibra fôlego mensal e custo acumulado ao longo do contrato?\n3. Existem alternativas com garantia ou planejamento prévio que atendam ao mesmo objetivo com menos pressão financeira?\n\nNa JC Soluções Financeiras, defendemos que informação clara precede qualquer assinatura. Comparar cenários com calma evita decisões apressadas e fortalece sua previsibilidade financeira.`,
    coverImage: '/src/assets/images/blog_editorial_finance_1796166565354.jpg',
    readingTime: '4 min de leitura',
    authorName: 'Equipe Editorial JC',
    published: true,
    createdAt: INITIAL_TIMESTAMP,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'post-organizacao-tres-etapas',
    slug: 'organizacao-financeira-em-tres-etapas-para-tirar-projetos-do-papel',
    title: 'Organização financeira em três etapas para tirar projetos pessoais do papel',
    category: 'Organização financeira',
    summary:
      'Um roteiro prático para diagnosticar compromissos atuais, definir metas mensuráveis e preparar seu orçamento para novas conquistas.',
    content: `Realizar um objetivo — seja a compra de um bem, uma reforma ou a quitação antecipada de dívidas caras — começa muito antes da contratação de qualquer produto financeiro.\n\nPrimeira etapa: mapeamento transparente. Liste entradas líquidas e saídas fixas e variáveis durante 60 dias para enxergar onde o orçamento perde eficiência.\n\nSegunda etapa: separação entre urgência e planejamento. Compromissos de curto prazo exigem liquidez; projetos estruturados permitem combinar reserva própria com alternativas planejadas.\n\nTerceira etapa: acompanhamento consultivo. Revisar números periodicamente permite ajustar rota antes que pequenos desequilíbrios se transformem em obstáculos.`,
    coverImage: '/src/assets/images/personal_finance_planning_1796166564557.jpg',
    readingTime: '5 min de leitura',
    authorName: 'Equipe Editorial JC',
    published: true,
    createdAt: INITIAL_TIMESTAMP,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'post-capital-de-giro-fluxo-caixa',
    slug: 'capital-de-giro-e-fluxo-de-caixa-sinais-de-atencao-na-empresa',
    title: 'Capital de giro e fluxo de caixa: sinais de atenção na gestão empresarial',
    category: 'Empreendedorismo',
    summary:
      'Como identificar descasamentos entre recebimentos e pagamentos e preparar a empresa para decisões de crédito mais conscientes.',
    content: `Empresas saudáveis em faturamento podem enfrentar aperto de caixa quando o prazo médio de recebimento das vendas é maior do que o prazo de pagamento a fornecedores e tributos.\n\nDiferenciar necessidade pontual de capital de giro de problemas estruturais de margem é o primeiro passo para escolher a solução empresarial correta.\n\nAo preparar um pedido de análise empresarial, tenha em mãos projeções realistas de recebíveis, compromissos vigentes e objetivo específico do recurso — seja equilibrar o ciclo operacional ou financiar uma expansão planejada.`,
    coverImage: '/src/assets/images/corporate_strategy_meeting_1796166565481.jpg',
    readingTime: '4 min de leitura',
    authorName: 'Equipe Editorial JC',
    published: true,
    createdAt: INITIAL_TIMESTAMP,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'post-consorcio-ou-financiamento',
    slug: 'planejamento-financeiro-consorcio-ou-financiamento-como-decidir',
    title: 'Consórcio ou financiamento: critérios objetivos para decidir com segurança',
    category: 'Planejamento financeiro',
    summary:
      'Compare prazos, urgência de uso do bem e disciplina de aporte para escolher a modalidade alinhada ao seu momento de vida.',
    content: `Não existe uma única resposta válida para todos os perfis quando o assunto é adquirir um imóvel ou veículo. A escolha entre consórcio e financiamento depende principalmente do fator tempo e da disponibilidade de entrada.\n\nQuando há flexibilidade de prazo e disciplina para aportes mensais, o consórcio oferece previsibilidade sem cobrança de juros. Já quando a utilização imediata do bem é indispensável e há capacidade de pagamento compatível, o financiamento estruturado pode atender melhor à necessidade.\n\nO papel de uma consultoria transparente é colocar prós, contras e cenários lado a lado para que você decida com tranquilidade.`,
    coverImage: '/src/assets/images/about_institutional_office_1796166564549.jpg',
    readingTime: '5 min de leitura',
    authorName: 'Equipe Editorial JC',
    published: true,
    createdAt: INITIAL_TIMESTAMP,
    updatedAt: INITIAL_TIMESTAMP,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'dep-provisorio-01',
    authorName: 'Espaço reservado — Depoimento autorizado 01',
    authorRole: 'Pessoa Física (Modelo editável no painel)',
    companyOrContext: 'Substituir por relato real após autorização do cliente',
    quote:
      'Este espaço está preparado para exibir exclusivamente depoimentos reais e expressamente autorizados por clientes atendidos pela JC Soluções Financeiras. Edite ou substitua este registro pelo painel administrativo.',
    isProvisional: true,
    published: true,
    sortOrder: 1,
    createdAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'dep-provisorio-02',
    authorName: 'Espaço reservado — Depoimento autorizado 02',
    authorRole: 'Atendimento Empresarial (Modelo editável no painel)',
    companyOrContext: 'Substituir por relato real após autorização do cliente',
    quote:
      'Nenhum relato fictício é utilizado aqui. Assim que clientes empresariais autorizarem a publicação de suas experiências, os depoimentos reais podem ser cadastrados e publicados diretamente na área administrativa.',
    isProvisional: true,
    published: true,
    sortOrder: 2,
    createdAt: INITIAL_TIMESTAMP,
  },
];
