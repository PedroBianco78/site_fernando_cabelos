import cortesImg from "@/assets/cortes.jpg";
import cortes2Img from "@/assets/cortes-2.jpg";
import cortes3Img from "@/assets/cortes-3.jpg";
import cortes4Img from "@/assets/cortes-4.jpg";
import mechas1Img from "@/assets/mechas-1.jpg";
import mechas2Img from "@/assets/mechas-2.jpg";
import mechas3Img from "@/assets/mechas-3.jpg";
import mechasMorenaImg from "@/assets/mechas-morena.jpg";
import raizImg from "@/assets/coloracao-raiz.jpg";
import progressiva1Img from "@/assets/progressiva-1.jpg";
import progressivaLoira2Img from "@/assets/progressiva-loira-2.jpg";
import progressivaMorenaImg from "@/assets/progressiva-morena.jpg";
import heroImg from "@/assets/hero.jpg";
import blondeImg from "@/assets/portfolio-blonde.jpg";
import bobImg from "@/assets/portfolio-bob.jpg";
import bridalImg from "@/assets/portfolio-bridal.jpg";
import copperImg from "@/assets/portfolio-copper.jpg";
import curlsImg from "@/assets/portfolio-curls.jpg";
import cutImg from "@/assets/portfolio-cut.jpg";
import treatmentImg from "@/assets/portfolio-treatment.jpg";
import salao1Img from "@/assets/salao-1.jpg";
import salao2Img from "@/assets/salao-2.jpg";
import type {
  BusinessHours,
  Category,
  DayOff,
  PortfolioItem,
  Service,
} from "@/lib/demo/types";

export const IMAGES = {
  hero: heroImg,
  bob: bobImg,
  copper: copperImg,
  bridal: bridalImg,
  treatment: treatmentImg,
  curls: curlsImg,
  blonde: blondeImg,
  cut: cutImg,
  salon: salao1Img,
};

export const SALON = {
  name: "Fernando Werner Cabeleireiro",
  shortName: "Fernando Werner",
  professional: "Fernando Werner",
  tagline: "Seu cabelo, sua melhor versão.",
  address: "Jacareí — SP",
  phone: "(12) 98898-7872",
  phoneHref: "tel:+5512988987872",
  whatsappHref: "https://wa.me/5512988987872",
  instagram: "@fernandohwerner",
  instagramHref: "https://www.instagram.com/fernandohwerner/",
};

export const CATEGORIES: Category[] = [
  {
    id: "mechas",
    name: "Loiros e Mechas",
    tagline:
      "Técnicas de iluminação e coloração para criar tons personalizados, dimensões e luminosidade, respeitando as características de cada cabelo.",
  },
  {
    id: "corte",
    name: "Cortes",
    tagline: "Cortes pensados para valorizar o formato, o movimento e a identidade de cada pessoa.",
  },
  {
    id: "progressiva",
    name: "Progressiva Premium",
    tagline: "Tratamento de alinhamento capilar para quem busca praticidade, redução de volume e fios mais alinhados.",
  },
  {
    id: "tratamentos",
    name: "Tratamentos Capilares",
    tagline: "Cuidados voltados à saúde, recuperação e manutenção da beleza dos fios.",
  },
];

export const CATEGORY_IMAGE: Record<string, string> = {
  mechas: mechas2Img,
  corte: cortesImg,
  progressiva: progressivaMorenaImg,
  tratamentos: treatmentImg,
};

/** Fotos de exemplo exibidas dentro de cada categoria na página Serviços. */
export const CATEGORY_EXAMPLES: Record<string, string[]> = {
  corte: [cortesImg, cortes2Img, cortes3Img, cortes4Img],
  mechas: [mechas2Img, mechas1Img, mechas3Img, mechasMorenaImg],
  progressiva: [progressiva1Img, progressivaLoira2Img, progressivaMorenaImg],
};

export const SERVICES: Service[] = [
  // Preço (a partir de R$ 150) e duração média (1h30) informados pelo Fernando.
  { id: "s-corte", categoryId: "corte", name: "Corte", description: "Corte pensado para valorizar o formato, o movimento e a identidade de cada pessoa.", priceCents: 15000, durationMin: 90, image: cortes2Img, active: true, priceFrom: true },
  { id: "s-raiz", categoryId: "mechas", name: "Coloração de raiz", description: "Retoque de raiz com tonalizante de alta cobertura.", priceCents: 22000, durationMin: 150, image: raizImg, active: true, priceFrom: true },
  { id: "s-balayage", categoryId: "mechas", name: "Mechas", description: "Iluminação para criar luminosidade e dimensão, com tons personalizados para cada cabelo.", priceCents: 89000, durationMin: 480, image: mechas2Img, active: true, priceFrom: true },
  { id: "s-morena", categoryId: "mechas", name: "Morena iluminada", description: "Pontos de luz delicados sobre base escura.", priceCents: 89000, durationMin: 480, image: mechasMorenaImg, active: true, priceFrom: true },
  { id: "s-hidratacao", categoryId: "tratamentos", name: "Ritual de hidratação", description: "Máscara nutritiva, massagem e selagem a frio.", priceCents: 18900, durationMin: 90, image: treatmentImg, active: true, priceFrom: true },
  { id: "s-reconstrucao", categoryId: "tratamentos", name: "Reconstrução profunda", description: "Reposição de massa para fios danificados.", priceCents: 18900, durationMin: 90, image: treatmentImg, active: true, priceFrom: true },
  // Preços e duração (1h30 por sessão, cronograma de 3 semanas) informados pelo Fernando.
  { id: "s-cronograma-comum", categoryId: "tratamentos", name: "Sessão de cronograma — Comum", description: "Cronograma capilar de 3 semanas com linhas nacionais. Cada sessão dura em média 1h30.", priceCents: 35000, durationMin: 90, image: treatmentImg, active: true, priceFrom: true },
  { id: "s-cronograma-premium", categoryId: "tratamentos", name: "Sessão de cronograma — Premium", description: "Cronograma capilar de 3 semanas com linhas internacionais. Cada sessão dura em média 1h30.", priceCents: 45000, durationMin: 90, image: treatmentImg, active: true, priceFrom: true },
  // Preços e duração (3h a 4h) informados pelo Fernando.
  { id: "s-progressiva-loiras", categoryId: "progressiva", name: "Progressiva Premium — Loiras", description: "Alinhamento capilar para cabelos loiros, com redução de volume e fios mais alinhados.", priceCents: 39000, durationMin: 240, durationFromMin: 180, image: progressivaLoira2Img, active: true, priceFrom: true },
  { id: "s-progressiva-morenas", categoryId: "progressiva", name: "Progressiva Premium — Morenas", description: "Alinhamento capilar para cabelos castanhos e escuros, com redução de volume e fios mais alinhados.", priceCents: 29000, durationMin: 240, durationFromMin: 180, image: progressivaMorenaImg, active: true, priceFrom: true },
];

