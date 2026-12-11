// Bateria NIT-18 (10/12/2026) — fim no futuro, pelo relatório COLADO (WhatsApp), sem planilha.
const h = require('./harness');
const { montarRelatorio } = require('./planilha-montar.js');
const R = []; const ck = (ok, d) => ({ ok: !!ok, d });
function reg(id, nome, cs) { const s = cs.every(c => c.ok) ? 'PASSOU' : 'FALHOU'; R.push(s); console.log(`${s.padEnd(7)} ${id} ${nome}`); cs.forEach(c => console.log(`   ${c.ok ? '✓' : '✗'} ${c.d}`)); }
const lin = (scn, ini, fim) => { const [di, hi] = ini.split(' '), [df = '', hf = ''] = (fim || '').split(' ');
  return [scn, `RUA ${scn} & AV TESTE`, di, 'JORDAN', 'APAGADO', 'ENEL', di, hi, ini, df, hf, fim || '', '', '', '', '', `obs ${scn}`]; };
(async () => {
  const D = '28/10/2026', ag = '202610281900';
  const t1 = montarRelatorio([lin('818', `${D} 12:55`, '30/10/2026 17:06'), lin('311', `${D} 08:15`, `${D} 08:34`), lin('500', `${D} 10:00`)], D, undefined, ag).texto;
  const A = await h.subirNIT({ estado: {}, relogioIso: '2026-10-28T19:00:00' }); await h.dormir(500);
  await h.processar(A, t1); await h.dormir(800);
  const d = A.w.document, col = c => { const el = d.querySelector(`#tab-semaforo .kanban-card[data-codigo="${c}"]`); return el ? (el.closest('#coluna-normalizados') ? 'N' : 'P') : '-'; };
  let txt = d.body.textContent;
  reg('FU1', 'Relatório colado com fim no futuro: normaliza e aponta o erro', [
    ck(col('818') === 'N' && col('311') === 'N' && col('500') === 'P', `818 ${col('818')}, 311 ${col('311')}, 500 ${col('500')}`),
    ck(/818 DATA DE FIM ERRADA/.test(txt) && /AVISAR O CTA/.test(txt) && /Normalizado com fim 30\/10\/2026\. Hoje é 28\/10\./.test(txt), 'aviso NIT-18 no DECIDIR, com o botão 📋 AVISAR O CTA'),
    ck(!/311 DATA DE FIM ERRADA/.test(txt), '311 (fim no passado): sem aviso'),
  ]);
  // o botão 📋 AVISAR O CTA copia o texto que aponta o erro
  { const visivel = [...d.querySelectorAll('.nd-card[data-codigo="818"] .nd-msg')].map(x => x.textContent).join('');
    const c = {}; A.w.navigator.clipboard.writeText = t => { c.texto = t; return Promise.resolve(); };
    const b = [...d.querySelectorAll('button')].find(x => /AVISAR O CTA/.test(x.textContent)); if (b) b.click(); await h.dormir(400);
    reg('FU1b', 'A mensagem ao CTA fica à vista no card e o 📋 copia o mesmo texto', [
      ck(/Verifique a data de normalização da ocorrência 818: está 30\/10\/2026\./.test(c.texto || ''), `copiado: "${(c.texto || '').slice(0, 120)}"`),
      ck(visivel && visivel === c.texto, `à vista no card: "${visivel.slice(0, 120)}"`)]); }
  // a fonte corrigiu o fim: o aviso some e o card fica com o fim novo
  const t2 = montarRelatorio([lin('818', `${D} 12:55`, `${D} 17:06`), lin('311', `${D} 08:15`, `${D} 08:34`), lin('500', `${D} 10:00`)], D, undefined, ag).texto;
  await h.processar(A, t2); await h.dormir(800);
  const modal = h.modalAberto(A); if (modal) { h.responderModal && h.responderModal(A, true); await h.dormir(500); }
  txt = d.body.textContent;
  reg('FU2', 'A fonte corrigiu o fim: o aviso some', [ck(!/818 DATA DE FIM ERRADA/.test(txt) && col('818') === 'N', `aviso ${/818 DATA DE FIM ERRADA/.test(txt) ? 'continua' : 'sumiu'}, 818 ${col('818')}`)]);
  A.dom.window.close();
  const f = R.filter(x => x !== 'PASSOU').length; console.log('RESUMO futuro', f ? { FALHOU: f, PASSOU: R.length - f } : { PASSOU: R.length }); process.exit(0);
})();
