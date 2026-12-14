/**
 * Fotos dos itens do cardápio.
 *
 * São imagens licenciadas em CC0/domínio público (sem obrigação de crédito),
 * servidas de src/assets/images/menu/<id>.jpg (copiadas para dist no build).
 *
 * Para trocar por fotos reais da casa: basta substituir o arquivo JPG com o
 * mesmo nome em src/assets/images/menu/ — nenhum outro ajuste é necessário.
 * Se um item não tiver foto, o card exibe o fallback visual padrão.
 */
export const MENU_IMAGES: Record<string, string> = {
  'srv-x-tudo': '/src/assets/images/menu/srv-x-tudo.jpg',
  'srv-cheddar-bacon': '/src/assets/images/menu/srv-cheddar-bacon.jpg',
  'srv-smash-classico': '/src/assets/images/menu/srv-smash-classico.jpg',
  'srv-veggie': '/src/assets/images/menu/srv-veggie.jpg',
  'srv-combo-casal': '/src/assets/images/menu/srv-combo-casal.jpg',
  'srv-combo-individual': '/src/assets/images/menu/srv-combo-individual.jpg',
  'srv-fritas-cheddar': '/src/assets/images/menu/srv-fritas-cheddar.jpg',
  'srv-fritas-simples': '/src/assets/images/menu/srv-fritas-simples.jpg',
  'srv-refrigerante': '/src/assets/images/menu/srv-refrigerante.jpg',
  'srv-milkshake': '/src/assets/images/menu/srv-milkshake.jpg',
};

/** Caminho da foto de um item do cardápio (string vazia se não houver). */
export function menuImageFor(serviceId: string): string {
  return MENU_IMAGES[serviceId] ?? '';
}
