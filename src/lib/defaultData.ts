import type {
  BlogPost,
  InstitutionalContent,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '../shared/types.ts';

const INITIAL_TIMESTAMP = '2026-12-01T12:00:00.000Z';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: 'Hamburgueria do Zé',
  siteDomain: '',
  commercialEmail: 'contato@hamburgueriadoze.com.br',
  phone: '(00) 0000-0000 (Provisório editável)',
  whatsappNumber: '',
  whatsappDefaultMessage:
    'Olá! Gostaria de fazer um pedido na Hamburgueria do Zé.',
  pixKey: '',
  pixCity: '',
  pixReceiverName: '',
  businessHours: 'Terça a domingo, das 18h às 23h30 (editável no painel)',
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
  homeHeroTitle: 'Hambúrguer artesanal de verdade, feito na hora.',
  homeHeroSubtitle:
    'Carne 180g na brasa, pão brioche fresco e o melhor preço da região. Peça pelo WhatsApp ou venha nos conhecer.',
  homeAboutKicker: 'Chapa quente desde 2020',
  homeAboutTitle: 'Receita da casa, carne fresca e atendimento sem enrolação.',
  homeAboutDescription:
    'A Hamburgueria do Zé nasceu para provar que hambúrguer bom não precisa caro. Selecionamos carne fresca todos os dias, moemos na hora e montamos o seu pedido direto na chapa — sem conservantes, sem enrolação.',
  homeCommitmentNote:
    'Preços e disponibilidade podem variar. Confirme seu pedido pelo WhatsApp antes de vir.',
  aboutTitle: 'Feito na hora, servido com orgulho.',
  aboutHistory:
    'A Hamburgueria do Zé começou com uma chapa, uma receita de família e a vontade de servir hambúrguer de verdade. Este texto é totalmente editável no painel administrativo para refletir a história real da casa.',
  aboutMission:
    'Servir hambúrguer artesanal com ingredientes frescos, preço honesto e atendimento que faz o cliente voltar.',
  aboutVision:
    'Ser o hambúrguer preferido da região — aquele que o cliente recomenda para os amigos.',
  aboutValues: [
    'Carne fresca moída todos os dias, sem conservantes.',
    'Pão brioche assado na casa e molhos próprios.',
    'Preço honesto, sem taxa escondida.',
    'Seus dados de contato tratados com cuidado, conforme a LGPD.',
  ],
  aboutCommitment:
    'Não prometemos o que não podemos entregar. Se algo sair do padrão, fale com a gente — a gente resolve.',
  faqItems: [
    {
      question: 'Vocês fazem entrega?',
      answer:
        'Sim. A entrega está disponível pela região — confirme o prazo e a taxa pelo WhatsApp no momento do pedido.',
    },
    {
      question: 'Posso montar o hambúrguer do meu jeito?',
      answer:
        'Pode. Retire ou adicione ingredientes à vontade; alguns itens podem ter acréscimo de valor, e o atendente avisa antes de fechar o pedido.',
    },
    {
      question: 'Vocês têm opção vegetariana?',
      answer:
        'Sim, temos a opção Veggie da Casa com hambúrguer vegetal. Avise no pedido para montarmos sem contato com carne na chapa.',
    },
    {
      question: 'Como faço para fazer um pedido?',
      answer:
        'É só chamar no WhatsApp ou preencher o formulário do site. Confirmamos o pedido, o valor e o tempo de preparo na hora.',
    },
  ],
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-x-tudo',
    title: 'X-Tudo da Casa',
    category: 'Hambúrgueres',
    price: 'R$ 32,90',
    description:
      'O completo da casa: tudo que tem gosto de hambúrguer de verdade em um só lanche.',
    features: [
      'Pão brioche artesanal',
      'Carne bovina 180g na brasa',
      'Queijo prato derretido',
      'Bacon crocante',
      'Ovo frito',
      'Alface e tomate frescos',
      'Maionese da casa',
    ],
    targetProfile: 'Quem quer o lanche completo da casa.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 1,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-cheddar-bacon',
    title: 'Cheddar Bacon Duplo',
    category: 'Hambúrgueres',
    price: 'R$ 34,90',
    description:
      'Duas carnes, cheddar cremoso derretido na chapa e bacon crocante para quem não abre mão de nada.',
    features: [
      'Pão australiano com gergelim',
      '2 carnes bovinas de 150g na brasa',
      'Cheddar cremoso derretido',
      'Bacon fatiado grosso',
      'Cebola crispy',
    ],
    targetProfile: 'Fãs de cheddar e bacon.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 2,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-smash-classico',
    title: 'Smash Clássico',
    category: 'Hambúrgueres',
    price: 'R$ 24,90',
    description:
      'A receita smash: carne prensada na chapa até formar a crosta, queijo derretido e molho especial.',
    features: [
      'Pão de batata tostado na manteiga',
      'Carne smash 120g com crosta',
      'Queijo americano derretido',
      'Picles e cebola',
      'Molho especial da casa',
    ],
    targetProfile: 'Quem prefere lanche mais leve e crocante.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 3,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-veggie',
    title: 'Veggie da Casa',
    category: 'Hambúrgueres',
    price: 'R$ 26,90',
    description:
      'Hambúrguer vegetal grelhado com ingredientes frescos — sabor de verdade, sem carne.',
    features: [
      'Pão brioche artesanal',
      'Hambúrguer vegetal grelhado',
      'Queijo prato',
      'Rúcula, tomate e cebola roxa',
      'Molho táhara da casa',
    ],
    targetProfile: 'Vegetarianos e quem quer variar.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 4,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-combo-casal',
    title: 'Combo Casal',
    category: 'Combos',
    price: 'R$ 74,90',
    description:
      'Dois hambúrgueres à escolha, porção grande de fritas e duas bebidas — para dividir com alguém.',
    features: [
      '2 hambúrgueres à escolha do cardápio',
      'Porção de fritas grande (400g)',
      '2 refrigerantes lata 350ml',
      'Economia de R$ 12 vs. itens avulsos',
    ],
    targetProfile: 'Casais e duplas que querem economizar.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 5,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-combo-individual',
    title: 'Combo Individual',
    category: 'Combos',
    price: 'R$ 39,90',
    description:
      'Um hambúrguer à escolha com porção de fritas e bebida — o almoço/jantar completo.',
    features: [
      '1 hambúrguer à escolha do cardápio',
      'Porção de fritas média (250g)',
      '1 refrigerante lata 350ml',
    ],
    targetProfile: 'Quem quer o combo completo sozinho.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 6,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-fritas-cheddar',
    title: 'Fritas com Cheddar e Bacon',
    category: 'Porções',
    price: 'R$ 24,90',
    description:
      'Batatas fritas crocantes cobertas com cheddar cremoso e bacon — a porção que some rápido.',
    features: [
      'Batata frita crocante 400g',
      'Cheddar cremoso quente',
      'Bacon crocante em cubos',
      'Serve 2 pessoas',
    ],
    targetProfile: 'Para dividir na mesa.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 7,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-fritas-simples',
    title: 'Fritas da Casa',
    category: 'Porções',
    price: 'R$ 14,90',
    description:
      'Batatas fritas crocantes com sal e ervas da casa, acompanha molho especial.',
    features: [
      'Batata frita 300g',
      'Sal e ervas da casa',
      'Molho especial incluso',
      'Óleo renovado todos os dias',
    ],
    targetProfile: 'Acompanhamento simples para qualquer lanche.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 8,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-refrigerante',
    title: 'Refrigerante Lata 350ml',
    category: 'Bebidas',
    price: 'R$ 6,00',
    description: 'Coca-Cola, Guaraná ou Fanta, sempre gelado.',
    features: ['Coca-Cola, Guaraná ou Fanta', 'Sempre gelado'],
    targetProfile: 'Para acompanhar o lanche.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 9,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'srv-milkshake',
    title: 'Milkshake 400ml',
    category: 'Sobremesas',
    price: 'R$ 14,90',
    description:
      'Milkshake cremoso feito com sorvete de verdade — chocolate, morango ou baunilha.',
    features: [
      'Chocolate, morango ou baunilha',
      'Feito na hora com sorvete de verdade',
      'Chantilly opcional',
    ],
    targetProfile: 'Para fechar a refeição com doçura.',
    availabilityNote: 'Preço sujeito a alteração — confirme pelo WhatsApp.',
    isActive: true,
    sortOrder: 10,
    updatedAt: INITIAL_TIMESTAMP,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-novo-smash',
    slug: 'novo-smash-classico-chegou-ao-cardapio',
    title: 'Novidade: o Smash Clássico chegou ao cardápio',
    category: 'Cardápio e novidades',
    summary:
      'Carne prensada na chapa até formar a crosta, queijo derretido e molho especial. Conheça o lanche mais pedido da semana.',
    content: `O Smash Clássico é a nossa versão da receita que conquistou o mundo: carne prensada direto na chapa quente até formar aquela crosta dourada, queijo americano derretido por cima e molho especial da casa.

O segredo está no tempo: a carne fica poucos minutos na chapa, o que preserva a suculência e cria a textura crocante que diferencia um smash de um hambúrguer tradicional.

Ele sai com pão de batata tostado na manteiga, picles e cebola — e custa R$ 24,90. Peça pelo WhatsApp e venha experimentar.`,
    coverImage: '',
    readingTime: '2 min de leitura',
    authorName: 'Equipe Hamburgueria do Zé',
    published: true,
    createdAt: INITIAL_TIMESTAMP,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'post-carne-fresca',
    slug: 'por-que-usamos-carne-fresca-todos-os-dias',
    title: 'Por que usamos carne fresca todos os dias',
    category: 'Bastidores da casa',
    summary:
      'Da seleção à chapa: como funciona a rotina de carne fresca da Hamburgueria do Zé e por que isso muda o sabor.',
    content: `Toda manhã a gente seleciona carne bovina fresca e moe na hora. Nada de carne congelada ou pré-moída industrial — a diferença se percebe no primeiro mordisco.

Carne fresca moída no dia tem sabor mais forte, textura melhor e não solta água na chapa. É por isso que o nosso hambúrguer fica suculento por dentro e dourado por fora.

Sem conservantes, sem aditivos, sem promessa de "segredo secreto": só ingredientes de verdade e chapa bem quente.`,
    coverImage: '',
    readingTime: '3 min de leitura',
    authorName: 'Equipe Hamburgueria do Zé',
    published: true,
    createdAt: INITIAL_TIMESTAMP,
    updatedAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'post-combo-economia',
    slug: 'combos-da-casa-como-economizar-no-pedido',
    title: 'Combos da casa: como economizar no pedido',
    category: 'Promoções',
    summary:
      'Combo Individual por R$ 39,90 e Combo Casal por R$ 74,90 — veja quando compensa pedir o combo.',
    content: `Se você vai pedir hambúrguer + fritas + bebida, o combo sempre compensa: no Combo Individual (R$ 39,90) você economiza R$ 6 em relação aos itens avulsos, e no Combo Casal (R$ 74,90) a economia é de R$ 12.

Os combos aceitam qualquer hambúrguer do cardápio à escolha. É só avisar no WhatsApp qual lanche você quer em cada um.

Vale para retirada e entrega. Confirme a taxa de entrega da sua região no momento do pedido.`,
    coverImage: '',
    readingTime: '2 min de leitura',
    authorName: 'Equipe Hamburgueria do Zé',
    published: true,
    createdAt: INITIAL_TIMESTAMP,
    updatedAt: INITIAL_TIMESTAMP,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'dep-provisorio-01',
    authorName: 'Espaço reservado — Depoimento autorizado 01',
    authorRole: 'Cliente frequente (Modelo editável no painel)',
    companyOrContext: 'Substituir por relato real após autorização do cliente',
    quote:
      'Este espaço é para depoimentos reais de clientes que autorizaram a publicação. Edite ou substitua pelo painel administrativo assim que tivermos os relatos autorizados.',
    isProvisional: true,
    published: true,
    sortOrder: 1,
    createdAt: INITIAL_TIMESTAMP,
  },
  {
    id: 'dep-provisorio-02',
    authorName: 'Espaço reservado — Depoimento autorizado 02',
    authorRole: 'Cliente de delivery (Modelo editável no painel)',
    companyOrContext: 'Substituir por relato real após autorização do cliente',
    quote:
      'Nenhum relato fictício é publicado aqui. Assim que clientes autorizarem, cadastre os depoimentos reais direto na área administrativa.',
    isProvisional: true,
    published: true,
    sortOrder: 2,
    createdAt: INITIAL_TIMESTAMP,
  },
];
