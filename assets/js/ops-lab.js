/*
 * Interactive operations lab.
 * All names, product records, agent IDs, metrics and article content in this
 * public demo are invented examples. No company systems or endpoints are used.
 */
const OpsLab = (() => {
  const host = $('#opsLab');
  if (!host) return { render() {} };

  const state = {
    active: 'catalog',
    pipelineStatus: 'all', pipelineChannel: 'all',
    catalogQuery: '', catalogStatus: 'all', catalogCategory: 'all', selectedProduct: 'PX-1042',
    agentChannel: 'all', agentPeriod: '7',
    knowledgeQuery: '', knowledgeCategory: 'all', selectedArticle: 'kb-triage',
    manualChapter: 'start', completed: new Set()
  };
  const pt = () => lang === 'pt';
  const tx = (en, br) => pt() ? br : en;
  const escA = s => esc(String(s ?? ''));

  const products = [
    { id:'PX-1042', name:'Nimbus Desk Planner', sku:'SIM-1042', category:'Workspace', channel:'Web store', fulfillment:'Digital', status:'Live', updated:'Today', description:'A fictional planning product used to demonstrate catalog records, ownership and publication state.', owner:'Catalog team' },
    { id:'PX-1078', name:'Orbit Travel Case', sku:'SIM-1078', category:'Accessories', channel:'Marketplace', fulfillment:'Warehouse', status:'Review', updated:'Yesterday', description:'A sample accessory record awaiting a metadata quality check before publication.', owner:'Operations' },
    { id:'PX-1103', name:'Terra Desk Bottle', sku:'SIM-1103', category:'Lifestyle', channel:'Web store', fulfillment:'Partner', status:'Live', updated:'Dec 05', description:'A fictional lifestyle item with a complete catalog profile and active fulfillment mapping.', owner:'Catalog team' },
    { id:'PX-1126', name:'Lumen Study Board', sku:'SIM-1126', category:'Workspace', channel:'Marketplace', fulfillment:'Digital', status:'Paused', updated:'Dec 04', description:'A sample record paused while its listing content is reviewed.', owner:'Content team' },
    { id:'PX-1189', name:'Arc Storage Kit', sku:'SIM-1189', category:'Home', channel:'Web store', fulfillment:'Warehouse', status:'Review', updated:'Dec 03', description:'A fictional home category record flagged for a simulated completeness review.', owner:'Operations' },
    { id:'PX-1204', name:'Solace Cable Organizer', sku:'SIM-1204', category:'Accessories', channel:'Web store', fulfillment:'Warehouse', status:'Live', updated:'Dec 02', description:'A sample product record with active listing and fulfillment status.', owner:'Catalog team' }
  ];

  const agents = [
    { id:'AG-01', channel:'Chat', solved:82, response:'5m 12s', quality:96.4, sla:97.1 },
    { id:'AG-02', channel:'Email', solved:76, response:'6m 08s', quality:95.1, sla:95.7 },
    { id:'AG-03', channel:'Chat', solved:64, response:'4m 56s', quality:97.2, sla:98.0 },
    { id:'AG-04', channel:'Email', solved:58, response:'7m 03s', quality:93.8, sla:92.4 },
    { id:'AG-05', channel:'Voice', solved:44, response:'6m 31s', quality:94.6, sla:91.9 }
  ];
  const volumes = {
    '7': [{l:'Mon',v:42},{l:'Tue',v:58},{l:'Wed',v:51},{l:'Thu',v:73},{l:'Fri',v:66},{l:'Sat',v:38},{l:'Sun',v:49}],
    '30': [{l:'W1',v:248},{l:'W2',v:286},{l:'W3',v:264},{l:'W4',v:319}]
  };

  const articles = [
    { id:'kb-triage', cat:'Procedures', title:['Request triage','Triagem de solicitações'], summary:['A simple framework for classifying an incoming request.','Um roteiro simples para classificar uma nova solicitação.'], steps:[['Identify the main topic and the outcome the requester needs.','Identifique o assunto principal e o resultado esperado pela pessoa.'],['Check urgency and whether another team must participate.','Verifique a urgência e se outra equipe precisa participar.'],['Record the next action and the owner in the case notes.','Registre a próxima ação e a pessoa responsável nas anotações.']], note:['Example content only. Adapt any real workflow to the organization’s approved policy.','Conteúdo apenas ilustrativo. Adapte qualquer fluxo real às políticas aprovadas da organização.'] },
    { id:'kb-writing', cat:'Communication', title:['Clear customer updates','Atualizações claras ao cliente'], summary:['A structure for concise, helpful and empathetic written communication.','Uma estrutura para uma comunicação escrita objetiva, útil e empática.'], steps:[['Acknowledge the request without making assumptions.','Reconheça a solicitação sem fazer suposições.'],['Explain what is known in plain language.','Explique o que já se sabe em linguagem simples.'],['State the next step and when an update is expected.','Informe a próxima etapa e quando uma atualização é esperada.']], note:['Never promise an outcome or deadline that has not been confirmed.','Nunca prometa um resultado ou prazo que ainda não tenha sido confirmado.'] },
    { id:'kb-quality', cat:'Quality', title:['Response quality checklist','Checklist de qualidade da resposta'], summary:['A quick review before closing a support interaction.','Uma revisão rápida antes de encerrar um atendimento.'], steps:[['Confirm that the response addresses the original question.','Confirme se a resposta atende à pergunta original.'],['Review clarity, spelling, tone and factual accuracy.','Revise clareza, ortografia, tom e precisão das informações.'],['Make sure the outcome and any pending action are recorded.','Certifique-se de que o resultado e as pendências foram registrados.']], note:['This is a fictional quality checklist, not an official company standard.','Este é um checklist fictício, não um padrão oficial de nenhuma empresa.'] },
    { id:'kb-record', cat:'Product data', title:['Product record essentials','Campos essenciais de um produto'], summary:['A sample structure for keeping product information consistent.','Uma estrutura de exemplo para manter informações de produtos consistentes.'], steps:[['Use a unique internal identifier and a clear product name.','Use um identificador interno único e um nome claro para o produto.'],['Keep category, channel and fulfillment fields consistent.','Mantenha consistentes os campos de categoria, canal e atendimento do pedido.'],['Track the record status and the date of its latest review.','Acompanhe o status do registro e a data da última revisão.']], note:['All product names and records in this demo are fictional.','Todos os nomes e registros de produtos nesta demonstração são fictícios.'] },
    { id:'kb-handoff', cat:'Procedures', title:['Structured case handoff','Transferência estruturada de casos'], summary:['A repeatable way to pass context between team members.','Uma forma repetível de transferir contexto entre integrantes da equipe.'], steps:[['Summarize the request and current situation.','Resuma a solicitação e a situação atual.'],['List checks already completed and their outcomes.','Liste as verificações já realizadas e seus resultados.'],['Identify the next owner and the decision or action required.','Identifique a próxima pessoa responsável e a decisão ou ação necessária.']], note:['Use only approved channels and avoid including unnecessary personal data.','Use apenas canais aprovados e evite incluir dados pessoais desnecessários.'] }
  ];

  const chapters = [
    { id:'start', title:['Start-of-day checklist','Checklist de início do dia'], desc:['A fictional routine for preparing a support workspace.','Uma rotina fictícia para preparar o ambiente de atendimento.'], steps:[['Review the open queue and identify urgent items.','Revise a fila aberta e identifique itens urgentes.'],['Check service notices and planned maintenance messages.','Confira avisos de serviço e mensagens de manutenção programada.'],['Confirm that required tools are available.','Confirme se as ferramentas necessárias estão disponíveis.'],['Record blockers that need follow-up.','Registre impedimentos que precisam de acompanhamento.']] },
    { id:'handoff', title:['Case handoff','Transferência de atendimento'], desc:['A neutral checklist for handing work to another owner.','Um checklist neutro para transferir uma atividade a outra pessoa.'], steps:[['Write a one-paragraph summary of the request.','Escreva um resumo de um parágrafo sobre a solicitação.'],['Record actions already taken and their results.','Registre as ações já realizadas e seus resultados.'],['State what remains open and why.','Informe o que continua pendente e por quê.'],['Assign the next owner and expected follow-up.','Atribua a próxima pessoa responsável e o acompanhamento esperado.']] },
    { id:'quality', title:['Quality review','Revisão de qualidade'], desc:['A short, fictional quality review before closing a case.','Uma revisão de qualidade breve e fictícia antes de encerrar um caso.'], steps:[['Check whether the response answers the request.','Verifique se a resposta atende à solicitação.'],['Review tone, clarity and factual accuracy.','Revise tom, clareza e precisão das informações.'],['Confirm that the case notes are complete.','Confirme se as anotações do caso estão completas.'],['Record the resolution or the next action.','Registre a resolução ou a próxima ação.']] },
    { id:'escalation', title:['Escalation preparation','Preparação para escalonamento'], desc:['A framework for presenting an issue clearly to a specialist team.','Uma estrutura para apresentar um problema com clareza a uma equipe especialista.'], steps:[['Describe the issue and its operational impact.','Descreva o problema e seu impacto operacional.'],['List the troubleshooting steps already attempted.','Liste as etapas de diagnóstico já tentadas.'],['Attach only relevant, sanitized evidence.','Anexe apenas evidências relevantes e sanitizadas.'],['Specify the decision or support needed.','Especifique a decisão ou o suporte necessário.']] }
  ];

  const titleMap = {
    catalog: ['Product catalog monitoring','Monitoramento de catálogo'],
    agents: ['SAC performance analytics','Análise de desempenho do SAC'],
    knowledge: ['Knowledge center','Central de conhecimento'],
    manual: ['Operations playbook','Manual operacional']
  };
  const tabInfo = [
    ['catalog','01',['Product catalog','Catálogo de produtos'],['Records & status','Registros e status']],
    ['agents','02',['Agent performance','Desempenho dos agentes'],['Service metrics','Métricas de atendimento']],
    ['knowledge','03',['Knowledge center','Central de conhecimento'],['Searchable articles','Artigos pesquisáveis']],
    ['manual','04',['Operations manual','Manual de operações'],['Guided checklists','Checklists guiados']],
    ['pipeline','05',['Launch pipeline','Pipeline de lançamentos'],['Channel readiness','Prontidão por canal']]
  ];

  function shell(content) {
    host.setAttribute('aria-label', tx('Interactive operational project demos', 'Demonstrações interativas de projetos operacionais'));
    host.innerHTML = `
      <div class="ops-lab-head">
        <div class="ops-lab-copy">
          <span class="ops-lab-eyebrow">${tx('Additional project demos','Demonstrações adicionais de projetos')}</span>
          <h3>${tx('Operational systems, monitoring & knowledge','Sistemas operacionais, monitoramento e conhecimento')}</h3>
          <p>${tx('Five interactive prototypes inspired by operational tools: catalog visibility, launch readiness, service performance, searchable knowledge and standardized workflows.','Cinco protótipos interativos inspirados em ferramentas operacionais: visibilidade de catálogo, prontidão de lançamentos, desempenho de atendimento, conhecimento pesquisável e fluxos padronizados.')}</p>
        </div>
        <span class="ops-demo-stamp">${tx('100% fictional demo data','Dados 100% fictícios')}</span>
      </div>
      <div class="ops-lab-tabs" role="tablist" aria-label="${tx('Operational demo projects','Projetos de demonstração operacional')}">
        ${tabInfo.map(([id,n,title,sub])=>`<button type="button" class="ops-lab-tab" role="tab" id="ops-tab-${id}" aria-controls="ops-panel" aria-selected="${state.active===id}" data-ops-tab="${id}" tabindex="${state.active===id?0:-1}"><span class="ops-tab-number">${n}</span><span class="ops-tab-copy"><b>${tx(title[0],title[1])}</b><small>${tx(sub[0],sub[1])}</small></span></button>`).join('')}
      </div>
      <div class="ops-lab-panel" id="ops-panel" role="tabpanel" aria-labelledby="ops-tab-${state.active}">${content}</div>
      <p class="ops-lab-foot">${tx('Portfolio prototype only. All products, agent IDs, performance values, articles and checklist content are fictional. No company system, database or external dashboard is connected.','Protótipo demonstrativo do portfólio. Produtos, IDs de agentes, métricas, artigos e checklists são fictícios. Nenhum sistema, banco de dados ou painel externo de empresa está conectado.')}</p>`;
  }

  function screenTop(title, path) {
    return `<div class="ops-screen-top"><div class="ops-screen-brand"><span class="ops-screen-mark">GK</span><div><b>${title}</b><small>${path}</small></div></div><span class="ops-screen-live">${tx('Demo environment','Ambiente de demonstração')}</span></div>`;
  }
  function panelIntro(kicker, title, desc, stack) {
    return `<div class="ops-panel-intro"><div><span class="ops-screen-kicker">${kicker}</span><h4>${title}</h4><p>${desc}</p></div><div class="ops-stack">${stack.map(x=>`<span>${x}</span>`).join('')}</div></div>`;
  }
  function kpi(label,value,foot) { return `<div class="ops-kpi"><small>${label}</small><strong>${value}</strong><em>${foot}</em></div>`; }
  function statusClass(status) { return status==='Live'?'good':status==='Review'?'warn':'off'; }
  function statusLabel(status) { return status==='Live'?tx('Live','Ativo'):status==='Review'?tx('Review','Revisão'):tx('Paused','Pausado'); }
  function categoryLabel(category) { return ({Workspace:tx('Workspace','Escritório'),Accessories:tx('Accessories','Acessórios'),Lifestyle:tx('Lifestyle','Estilo de vida'),Home:tx('Home','Casa')})[category] || category; }
  function fulfillmentLabel(value) { return ({Digital:tx('Digital','Digital'),Warehouse:tx('Warehouse','Estoque'),Partner:tx('Partner','Parceiro')})[value] || value; }
  function channelLabel(value) { return ({'Web store':tx('Web store','Loja virtual'),Marketplace:'Marketplace',Chat:'Chat',Email:tx('Email','E-mail'),Voice:tx('Voice','Voz')})[value] || value; }

  function catalogPanel() {
    return `${panelIntro(tx('PRODUCT OPERATIONS','OPERAÇÕES DE PRODUTO'),tx('Product catalog control','Controle de catálogo de produtos'),tx('A simulated catalog workspace for reviewing records, publication status and fulfillment configuration.','Um ambiente simulado de catálogo para revisar registros, status de publicação e configuração de atendimento.'),['HTML','JavaScript','Catalog QA'])}
      <div class="ops-screen">${screenTop('Catalog Workspace','catalog / overview')}
        <div class="ops-screen-body">
          <div class="ops-kpis">${kpi(tx('Catalog records','Registros no catálogo'),'128',tx('Sample records','Registros de exemplo'))}${kpi(tx('Live listings','Anúncios ativos'),'112',tx('87.5% of sample','87,5% da amostra'))}${kpi(tx('Needs review','Precisam de revisão'),'09',tx('Metadata checks','Verificação de metadados'))}${kpi(tx('Paused','Pausados'),'07',tx('Awaiting action','Aguardando ação'))}</div>
          <div class="ops-toolbar"><input class="ops-field ops-search" type="search" data-catalog-search placeholder="${tx('Search product or SKU…','Buscar produto ou SKU…')}" value="${escA(state.catalogQuery)}" aria-label="${tx('Search fictional products','Buscar produtos fictícios')}"><select class="ops-field" data-catalog-category aria-label="${tx('Filter category','Filtrar categoria')}"><option value="all">${tx('All categories','Todas as categorias')}</option>${['Workspace','Accessories','Lifestyle','Home'].map(x=>`<option ${state.catalogCategory===x?'selected':''}>${x}</option>`).join('')}</select><select class="ops-field" data-catalog-status aria-label="${tx('Filter status','Filtrar status')}"><option value="all">${tx('All statuses','Todos os status')}</option><option value="Live" ${state.catalogStatus==='Live'?'selected':''}>${tx('Live','Ativo')}</option><option value="Review" ${state.catalogStatus==='Review'?'selected':''}>${tx('Review','Revisão')}</option><option value="Paused" ${state.catalogStatus==='Paused'?'selected':''}>${tx('Paused','Pausado')}</option></select></div>
          <div class="ops-table-layout"><div class="ops-table-wrap"><table class="ops-table"><thead><tr><th>${tx('Product','Produto')}</th><th>SKU</th><th>${tx('Category','Categoria')}</th><th>${tx('Fulfillment','Atendimento')}</th><th>${tx('Status','Status')}</th></tr></thead><tbody id="opsCatalogRows"></tbody></table></div><aside class="ops-detail" id="opsCatalogDetail" aria-live="polite"></aside></div>
        </div>
      </div>`;
  }
  function filteredProducts() {
    const q = norm(state.catalogQuery);
    return products.filter(p=>(!q||norm(`${p.name} ${p.sku} ${p.id}`).includes(q))&&(state.catalogStatus==='all'||p.status===state.catalogStatus)&&(state.catalogCategory==='all'||p.category===state.catalogCategory));
  }
  function renderCatalogRows() {
    const tbody=$('#opsCatalogRows',host); if(!tbody) return;
    const list=filteredProducts();
    tbody.innerHTML=list.length?list.map(p=>`<tr><td><button type="button" class="ops-row-pick" data-catalog-id="${p.id}">${escA(p.name)}</button></td><td class="mono">${p.sku}</td><td>${categoryLabel(p.category)}</td><td>${fulfillmentLabel(p.fulfillment)}</td><td><span class="ops-state ${statusClass(p.status)}">${statusLabel(p.status)}</span></td></tr>`).join(''):`<tr><td colspan="5"><div class="ops-empty">${tx('No fictional products match these filters.','Nenhum produto fictício corresponde a esses filtros.')}</div></td></tr>`;
    if(!list.some(p=>p.id===state.selectedProduct)) state.selectedProduct=list[0]?.id||'';
    renderCatalogDetail();
  }
  function renderCatalogDetail() {
    const el=$('#opsCatalogDetail',host); if(!el)return;
    const p=products.find(x=>x.id===state.selectedProduct);
    if(!p){el.innerHTML=`<h5>${tx('No product selected','Nenhum produto selecionado')}</h5><p>${tx('Choose a row to inspect its sample record.','Escolha uma linha para consultar o registro de exemplo.')}</p>`;return;}
    el.innerHTML=`<span class="ops-screen-kicker">${tx('Selected record','Registro selecionado')}</span><h5>${escA(p.name)}</h5><p>${escA(p.description)}</p><div class="ops-detail-grid"><div><small>ID</small><b>${p.id}</b></div><div><small>SKU</small><b>${p.sku}</b></div><div><small>${tx('Owner','Responsável')}</small><b>${p.owner}</b></div><div><small>${tx('Last update','Última atualização')}</small><b>${p.updated}</b></div></div><p><span class="ops-state ${statusClass(p.status)}">${statusLabel(p.status)}</span> · ${channelLabel(p.channel)}</p>`;
  }

  function agentsPanel() {
    return `${panelIntro(tx('CUSTOMER SUPPORT ANALYTICS','ANÁLISE DE ATENDIMENTO'),tx('Agent performance overview','Visão de desempenho dos agentes'),tx('A fictional service-operations dashboard with volume, response-time, quality and SLA indicators.','Um painel fictício de operações de atendimento com indicadores de volume, tempo de resposta, qualidade e SLA.'),['JavaScript','Data visualization','KPI monitoring'])}
      <div class="ops-screen">${screenTop('Service Performance','support / performance')}
        <div class="ops-screen-body">
          <div class="ops-kpis">${kpi(tx('Cases handled','Casos atendidos'),'324',tx('Sample period','Período de exemplo'))}${kpi(tx('Avg. first response','1ª resposta média'),'6m 42s',tx('Simulated average','Média simulada'))}${kpi('SLA','94.8%',tx('Target: 92%','Meta: 92%'))}${kpi('CSAT','4.7 / 5',tx('Sample satisfaction','Satisfação de exemplo'))}</div>
          <div class="ops-toolbar"><select class="ops-field" data-agent-period aria-label="${tx('Select reporting period','Selecionar período')}" ><option value="7" ${state.agentPeriod==='7'?'selected':''}>${tx('Last 7 days','Últimos 7 dias')}</option><option value="30" ${state.agentPeriod==='30'?'selected':''}>${tx('Last 30 days','Últimos 30 dias')}</option></select><select class="ops-field" data-agent-channel aria-label="${tx('Filter channel','Filtrar canal')}"><option value="all">${tx('All channels','Todos os canais')}</option><option value="Chat" ${state.agentChannel==='Chat'?'selected':''}>Chat</option><option value="Email" ${state.agentChannel==='Email'?'selected':''}>E-mail</option><option value="Voice" ${state.agentChannel==='Voice'?'selected':''}>${tx('Voice','Voz')}</option></select></div>
          <div class="ops-chart-grid"><div class="ops-chart-card"><div class="ops-chart-head"><b>${tx('Handled cases','Casos atendidos')}</b><small>${state.agentPeriod==='7'?tx('Daily volume','Volume diário'):tx('Weekly volume','Volume semanal')}</small></div><div class="ops-bars" id="opsAgentChart"></div><div class="ops-legend">${tx('Fictional ticket volume','Volume fictício de chamados')}</div></div><div class="ops-chart-card"><div class="ops-chart-head"><b>${tx('Performance ranking','Ranking de desempenho')}</b><small>${tx('Sample data','Dados de exemplo')}</small></div><div class="ops-rank-list" id="opsAgentRanks"></div></div></div>
        </div>
      </div>`;
  }
  function renderAgentVisuals() {
    const chart=$('#opsAgentChart',host), ranks=$('#opsAgentRanks',host); if(!chart||!ranks)return;
    const vals=volumes[state.agentPeriod].map((x,i)=>({...x,l:pt()? (state.agentPeriod==='7'?['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][i]:['S1','S2','S3','S4'][i]):x.l})); const max=Math.max(...vals.map(x=>x.v));
    chart.innerHTML=vals.map((d,i)=>`<div class="ops-bar-col"><span class="ops-bar" style="height:${Math.max(8,d.v/max*100)}%;animation-delay:${i*45}ms"></span><small>${d.l}</small></div>`).join('');
    const list=agents.filter(a=>state.agentChannel==='all'||a.channel===state.agentChannel).sort((a,b)=>b.solved-a.solved);
    ranks.innerHTML=list.length?list.map((a,i)=>`<div class="ops-rank"><span class="ops-rank-id">${String(i+1).padStart(2,'0')}</span><div class="ops-rank-main"><b>${a.id}</b><small>${channelLabel(a.channel)} · ${a.solved} ${tx('cases','casos')}</small></div><span class="ops-rank-value">${a.quality.toFixed(1)}%</span></div>`).join(''):`<p class="ops-list-empty">${tx('No sample agents in this filter.','Nenhum agente de exemplo neste filtro.')}</p>`;
  }

  function knowledgePanel() {
    return `${panelIntro(tx('KNOWLEDGE MANAGEMENT','GESTÃO DO CONHECIMENTO'),tx('Searchable knowledge center','Central de conhecimento pesquisável'),tx('A self-contained knowledge interface with fictional micro-guides for support communication, quality and structured information.','Uma interface de conhecimento independente, com microguias fictícios sobre comunicação, qualidade e organização de informações.'),['Search','Information architecture','Knowledge base'])}
      <div class="ops-screen">${screenTop('Knowledge Library','knowledge / articles')}
        <div class="ops-screen-body"><div class="ops-toolbar"><input class="ops-field ops-search" type="search" data-kb-search value="${escA(state.knowledgeQuery)}" placeholder="${tx('Search articles…','Buscar artigos…')}" aria-label="${tx('Search knowledge articles','Buscar artigos de conhecimento')}"></div>
          <div class="ops-toolbar" id="opsKbFilters">${[['all',['All','Todos']],['Procedures',['Procedures','Procedimentos']],['Communication',['Communication','Comunicação']],['Quality',['Quality','Qualidade']],['Product data',['Product data','Dados de produto']]].map(([id,label])=>`<button class="ops-lab-tab" type="button" style="padding:.4rem .7rem;flex:none" data-kb-cat="${id}" aria-pressed="${state.knowledgeCategory===id}">${tx(label[0],label[1])}</button>`).join('')}</div>
          <div class="ops-kb-layout"><div class="ops-kb-results" id="opsKbResults"></div><article class="ops-kb-article" id="opsKbArticle" aria-live="polite"></article></div>
        </div>
      </div>`;
  }
  function filteredArticles() {
    const q=norm(state.knowledgeQuery);
    return articles.filter(a=>(state.knowledgeCategory==='all'||a.cat===state.knowledgeCategory)&&(!q||norm(`${a.title[0]} ${a.title[1]} ${a.summary[0]} ${a.summary[1]} ${a.cat}`).includes(q)));
  }
  function renderKnowledge() {
    const results=$('#opsKbResults',host), article=$('#opsKbArticle',host); if(!results||!article)return;
    const list=filteredArticles();
    if(!list.some(a=>a.id===state.selectedArticle))state.selectedArticle=list[0]?.id||'';
    results.innerHTML=list.length?list.map(a=>`<button type="button" class="ops-kb-card" data-kb-id="${a.id}" aria-pressed="${state.selectedArticle===a.id}"><small>${a.cat}</small><b>${tx(a.title[0],a.title[1])}</b><span>${tx(a.summary[0],a.summary[1])}</span></button>`).join(''):`<p class="ops-list-empty">${tx('No articles match your search.','Nenhum artigo corresponde à busca.')}</p>`;
    const a=articles.find(x=>x.id===state.selectedArticle);
    if(!a){article.innerHTML=`<h5>${tx('Select an article','Selecione um artigo')}</h5>`;return;}
    article.innerHTML=`<span class="ops-screen-kicker">${tx('SAMPLE ARTICLE','ARTIGO DE EXEMPLO')} · ${a.cat}</span><h5>${tx(a.title[0],a.title[1])}</h5><p>${tx(a.summary[0],a.summary[1])}</p><ul>${a.steps.map(s=>`<li>${tx(s[0],s[1])}</li>`).join('')}</ul><div class="ops-kb-note">${tx(a.note[0],a.note[1])}</div>`;
  }

  function manualPanel() {
    const chapter=chapters.find(c=>c.id===state.manualChapter)||chapters[0];
    const done=chapter.steps.filter((_,i)=>state.completed.has(`${chapter.id}:${i}`)).length;
    const pctValue=Math.round(done/chapter.steps.length*100);
    return `${panelIntro(tx('PROCESS DOCUMENTATION','DOCUMENTAÇÃO DE PROCESSOS'),tx('Guided operations playbook','Manual operacional guiado'),tx('A practical checklist interface using generic, fictional routines to demonstrate process structure and progress tracking.','Uma interface prática de checklists com rotinas genéricas e fictícias para demonstrar estrutura de processos e acompanhamento de progresso.'),['Technical writing','Checklists','Progress tracking'])}
      <div class="ops-screen">${screenTop('Operations Playbook','playbook / sample workflows')}
        <div class="ops-screen-body"><div class="ops-manual-layout"><nav class="ops-manual-nav" aria-label="${tx('Sample chapters','Capítulos de exemplo')}">${chapters.map(c=>`<button type="button" class="ops-manual-chapter" data-manual-chapter="${c.id}" aria-current="${state.manualChapter===c.id}"><span>${tx(c.title[0],c.title[1])}</span><small>${c.steps.filter((_,i)=>state.completed.has(`${c.id}:${i}`)).length}/${c.steps.length}</small></button>`).join('')}</nav><section class="ops-manual-content"><span class="ops-screen-kicker">${tx('SAMPLE WORKFLOW','FLUXO DE EXEMPLO')}</span><h5>${tx(chapter.title[0],chapter.title[1])}</h5><p>${tx(chapter.desc[0],chapter.desc[1])}</p><div class="ops-progress"><span id="opsManualProgress" style="width:${pctValue}%"></span></div><div class="ops-progress-label" id="opsManualLabel">${done} / ${chapter.steps.length} ${tx('completed','concluídas')} · ${pctValue}%</div><div class="ops-checklist">${chapter.steps.map((s,i)=>`<label class="ops-check"><input type="checkbox" data-manual-step="${chapter.id}:${i}" ${state.completed.has(`${chapter.id}:${i}`)?'checked':''}><span>${tx(s[0],s[1])}</span></label>`).join('')}</div></section></div></div>
      </div>`;
  }


  // Fictional launch records inspired only by the spreadsheet's column structure.
  // No source product names, owners, URLs, dates or operational records are reused.
  const launchRecords = [
    {id:'LN-2401',name:'Aurora Workspace Kit',channel:'Channel Alpha',category:'Lifestyle',fulfillment:'Partner',launch:'2026-12-12',status:'Ready',steps:{brief:true,assets:true,checkout:true,tracking:true,qa:true}},
    {id:'LN-2402',name:'Northstar Daily Planner',channel:'Channel Beta',category:'Productivity',fulfillment:'Digital',launch:'2026-12-14',status:'In review',steps:{brief:true,assets:true,checkout:true,tracking:false,qa:false}},
    {id:'LN-2403',name:'Terra Hydration Set',channel:'Channel Gamma',category:'Home',fulfillment:'Warehouse',launch:'2026-12-16',status:'In progress',steps:{brief:true,assets:true,checkout:false,tracking:false,qa:false}},
    {id:'LN-2404',name:'Lumen Focus Cards',channel:'Channel Alpha',category:'Productivity',fulfillment:'Digital',launch:'2026-12-18',status:'Blocked',steps:{brief:true,assets:false,checkout:false,tracking:false,qa:false}},
    {id:'LN-2405',name:'Orbit Travel Organizer',channel:'Channel Delta',category:'Accessories',fulfillment:'Partner',launch:'2026-12-20',status:'Ready',steps:{brief:true,assets:true,checkout:true,tracking:true,qa:true}},
    {id:'LN-2406',name:'Meadow Storage Box',channel:'Channel Beta',category:'Home',fulfillment:'Warehouse',launch:'2026-12-22',status:'In progress',steps:{brief:true,assets:true,checkout:false,tracking:true,qa:false}},
    {id:'LN-2407',name:'Solstice Learning Pack',channel:'Channel Gamma',category:'Education',fulfillment:'Digital',launch:'2026-12-24',status:'In review',steps:{brief:true,assets:true,checkout:true,tracking:true,qa:false}},
    {id:'LN-2408',name:'Cove Essentials Bundle',channel:'Channel Delta',category:'Lifestyle',fulfillment:'Partner',launch:'2026-12-27',status:'Ready',steps:{brief:true,assets:true,checkout:true,tracking:true,qa:true}}
  ];
  const launchSteps = [
    ['brief',tx('Brief & product data','Briefing e dados do produto')],
    ['assets',tx('Creative assets','Materiais criativos')],
    ['checkout',tx('Checkout configuration','Configuração de checkout')],
    ['tracking',tx('Tracking & integrations','Rastreamento e integrações')],
    ['qa',tx('Final quality review','Revisão final de qualidade')]
  ];
  function launchPanel() {
    const ready=launchRecords.filter(x=>x.status==='Ready').length;
    const review=launchRecords.filter(x=>x.status==='In review').length;
    const progress=launchRecords.filter(x=>x.status==='In progress').length;
    const blocked=launchRecords.filter(x=>x.status==='Blocked').length;
    return `${panelIntro(tx('PRODUCT LAUNCH OPERATIONS','OPERAÇÕES DE LANÇAMENTO'),tx('Launch readiness control center','Central de controle de prontidão'),tx('A fictional multi-channel launch tracker showing milestones, ownership workflow and readiness checks. Every product, date and status below is synthetic sample data.','Um rastreador fictício de lançamentos em múltiplos canais, com etapas, fluxo de trabalho e verificações de prontidão. Todos os produtos, datas e status são dados sintéticos de demonstração.'),['Workflow tracking','Data quality','JavaScript'])}
      <div class="ops-screen">${screenTop('Launch Control Center','launches / readiness')}
        <div class="ops-screen-body">
          <div class="ops-kpis">${kpi(tx('Sample launches','Lançamentos de exemplo'),String(launchRecords.length).padStart(2,'0'),tx('Fictional records','Registros fictícios'))}${kpi(tx('Ready to launch','Prontos para lançar'),String(ready).padStart(2,'0'),tx('All checks completed','Todas as verificações concluídas'))}${kpi(tx('In progress / review','Em andamento / revisão'),String(progress+review).padStart(2,'0'),tx('Pending milestones','Etapas pendentes'))}${kpi(tx('Blocked','Bloqueados'),String(blocked).padStart(2,'0'),tx('Require attention','Precisam de atenção'))}</div>
          <div class="ops-toolbar"><select class="ops-field" data-pipeline-channel aria-label="${tx('Filter channel','Filtrar canal')}"><option value="all">${tx('All channels','Todos os canais')}</option>${['Channel Alpha','Channel Beta','Channel Gamma','Channel Delta'].map(c=>`<option value="${c}" ${state.pipelineChannel===c?'selected':''}>${c}</option>`).join('')}</select><select class="ops-field" data-pipeline-status aria-label="${tx('Filter launch status','Filtrar status do lançamento')}"><option value="all">${tx('All statuses','Todos os status')}</option>${[['Ready','Ready','Pronto'],['In review','In review','Em revisão'],['In progress','In progress','Em andamento'],['Blocked','Blocked','Bloqueado']].map(([v,en,br])=>`<option value="${v}" ${state.pipelineStatus===v?'selected':''}>${tx(en,br)}</option>`).join('')}</select></div>
          <div class="ops-pipeline-grid"><div class="ops-table-wrap"><table class="ops-table"><thead><tr><th>${tx('Launch','Lançamento')}</th><th>${tx('Channel','Canal')}</th><th>${tx('Target date','Data prevista')}</th><th>${tx('Readiness','Prontidão')}</th></tr></thead><tbody id="opsLaunchRows"></tbody></table></div><aside class="ops-detail" id="opsLaunchDetail" aria-live="polite"></aside></div>
          <div class="ops-chart-card ops-launch-summary"><div class="ops-chart-head"><b>${tx('Launch workflow coverage','Cobertura do fluxo de lançamento')}</b><small>${tx('Completed milestones across sample records','Etapas concluídas nos registros de exemplo')}</small></div><div class="ops-launch-steps" id="opsLaunchCoverage"></div></div>
        </div>
      </div>`;
  }
  function filteredLaunches() {
    return launchRecords.filter(x=>(state.pipelineChannel==='all'||x.channel===state.pipelineChannel)&&(state.pipelineStatus==='all'||x.status===state.pipelineStatus));
  }
  function launchStatusClass(x) { return x==='Ready'?'good':x==='Blocked'?'off':'warn'; }
  function renderLaunchRows() {
    const tbody=$('#opsLaunchRows',host),detail=$('#opsLaunchDetail'),coverage=$('#opsLaunchCoverage');
    if(!tbody||!detail||!coverage)return;
    const list=filteredLaunches();
    tbody.innerHTML=list.length?list.map(x=>`<tr><td><button type="button" class="ops-row-pick" data-launch-id="${x.id}">${escA(x.name)}</button><small class="ops-launch-id">${x.id}</small></td><td>${x.channel}</td><td>${x.launch}</td><td><span class="ops-state ${launchStatusClass(x.status)}">${tx(x.status,({'Ready':'Pronto','In review':'Em revisão','In progress':'Em andamento','Blocked':'Bloqueado'})[x.status])}</span></td></tr>`).join(''):`<tr><td colspan="4"><div class="ops-empty">${tx('No sample launches match these filters.','Nenhum lançamento fictício corresponde aos filtros.')}</div></td></tr>`;
    const selected=launchRecords.find(x=>x.id===state.selectedLaunch)||list[0];
    if(selected) state.selectedLaunch=selected.id;
    if(!selected){detail.innerHTML=`<h5>${tx('No launch selected','Nenhum lançamento selecionado')}</h5>`;}
    else {
      const done=launchSteps.filter(([key])=>selected.steps[key]).length;
      detail.innerHTML=`<span class="ops-screen-kicker">${tx('SELECTED LAUNCH','LANÇAMENTO SELECIONADO')}</span><h5>${escA(selected.name)}</h5><p>${tx('Synthetic launch record created for this portfolio demonstration.','Registro sintético criado para esta demonstração de portfólio.')}</p><div class="ops-detail-grid"><div><small>ID</small><b>${selected.id}</b></div><div><small>${tx('Category','Categoria')}</small><b>${selected.category}</b></div><div><small>${tx('Fulfillment','Fulfillment')}</small><b>${selected.fulfillment}</b></div><div><small>${tx('Target date','Data prevista')}</small><b>${selected.launch}</b></div></div><p><span class="ops-state ${launchStatusClass(selected.status)}">${tx(selected.status,({'Ready':'Pronto','In review':'Em revisão','In progress':'Em andamento','Blocked':'Bloqueado'})[selected.status])}</span> · ${done}/5 ${tx('milestones complete','etapas concluídas')}</p><div class="ops-launch-checks">${launchSteps.map(([key,label])=>`<div class="ops-launch-check"><span class="${selected.steps[key]?'is-done':''}">${selected.steps[key]?'✓':'○'}</span>${label}</div>`).join('')}</div>`;
    }
    const total=launchRecords.length*launchSteps.length,doneAll=launchRecords.reduce((n,x)=>n+launchSteps.filter(([k])=>x.steps[k]).length,0);
    coverage.innerHTML=`<div class="ops-coverage-meta"><b>${Math.round(doneAll/total*100)}%</b><span>${doneAll} / ${total} ${tx('milestones completed','etapas concluídas')}</span></div><div class="ops-progress"><span style="width:${doneAll/total*100}%"></span></div><div class="ops-coverage-bars">${launchSteps.map(([key,label])=>{const n=launchRecords.filter(x=>x.steps[key]).length;return `<div><span>${label}</span><b>${n}/${launchRecords.length}</b><i><em style="width:${n/launchRecords.length*100}%"></em></i></div>`}).join('')}</div>`;
  }

  function render() {
    const content=state.active==='catalog'?catalogPanel():state.active==='agents'?agentsPanel():state.active==='knowledge'?knowledgePanel():state.active==='pipeline'?launchPanel():manualPanel();
    shell(content);
    if(state.active==='catalog')renderCatalogRows();
    if(state.active==='agents')renderAgentVisuals();
    if(state.active==='knowledge')renderKnowledge();
    if(state.active==='pipeline')renderLaunchRows();
  }

  host.addEventListener('click', e=>{
    const tab=e.target.closest('[data-ops-tab]');
    if(tab){state.active=tab.dataset.opsTab;render();return;}
    const prod=e.target.closest('[data-catalog-id]');
    if(prod){state.selectedProduct=prod.dataset.catalogId;renderCatalogRows();const b=$(`[data-catalog-id="${state.selectedProduct}"]`,host);if(b)b.focus({preventScroll:true});return;}
    const cat=e.target.closest('[data-kb-cat]');
    if(cat){state.knowledgeCategory=cat.dataset.kbCat;renderKnowledge();$$('[data-kb-cat]',host).forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.kbCat===state.knowledgeCategory)));return;}
    const art=e.target.closest('[data-kb-id]');
    if(art){state.selectedArticle=art.dataset.kbId;renderKnowledge();const b=$(`[data-kb-id="${state.selectedArticle}"]`,host);if(b)b.focus({preventScroll:true});return;}
    const launch=e.target.closest('[data-launch-id]');
    if(launch){state.selectedLaunch=launch.dataset.launchId;renderLaunchRows();return;}
    const chapter=e.target.closest('[data-manual-chapter]');
    if(chapter){state.manualChapter=chapter.dataset.manualChapter;render();return;}
  });
  host.addEventListener('input',e=>{
    if(e.target.matches('[data-catalog-search]')){state.catalogQuery=e.target.value;renderCatalogRows();}
    if(e.target.matches('[data-kb-search]')){state.knowledgeQuery=e.target.value;renderKnowledge();}
  });
  host.addEventListener('change',e=>{
    if(e.target.matches('[data-catalog-category]')){state.catalogCategory=e.target.value;renderCatalogRows();}
    if(e.target.matches('[data-catalog-status]')){state.catalogStatus=e.target.value;renderCatalogRows();}
    if(e.target.matches('[data-agent-channel]')){state.agentChannel=e.target.value;renderAgentVisuals();}
    if(e.target.matches('[data-agent-period]')){state.agentPeriod=e.target.value;renderAgentVisuals();}
    if(e.target.matches('[data-pipeline-channel]')){state.pipelineChannel=e.target.value;renderLaunchRows();}
    if(e.target.matches('[data-pipeline-status]')){state.pipelineStatus=e.target.value;renderLaunchRows();}
    if(e.target.matches('[data-manual-step]')){
      const id=e.target.dataset.manualStep;
      if(e.target.checked)state.completed.add(id);else state.completed.delete(id);
      const [chapterId]=id.split(':'), chapter=chapters.find(c=>c.id===chapterId);
      const done=chapter.steps.filter((_,i)=>state.completed.has(`${chapterId}:${i}`)).length;
      const pctValue=Math.round(done/chapter.steps.length*100);
      const bar=$('#opsManualProgress',host),label=$('#opsManualLabel',host);
      if(bar)bar.style.width=`${pctValue}%`;
      if(label)label.textContent=`${done} / ${chapter.steps.length} ${tx('completed','concluídas')} · ${pctValue}%`;
      $$('[data-manual-chapter]',host).forEach(b=>{const c=chapters.find(x=>x.id===b.dataset.manualChapter);b.querySelector('small').textContent=`${c.steps.filter((_,i)=>state.completed.has(`${c.id}:${i}`)).length}/${c.steps.length}`;});
    }
  });
  host.addEventListener('keydown',e=>{
    const tab=e.target.closest('[data-ops-tab]');
    if(!tab||!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
    e.preventDefault();
    const ids=tabInfo.map(x=>x[0]),i=ids.indexOf(tab.dataset.opsTab);
    const next=e.key==='Home'?0:e.key==='End'?ids.length-1:(i+(e.key==='ArrowRight'?1:ids.length-1))%ids.length;
    state.active=ids[next];render();$(`[data-ops-tab="${state.active}"]`,host)?.focus();
  });

  render();
  return { render };
})();
