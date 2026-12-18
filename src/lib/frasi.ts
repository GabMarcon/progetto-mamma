export interface FraseDelGiorno {
  it: string;
  pt: string;
  note: string;
}

export const frasiDelGiorno: FraseDelGiorno[] = [
  {
    it: 'Chi va piano, va sano e va lontano.',
    pt: 'Quem vai devagar, vai seguro e vai longe.',
    note: 'Provérbio clássico italiano — constância diária vence a pressa!',
  },
  {
    it: 'Ogni giorno è una nuova opportunità per scoprire l’Italia.',
    pt: 'Cada dia é uma nova oportunidade para descobrir a Itália.',
    note: 'Perfeito para manter o entusiasmo rumo à viagem.',
  },
  {
    it: 'A passo a passo si arriva a Roma.',
    pt: 'Passo a passo chega-se a Roma.',
    note: 'Expressão tradicional sobre perseverança.',
  },
  {
    it: 'Imparare una lingua significa avere una finestra in più da cui guardare il mondo.',
    pt: 'Aprender uma língua significa ter uma janela a mais para olhar o mundo.',
    note: 'E a janela italiana tem vista para arte, história e café espresso!',
  },
  {
    it: 'La bellezza salverà il mondo, e un buon gelato aiuta sempre!',
    pt: 'A beleza salvará o mundo — e um bom gelato ajuda sempre!',
    note: 'Lembrete essencial para as caminhadas por Florença e Roma.',
  },
  {
    it: 'Sei bravissima, Adriana! Continua così.',
    pt: 'Você é excelente, Adriana! Continue assim.',
    note: 'Feito com carinho para celebrar sua dedicação diária.',
  },
];

export function getFraseDoDia(date = new Date()): FraseDelGiorno {
  const daySeed =
    date.getFullYear() * 1000 + (date.getMonth() + 1) * 35 + date.getDate();
  return frasiDelGiorno[daySeed % frasiDelGiorno.length];
}

export function getItalianGreeting(hour = new Date().getHours()): {
  it: string;
  pt: string;
} {
  if (hour >= 5 && hour < 12) {
    return { it: 'Buongiorno', pt: 'Bom dia' };
  }
  if (hour >= 12 && hour < 18) {
    return { it: 'Buon pomeriggio', pt: 'Boa tarde' };
  }
  return { it: 'Buonasera', pt: 'Boa noite' };
}