export const PORTFOLIO: PortfolioItem[] = [
  { id: "p1", categoryId: "mechas", title: "Balayage mel", description: "Base natural com iluminação em tom mel e ondas soltas.", image: heroImg, featured: true },
  { id: "p2", categoryId: "corte", title: "Bob polido", description: "Corte na altura do queixo com linha reta e acabamento espelhado.", image: bobImg, featured: true },
  { id: "p3", categoryId: "mechas", title: "Cobre luminoso", description: "Coloração global acobreada com gloss de brilho.", image: copperImg, featured: true },
  { id: "p5", categoryId: "mechas", title: "Babylights bege", description: "Loiro bege construído com mechas finíssimas.", image: blondeImg, featured: false },
  { id: "p6", categoryId: "tratamentos", title: "Ritual de reconstrução", description: "Tratamento com máscara nutritiva e massagem relaxante.", image: treatmentImg, featured: false },
  { id: "p7", categoryId: "mechas", title: "Cachos caramelo", description: "Pontos de luz caramelo respeitando a curvatura natural.", image: curlsImg, featured: true },
  { id: "p8", categoryId: "corte", title: "Corte em camadas longas", description: "Camadas suaves para movimento sem perder comprimento.", image: cutImg, featured: false },
];

export const SALON_IMAGES = [
  { src: salao1Img, alt: "Estações de atendimento do salão, com cadeiras e espelhos iluminados", position: "55% 62%" },
  { src: salao2Img, alt: "Área de lavatórios do salão, com prateleira de produtos", position: "35% 50%" },
];

/**
 * Posts do Instagram exibidos na página Portfólio.
 * Para adicionar/remover: use o código do link (instagram.com/p/<CÓDIGO>/).
 */
export const INSTAGRAM_POSTS = [
  "DXxhZMREUxF",
  "Ddci3_VHRNs",
  "DbTMyiEEese",
  "DbMEtj8kUqy",
  "DS7x1t8EV-u",
  "DS5EGJBEWJp",
  "DKqBQBmuopO",
  "DCEbjX-NclP",
  "CivDca1OPjq",
  "Ddmf1K9gQ12",
  "DSySZnVkTPg",
  "C38ddwpPtH3",
];

/** Etapas da seção "Como funciona o atendimento" (página inicial). Rascunho — confirmar com o Fernando. */
export const ATTENDANCE_STEPS = [
  {
    title: "Consultoria",
    description:
      "Uma conversa para entender o que você deseja, seu estilo e sua rotina, com avaliação do histórico e da saúde dos fios.",
  },
  {
    title: "Escolha da técnica",
    description: "Definição da técnica, do tom e dos cuidados ideais para que o resultado combine com você.",
  },
  {
    title: "Execução e finalização",
    description: "Cada etapa feita com técnica e atenção aos detalhes, até a finalização do seu cabelo.",
  },
  {
    title: "Cuidados em casa",
    description: "Orientações de manutenção para o resultado continuar bonito por muito mais tempo.",
  },
];

/** Horário de funcionamento: terça a sábado, das 9h às 18h (fechado domingo e segunda). */
export const DEFAULT_HOURS: BusinessHours[] = [
  { weekday: 0, open: false, start: "09:00", end: "18:00" },
  { weekday: 1, open: false, start: "09:00", end: "18:00" },
  { weekday: 2, open: true, start: "09:00", end: "18:00" },
  { weekday: 3, open: true, start: "09:00", end: "18:00" },
  { weekday: 4, open: true, start: "09:00", end: "18:00" },
  { weekday: 5, open: true, start: "09:00", end: "18:00" },
  { weekday: 6, open: true, start: "09:00", end: "18:00" },
];

export const DEFAULT_DAYS_OFF: DayOff[] = [
  { date: "2026-12-25", reason: "Natal" },
  { date: "2027-01-01", reason: "Ano-novo" },
];

export const WEEKDAY_LABELS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
