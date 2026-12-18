import {
  Shirt,
  Clock,
  ShieldCheck,
  Utensils,
  Plug,
  Signpost,
} from 'lucide-react';
import AudioButton from '@/components/study/AudioButton';

const CLOTHING_SIZES = [
  { br: '36 (PP)', it: '40', intl: 'XS' },
  { br: '38 (P)', it: '42', intl: 'S' },
  { br: '40 (M)', it: '44', intl: 'M' },
  { br: '42 (M/G)', it: '46', intl: 'L' },
  { br: '44 (G)', it: '48', intl: 'XL' },
  { br: '46 (GG)', it: '50', intl: 'XXL' },
];

const SHOE_SIZES = [
  { br: '34', it: '36' },
  { br: '35', it: '37' },
  { br: '36', it: '38' },
  { br: '37', it: '39' },
  { br: '38', it: '40' },
  { br: '39', it: '41' },
];

const TIME_EXAMPLES = [
  { it: 'Sono le tredici e trenta.', pt: '13:30 (uma e meia da tarde)' },
  { it: 'Il treno parte alle sedici e quarantacinque.', pt: '16:45 (quatro e quarenta e cinco)' },
  { it: 'Abbiamo prenotato per le venti.', pt: '20:00 (oito da noite)' },
];

const USEFUL_SIGNS = [
  { it: 'Entrata / Ingresso', pt: 'Entrada' },
  { it: 'Uscita', pt: 'Saída' },
  { it: 'Spingere', pt: 'Empurrar a porta' },
  { it: 'Tirare', pt: 'Puxar a porta (falso amigo clássico!)' },
  { it: 'Aperto / Chiuso', pt: 'Aberto / Fechado' },
  { it: 'Libero / Occupato', pt: 'Livre / Ocupado (banheiros e táxis)' },
  { it: 'Guasto / Fuori servizio', pt: 'Quebrado / Fora de serviço' },
  { it: 'Vietato fumare', pt: 'Proibido fumar' },
];

