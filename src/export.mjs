import {casePath} from './render.mjs';

// One record per observed result, not one row per page of the bilingual UI.
// No raw HTML, free text or historical evaluation fields in the spreadsheet.
export function resultCsv(data){
 const metrics=['status','format','caveat_text','caveat_element','attachment_to_claim',
     'heading_relation','heading_level','table_structure','expected_data_row',
     'column_header_relation','row_header_relation','output_sha256'];
 const rows=[['document_id','family','language','variant','tool','version','tool_class',
     ...metrics,'proof_fr','proof_en']];
 for(const c of data.cases) for(const [tool,o] of Object.entries(c.outcomes)){
   const v=o.verdict;
   const proof=ui=>'https://edikkaweb.github.io/semantic-html-extraction-demo/'+casePath(ui,c.family,c.language,tool)+'#comparison';
   const cells=metrics.map(key=>v.status!=='ok' && key!=='status' ? '' : v[key]??'');
   rows.push([c.id,c.family,c.language,c.variant,tool,o.version,o.class,...cells,proof('fr'),proof('en')]);
 }
 const cell=value=>'"'+String(value).replaceAll('"','""')+'"';
 return rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}
