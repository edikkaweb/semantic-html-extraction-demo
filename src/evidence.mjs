import {shell,casePath,escape,L} from './render.mjs';

export function evidence(data,ui){
 const t=(fr,en)=>L(ui,fr,en);
 const lab='https://www.edikka.com/'+t('bibliotheque/extraction-html-semantique','en/library/semantic-html-experiment');
 const doc = family => data.cases.filter(c=>c.family===family && c.language===ui);
 const [p,aside]=doc('caveat');
 const counts=c=>Object.values(c.outcomes).reduce((a,v)=>{
   const key=v.verdict.status==='no_output'?'none':v.verdict.caveat_text;
   a[key]++;return a;
 },{present:0,absent:0,none:0});
 const first=counts(p),second=counts(aside);
 const samples=[
  ['caveat',t('Une réserve disparaît','A caveat goes missing'),
    t('Readability conserve le taux fictif de 42 % dans les deux textes. Il écarte la réserve placée dans un aparté.','Readability keeps the fictional 42% figure in both texts. It drops the caveat in the aside.')],
  ['heading',t('Les mêmes mots, avec ou sans niveau de titre','Same words, with or without a heading level'),
    t('Après extraction, un h2 reste un titre de niveau 2. Un div de même aspect reste du texte.','After extraction, an h2 remains a level 2 heading. A div styled to look the same remains plain text.')],
  ['table',t('Quatre valeurs, deux lectures','Four values, two readings'),
    t('Les valeurs restent dans le même ordre. Seule la version avec th indique explicitement les en-têtes de ligne et de colonne.','The values remain in order. Only the version with th explicitly identifies the row and column headers.')]
 ];
 const title=t('HTML sémantique · Preuves d’extraction','Semantic HTML · Extraction evidence');
 return shell({ui,title,description:t('Retrouvez les paires de pages, les sept outils et leurs sorties archivées. Vérifiez le protocole et les empreintes.', 'Inspect paired pages, seven tools and their archived outputs. Verify the protocol and file hashes.'),alternate:t('index-en.html','index.html'),page:'index',hero:true,
 state:{family:'caveat',document:'fr',tool:'readability'},
 body:`<section class="proof-lead">
 <div><p class="eyebrow">${t('DOSSIER DE PREUVES','EVIDENCE ARCHIVE')} · 20.09.2026</p>
 <h1>${t('HTML sémantique.<br>Sept outils à l’épreuve.','Semantic HTML.<br>Seven tools put to the test.')}</h1>
 <p class="lead">${t('Même texte, balisage différent. Vérifiez ce que chaque outil garde d’une réserve, d’un titre et d’un tableau.', 'Identical text, different markup. See what each tool retains of a caveat, a heading and a table.')}</p>
 <div class="proof-actions"><a class="proof-primary" href="${lab}#experiment">${t('Faire l’expérience sur Edikka','Try the Edikka lab')}</a><a href="${ui}-browse.html">${t('Les 42 comparaisons','All 42 comparisons')}</a></div></div>
 <div class="proof-counts"><h2>${t('La réserve reste-t-elle ?','Does the caveat survive?')}</h2>
 <p>${t('Outils qui gardent la réserve sur les six qui produisent un texte.','Tools retaining the caveat among the six that produce text.')}</p>
 <dl>${[[first,'p'],[second,'aside']].map(([v,name])=>`<div><dt><code>&lt;${name}&gt;</code></dt><dd><span>${v.present}</span> / ${v.present+v.absent}</dd></div>`).join('')}</dl>
 <p>${t('Dans un aparté, 3 des 4 extracteurs qui produisent du texte perdent la réserve. Les deux convertisseurs la gardent. jusText ne renvoie rien dans les deux cas.','In an aside, 3 of 4 extractors that return text lose the caveat. Both converters keep it. jusText produces no output in either case.')}</p>
 </div></section>
 <div id="comparison" class="proof-studies"><p class="eyebrow">MOZILLA READABILITY 0.6.0</p>
 <h2>${t('Trois paires à examiner','Three pairs to inspect')}</h2>
 ${samples.map(([family,name,summary],n)=>`<article><span aria-hidden="true">0${n+1}</span><div><h3>${name}</h3><p>${summary}</p></div>
 <div class="proof-links">${['fr','en'].map(lang=>`<a href="${casePath(ui,family,lang,'readability')}#comparison" aria-label="${t('Texte','Text')} ${lang.toUpperCase()} · ${name}">${t('Texte','Text')} ${lang.toUpperCase()}</a>`).join('')}</div></article>`).join('')}
 </div>
 <section class="proof-files"><h2>${t('Vérifier et reproduire','Verify and reproduce')}</h2>
 <p>${t('Le protocole 1.2.0 couvre 12 documents fictifs et 84 résultats. L’évaluation 2.0.0 du 21 septembre a relu les sorties existantes. Aucune IA générative n’a été évaluée.', 'Protocol 1.2.0 covers 12 fictional documents and 84 results. Evaluation 2.0.0 on 21 September reassessed existing outputs. No generative AI was evaluated.')}</p>
 <p>${t('Le jeu complémentaire de huit pages réelles inclut un résultat instable de newspaper4k.','The separate set of eight real pages includes an inconsistent newspaper4k result.')}</p>
 <nav aria-label="${t('Protocole et documents','Protocol and files')}">
 <a href="${ui}-method.html#reproduce">${t('Rejouer les tests','Reproduce the tests')}</a>
 <a href="${ui}-real.html">${t('Huit pages réelles','Eight real pages')}</a>
 <a href="data/results.csv" download>${t('84 résultats avec liens vers les preuves','84 results with evidence links')} · CSV</a>
 <a href="sources/results.json">${t('Résultats corrigés','Revised results')} · JSON</a>
 <a href="originals/${escape(data.provenance.file)}">${t('Paquet 1.2.1','Package 1.2.1')} · ZIP</a>
 <a href="sources/manifest.json">${t('Empreintes des sources','Source hashes')}</a>
 <a href="SHA256SUMS.txt">${t('Empreintes du site','Site hashes')}</a>
 <a href="${escape(data.provenance.doi)}">DOI · 10.5281/zenodo.22867103</a>
 <a href="${lab}#try-html">${t('Tester mon HTML sur Edikka','Test my HTML on Edikka')}</a></nav>
 <p>${t('Le 17 décembre 2026, nous avons rejoué les tests sur les mêmes documents. Sur 84 verdicts, 82 restent identiques. Seule la détection des en-têtes du tableau B change avec Trafilatura 2.4.0 en français et en anglais.', 'On 17 December 2026 we repeated the tests on the same documents. Of 84 verdicts, 82 stayed the same. Only header detection in table B changed with Trafilatura 2.4.0 in French and English.')} <a href="https://github.com/edikkaweb/semantic-html-extraction-demo/tree/main/docs/replay">${t('Reproduire le test et les deux contrôles complémentaires','Reproduce the test and both additional controls')}</a></p>
 <p class="proof-hash">SHA-256 · ZIP <code>${escape(data.provenance.sha256)}</code></p>
 <p id="parameter-notice" class="notice" role="status" hidden></p></section>`});
}