export default function ItalyCheatSheet() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Conversor de Tamanhos Brasil <-> Itália */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 text-bosco">
          <Shirt className="w-5 h-5 shrink-0" />
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Conversor Rápido de Tamanhos (Brasil ↔ Itália)
          </h2>
        </div>
        <p className="text-sm text-stone-600">
          Regra de bolso fácil de lembrar nas lojas: em <strong>roupas femininas some +4</strong> ao seu número do Brasil; em <strong>calçados some +2</strong> (sempre vale experimentar, pois varia conforme a fôrma!).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-stone-200 overflow-hidden">
            <div className="bg-stone-50 px-4 py-2.5 border-b border-stone-200 font-bold text-xs uppercase tracking-wider text-bosco">
              Roupas Femininas (La Taglia)
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-crema/70 text-stone-600 text-xs">
                  <th className="py-2 px-3 text-left">Brasil</th>
                  <th className="py-2 px-3 text-left">Itália</th>
                  <th className="py-2 px-3 text-left">Etiqueta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {CLOTHING_SIZES.map((row) => (
                  <tr key={row.br}>
                    <td className="py-2 px-3 font-medium text-stone-700">{row.br}</td>
                    <td className="py-2 px-3 font-bold text-bosco">{row.it}</td>
                    <td className="py-2 px-3 text-stone-500">{row.intl}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-stone-200 overflow-hidden">
            <div className="bg-stone-50 px-4 py-2.5 border-b border-stone-200 font-bold text-xs uppercase tracking-wider text-bosco">
              Calçados (Il Numero di Scarpe)
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-crema/70 text-stone-600 text-xs">
                  <th className="py-2 px-3 text-left">Brasil</th>
                  <th className="py-2 px-3 text-left">Itália / Europa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {SHOE_SIZES.map((row) => (
                  <tr key={row.br}>
                    <td className="py-2 px-3 font-medium text-stone-700">{row.br}</td>
                    <td className="py-2 px-3 font-bold text-bosco">{row.it}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. Checklist Anti-Multa e Dicas Salva-Passeio */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 text-bosco">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Checklist Salva-Viagem & Anti-Multa
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
          <div className="rounded-xl bg-oro-soft/70 border border-amber-200 p-4">
            <p className="font-bold text-amber-950 mb-1">🎫 Validar bilhetes regionais e ônibus</p>
            <p className="text-stone-700 leading-relaxed">
              Trens de alta velocidade (<em>Frecciarossa/Italo</em>) já têm hora e assento marcados. Mas bilhetes <strong>regionais de papel</strong> devem ser carimbados na máquina da plataforma antes de embarcar! Nos ônibus, encoste o cartão no <em>Tap &amp; Go</em> ou valide o bilhete ao subir.
            </p>
          </div>

          <div className="rounded-xl bg-bosco-soft/60 border border-emerald-200 p-4">
            <p className="font-bold text-bosco mb-1">🚉 Atenção ao nome da estação</p>
            <p className="text-stone-700 leading-relaxed">
              Para chegar aos canais de Veneza, compre até <strong>Venezia Santa Lucia</strong> (não desça em <em>Venezia Mestre</em>!). Em Roma a central é <strong>Roma Termini</strong>; em Florença é <strong>Firenze S. M. Novella</strong>; em Milão é <strong>Milano Centrale</strong>.
            </p>
          </div>

          <div className="rounded-xl bg-crema border border-stone-200 p-4">
            <p className="font-bold text-stone-900 mb-1">💧 Água potável gratuita nas praças</p>
            <p className="text-stone-700 leading-relaxed">
              Leve uma garrafinha na bolsa! As fontes históricas nas ruas (os famosos <em>nasoni</em> de Roma) têm água potável fresca, controlada e gratuita 24h por dia (a menos que haja placa <em>Acqua non potabile</em>).
            </p>
          </div>

          <div className="rounded-xl bg-crema border border-stone-200 p-4">
            <p className="font-bold text-stone-900 mb-1">🧣 Lenço na bolsa + Moedas de € 1</p>
            <p className="text-stone-700 leading-relaxed">
              Igrejas e catedrais exigem <strong>ombros e joelhos cobertos</strong> (um lenço leve resolve na hora!). E tenha sempre moedas de <strong>€ 1,00 e € 0,50</strong> para banheiros limpos nas estações.
            </p>
          </div>

          <div className="rounded-xl bg-terracotta-soft/60 border border-red-200 p-4 sm:col-span-2">
            <p className="font-bold text-terracotta mb-1">🛡️ Abordagens para ignorar com educação</p>
            <p className="text-stone-700 leading-relaxed">
              Perto do Coliseu, Duomo ou Fontana di Trevi, se alguém estender uma pulseirinha, rosa ou ramo "de presente", ou pedir assinatura em prancheta, <strong>não segure o objeto</strong>: apenas continue caminhando tranquila e diga firme <em>“No, grazie!”</em>. Nos aeroportos, pegue apenas os táxis brancos da fila oficial externa.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Horários na Itália & Relógio 24h */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 text-bosco">
          <Clock className="w-5 h-5 shrink-0" />
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Horários da Itália (Para não pegar portas fechadas!)
          </h2>
        </div>

        <ul className="space-y-2 text-sm text-stone-700">
          <li>
            <strong>🍽️ Almoço (12h30 às 14h30):</strong> Restaurantes tradicionais costumam fechar a cozinha às 14h30 e só reabrem para o jantar! (Cafés/bares e pizzarias em fatia, <em>pizza al taglio</em>, funcionam a tarde toda).
          </li>
          <li>
            <strong>🥂 Aperitivo (18h00 às 20h00) &amp; Jantar (a partir das 19h30):</strong> Fim de tarde é a hora clássica de sentar numa praça para um suco, vinho ou Spritz com petiscos antes do jantar.
          </li>
          <li>
            <strong>🏛️ Segundas-feiras (Lunedì):</strong> Vários museus estatais (como a Galeria Uffizi e a Accademia em Florença) fecham às segundas-feiras.
          </li>
        </ul>

        <div className="rounded-xl bg-crema border border-stone-200 p-4 space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-bosco">
            Na Itália fala-se muito no formato 24 horas — ouça como soa:
          </p>
          {TIME_EXAMPLES.map((ex) => (
            <div
              key={ex.it}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white rounded-lg px-3.5 py-2.5 border border-stone-200/80"
            >
              <div>
                <p className="font-serif font-bold text-stone-900 text-sm sm:text-base">{ex.it}</p>
                <p className="text-xs text-stone-500">{ex.pt}</p>
              </div>
              <AudioButton text={ex.it} compact />
            </div>
          ))}
        </div>
      </section>

      {/* 4. Etiqueta à Mesa e nos Mercados */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5 text-bosco">
          <Utensils className="w-5 h-5 shrink-0" />
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Costumes Locais à Mesa e nas Compras
          </h2>
        </div>

        <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
          <li>
            <strong>☕ Balcão vs. Mesa:</strong> Tomar café em pé no balcão (<em>al banco</em>) é rápido e custa ~€1,30; sentar à mesa (<em>al tavolo</em>) em praças históricas tem preço de serviço de mesa (verifique as duas colunas no cardápio).
          </li>
          <li>
            <strong>🥖 Coperto &amp; Gorjeta:</strong> O <em>coperto</em> (€1,50 a €3,50 por pessoa) cobre pão e serviço de mesa; por isso <strong>gorjeta não é obrigatória</strong> na Itália.
          </li>
          <li>
            <strong>🧾 A conta só vem quando você pede:</strong> Nenhum garçom entrega a conta sem você dizer <em>“Il conto, per favore”</em> — ficar conversando à mesa após comer é super bem-visto!
          </li>
          <li>
            <strong>🍎 Luvas na feira e no mercado:</strong> Ao escolher frutas ou verduras no supermercado, coloque sempre a <strong>luva plástica descartável</strong> disponível ao lado da balança antes de tocar nos alimentos.
          </li>
        </ul>
      </section>

      {/* 5. Placas de Porta, Tomadas e Símbolos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-2xl bg-white border border-stone-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-bosco">
            <Signpost className="w-5 h-5 shrink-0" />
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Placas que Confundem na Rua
            </h2>
          </div>
          <div className="divide-y divide-stone-100 text-sm">
            {USEFUL_SIGNS.map((sign) => (
              <div key={sign.it} className="py-2 flex items-center justify-between gap-2">
                <span className="font-bold text-bosco">{sign.it}</span>
                <span className="text-stone-600 text-right text-xs sm:text-sm">{sign.pt}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-stone-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-bosco">
            <Plug className="w-5 h-5 shrink-0" />
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Tomadas, Lojas Úteis &amp; Emergência
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
            <li>
              <strong>🔌 Tomadas (230V):</strong> Os pinos na Itália são redondos e alinhados. Carregadores de celular brasileiros de <strong>2 pinos finos entram direto sem adaptador</strong>! Leve um adaptador universal europeu apenas para plugues brasileiros de 3 pinos em triângulo (e atenção: a voltagem lá é toda <strong>220–230V</strong>!).
            </li>
            <li>
              <strong>➕ Cruz Verde Luminosa:</strong> Identifica qualquer <strong>Farmacia</strong> na rua.
            </li>
            <li>
              <strong>🟦 Placa com grande “T” branco:</strong> É a <strong>Tabaccheria</strong> — vende passagens de ônibus urbano, selos, água e conveniências.
            </li>
            <li>
              <strong>🚑 Emergência gratuita 24h:</strong> Disque <strong>112</strong> de qualquer celular (ambulância, polícia ou bombeiros).
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
