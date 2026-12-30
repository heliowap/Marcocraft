// Frases do menu inicial. Textos próprios do Marcocraft.

const COMMON = [
  'Feito de blocos!', 'Agora com jabutis!', 'Cave para cima!', 'Cuidado com o fusível!', 'Tem cana-doce!',
  'Direto no navegador!', '256 blocos de altura!', 'Leve uma tocha!', 'Pão de queijo não incluso!',
  'Olha a chuva!', 'Sem instalar nada!', 'Chame os amigos!', 'Mais um bloquinho!', 'Já é de manhã?',
  'Cheio de cantos!', 'Capivara aprova!', 'Plante uma árvore!', 'Saudade do portal!', 'Quadrado por fora!',
  'Pontes sem corrimão!', 'Boitatá na serra!', 'Tem baleia no mar!',
];
const AURORA = [
  'Pikachu à vista!', 'Pokédex na mochila!', 'Muitas para registrar!', 'Voe de Charizard!', 'Kyogre faz ondas!',
  'Mire, respire, lance!', 'Aurora no horizonte!', 'Expedição completa?',
];

export function pickSplash(aurora: boolean, random = Math.random): string {
  const all = aurora ? [...AURORA, ...COMMON.slice(0, 8)] : COMMON;
  return all[Math.floor(random() * all.length)];
}
