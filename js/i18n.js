/* Portfólio Augusto Silva — Dicionário Bilíngue (PT-BR / EN) */
(function () {
  'use strict';

  var STORAGE_KEY = 'portfolio-lang';
  var DEFAULT_LANG = 'pt-BR';

  window.Portfolio = window.Portfolio || {};

  var i18n = {
    'pt-BR': {
      'meta.title': 'Augusto Silva | Infraestrutura, VoIP & Automação',
      'meta.description': 'Portfólio profissional de Luiz Augusto Correia da Silva — Especialista em Comunicações Unificadas (VoIP), Infraestrutura de Redes, Cloud & Segurança da Informação e Automação Inteligente com IA.',

      'skip.content': 'Pular para o conteúdo principal',

      'nav.certificacoes': 'Certificações',
      'nav.competencias': 'Competências',
      'nav.projetos': 'Projetos',
      'nav.repositorios': 'Repositórios',
      'nav.trajetoria': 'Trajetória',
      'nav.contato': 'Contato',
      'nav.themeAria': 'Alternar tema claro/escuro',
      'nav.langAria': 'Alternar idioma entre Português e Inglês',
      'nav.terminalAria': 'Abrir terminal interativo (Ctrl+K)',
      'nav.menuAria': 'Abrir ou fechar menu de navegação',
      'nav.printCv': 'Exportar CV',

      'hero.badge': 'Rio de Janeiro, RJ • 15+ anos de experiência em TI',
      'hero.subtitlePrefix': 'Especialista em ',
      'hero.subtitleStatic': 'Comunicações Unificadas (VoIP), Infraestrutura de Redes, Cloud & Segurança da Informação e Automação Inteligente com IA.',
      'hero.ctaContact': 'Entrar em contato',
      'hero.ctaCopyEmail': 'Copiar e-mail',
      'hero.ctaPrintCv': 'Exportar / Imprimir CV',

      'cert.title': 'Certificações & Formação',
      'cert.voipTitle': 'Telefonia & Comunicações Unificadas',
      'cert.voipItem1': '<strong>3CX Certified Engineer V20</strong> (Basic, Intermediate e Advanced)',
      'cert.voipItem2': '<strong>Yeastar Certified Technician (YSCT)</strong>',
      'cert.voipItem3': '<strong>Yeastar Certified Cloud Associate (YCCA)</strong>',
      'cert.secTitle': 'Segurança, Cloud & Redes',
      'cert.secItem1': '<strong>Fortinet NSE 1, NSE 2 e NSE 3</strong>',
      'cert.secItem2': '<strong>Microsoft Intune Fundamentals</strong>',
      'cert.secItem3': '<strong>Cisco NetAcad</strong> — Intro to Cybersecurity & Network Security',
      'cert.eduTitle': 'Formação Acadêmica',
      'cert.eduItem1': '<strong>Análise e Desenvolvimento de Sistemas (foco em DevOps)</strong> — Anhanguera Educacional (previsão: Abril/2027)',
      'cert.eduItem2': 'Estudos contínuos para certificação <strong>Cisco CCNA (200-301)</strong>',

      'skills.title': 'Competências Técnicas',
      'skills.voipTitle': 'VoIP & Telecom Enterprise',
      'skills.netTitle': 'Redes, Segurança & Monitoramento',
      'skills.cloudTitle': 'Sistemas, Cloud & Containers',
      'skills.autoTitle': 'Automação, IA & Desenvolvimento',

      'filter.all': 'Todos',
      'filter.voip': 'VoIP & Telecom',
      'filter.redes': 'Redes & Segurança',
      'filter.cloud': 'Cloud & Sistemas',
      'filter.automacao': 'Automação & IA',
      'filter.empty': 'Nenhum item encontrado para este filtro.',

      'projects.title': 'Projetos & Entregas de Destaque',
      'projects.detailsBtn': 'Ver detalhes',
      'projects.p1Title': 'Telefonia Enterprise (Club Med & Colégios Salta)',
      'projects.p1Desc': 'Liderança técnica em implantações ponta a ponta de telefonia IP 3CX para redes de resorts (Trancoso, Rio das Pedras e Lake Paradise) e instituições de ensino.',
      'projects.p2Title': 'Contato Inteligente & IA (Blip / Make / n8n)',
      'projects.p2Desc': 'Construção e refinamento de agentes conversacionais (como o assistente MIA na Múltipla TI) e fluxos de triagem automática via WhatsApp para clínicas e empresas.',
      'projects.p3Title': 'Dashboard de Gestão 3CX',
      'projects.p3Desc': 'Desenvolvimento de painel web (Node.js, Express, HTML5/React) com isolamento de credenciais via <code>.env</code> para automatizar logins e administração de instâncias 3CX.',
      'projects.p4Title': 'Laboratório de Segurança (FortiGate 60D)',
      'projects.p4Desc': 'Ambiente prático de rotas estáticas, políticas de firewall, monitoramento e resolução de conflitos de sub-rede WAN/LAN integrado a ferramentas de segurança.',

      'modal.context': 'Contexto & Desafio',
      'modal.stack': 'Stack Utilizada',
      'modal.architecture': 'Arquitetura & Fluxo',
      'modal.results': 'Resultados',
      'modal.closeAria': 'Fechar janela de detalhes do projeto',

      'repos.title': 'Repositórios GitHub',
      'repos.subtitle': 'Projetos públicos e automações recentes sincronizados diretamente do GitHub.',
      'repos.loading': 'Carregando repositórios do GitHub...',
      'repos.updated': 'Atualizado em',
      'repos.noDesc': 'Repositório sem descrição informada.',
      'repos.viewRepo': 'Ver repositório',
      'repos.fallbackTitle': 'Explore meus repositórios no GitHub',
      'repos.fallbackDesc': 'Não foi possível carregar a lista automática agora. Acesse diretamente o perfil para conferir códigos, scripts e projetos.',
      'repos.fallbackBtn': 'Abrir perfil no GitHub',

      'timeline.title': 'Trajetória Profissional',
      'timeline.t1Date': '2020 – Atual • Múltipla TI',
      'timeline.t1Role': 'Especialista em Comunicações Unificadas, Infraestrutura & Automação',
      'timeline.t1Desc': 'Atuação técnica avançada em 3CX, VoIP, infraestrutura cloud/on-premise, estabilidade de ambientes críticos e otimização de fluxos operacionais com automação.',
      'timeline.t2Date': '2010 – 2020 • Múltipla TI',
      'timeline.t2Role': 'Suporte Técnico, Microsoft & Servidores de Backup',
      'timeline.t2Desc': 'Evolução de Suporte de Campo (2010–2013) para Analista Microsoft e Administrador de Backup (2013–2015) e Analista de Suporte (2015–2020).',
      'timeline.t3Date': '2011 – 2013 • Affero',
      'timeline.t3Role': 'Técnico de Suporte Júnior',
      'timeline.t3Desc': 'Administração de Windows 7, Active Directory (Windows Server 2003/2008), contas Exchange e servidores de impressão.',

      'contact.title': 'Contato',
      'contact.subtitle': 'Vamos conversar sobre projetos de telefonia IP, infraestrutura, segurança ou automação inteligente.',
      'contact.directTitle': 'Canais Diretos',
      'contact.directDesc': 'Disponível para consultoria técnica, projetos de implantação, parcerias e oportunidades estratégicas em TI.',
      'contact.availability': 'Disponível para projetos & consultoria',
      'contact.emailLabel': 'E-mail',
      'contact.locationLabel': 'Localização',
      'contact.locationValue': 'Rio de Janeiro, RJ — Brasil',
      'contact.directMailto': 'Enviar e-mail direto',
      'contact.formTitle': 'Envie uma Mensagem',
      'contact.nameLabel': 'Nome',
      'contact.namePlaceholder': 'Seu nome completo',
      'contact.emailInputLabel': 'E-mail',
      'contact.emailPlaceholder': 'voce@empresa.com',
      'contact.subjectLabel': 'Assunto',
      'contact.subjectPlaceholder': 'Ex.: Projeto 3CX, Automação com n8n...',
      'contact.messageLabel': 'Mensagem',
      'contact.messagePlaceholder': 'Conte um pouco sobre seu cenário, demanda ou objetivo...',
      'contact.submitBtn': 'Enviar mensagem',
      'contact.sendingBtn': 'Enviando...',
      'contact.errName': 'Por favor, informe seu nome (mínimo 2 caracteres).',
      'contact.errEmail': 'Por favor, informe um endereço de e-mail válido.',
      'contact.errMessage': 'Por favor, escreva uma mensagem (mínimo 10 caracteres).',
      'contact.errGeneric': 'Não foi possível enviar automaticamente. Use o botão de e-mail direto ou copie a mensagem.',
      'contact.errCopy': 'Não foi possível copiar automaticamente. Selecione e copie manualmente.',
      'contact.successWebhook': 'Mensagem enviada com sucesso! Retornarei em breve.',
      'contact.successMailto': 'Seu cliente de e-mail foi aberto com a mensagem pronta para envio.',
      'contact.openMailtoBtn': 'Abrir cliente de e-mail',
      'contact.copyMessageBtn': 'Copiar mensagem',

      'terminal.title': 'Terminal — augusto@portfolio:~',
      'terminal.hint': 'Digite "help" para listar os comandos disponíveis. Use ↑/↓ para histórico e Tab para autocompletar.',
      'terminal.placeholder': 'Digite um comando (ex.: help, whoami, skills)...',
      'terminal.closeAria': 'Fechar terminal interativo',
      'terminal.welcome': 'Bem-vindo ao terminal interativo de Augusto Silva. Digite "help" para explorar comandos.',

      'toast.emailCopied': 'E-mail copiado: contatolacds@gmail.com',
      'toast.emailCopyError': 'Não foi possível copiar o e-mail automaticamente.',
      'toast.messageCopied': 'Mensagem copiada para a área de transferência.',
      'toast.themeDark': 'Tema escuro ativado.',
      'toast.themeLight': 'Tema claro ativado.',

      'footer.text': '© 2026 Luiz Augusto Correia da Silva • Hospedado via GitHub Pages',

      typingPhrases: [
        'Comunicações Unificadas (VoIP & 3CX)',
        'Infraestrutura de Redes & Segurança',
        'Cloud, Linux & Monitoramento',
        'Automação Inteligente com IA & n8n'
      ]
    },

    'en': {
      'meta.title': 'Augusto Silva | Infrastructure, VoIP & Automation',
      'meta.description': 'Professional portfolio of Luiz Augusto Correia da Silva — Specialist in Unified Communications (VoIP), Network Infrastructure, Cloud & Information Security, and Intelligent AI Automation.',

      'skip.content': 'Skip to main content',

      'nav.certificacoes': 'Certifications',
      'nav.competencias': 'Skills',
      'nav.projetos': 'Projects',
      'nav.repositorios': 'Repositories',
      'nav.trajetoria': 'Experience',
      'nav.contato': 'Contact',
      'nav.themeAria': 'Toggle light/dark theme',
      'nav.langAria': 'Switch language between Portuguese and English',
      'nav.terminalAria': 'Open interactive terminal (Ctrl+K)',
      'nav.menuAria': 'Toggle navigation menu',
      'nav.printCv': 'Export CV',

      'hero.badge': 'Rio de Janeiro, Brazil • 15+ years of IT experience',
      'hero.subtitlePrefix': 'Specialist in ',
      'hero.subtitleStatic': 'Unified Communications (VoIP), Network Infrastructure, Cloud & Information Security, and Intelligent AI Automation.',
      'hero.ctaContact': 'Get in touch',
      'hero.ctaCopyEmail': 'Copy email',
      'hero.ctaPrintCv': 'Export / Print CV',

      'cert.title': 'Certifications & Education',
      'cert.voipTitle': 'Telephony & Unified Communications',
      'cert.voipItem1': '<strong>3CX Certified Engineer V20</strong> (Basic, Intermediate and Advanced)',
      'cert.voipItem2': '<strong>Yeastar Certified Technician (YSCT)</strong>',
      'cert.voipItem3': '<strong>Yeastar Certified Cloud Associate (YCCA)</strong>',
      'cert.secTitle': 'Security, Cloud & Networking',
      'cert.secItem1': '<strong>Fortinet NSE 1, NSE 2 and NSE 3</strong>',
      'cert.secItem2': '<strong>Microsoft Intune Fundamentals</strong>',
      'cert.secItem3': '<strong>Cisco NetAcad</strong> — Intro to Cybersecurity & Network Security',
      'cert.eduTitle': 'Academic Background',
      'cert.eduItem1': '<strong>Systems Analysis and Development (DevOps focus)</strong> — Anhanguera Educacional (expected: April/2027)',
      'cert.eduItem2': 'Ongoing preparation for <strong>Cisco CCNA (200-301)</strong> certification',

      'skills.title': 'Technical Skills',
      'skills.voipTitle': 'VoIP & Enterprise Telecom',
      'skills.netTitle': 'Networking, Security & Monitoring',
      'skills.cloudTitle': 'Systems, Cloud & Containers',
      'skills.autoTitle': 'Automation, AI & Development',

      'filter.all': 'All',
      'filter.voip': 'VoIP & Telecom',
      'filter.redes': 'Networks & Security',
      'filter.cloud': 'Cloud & Systems',
      'filter.automacao': 'Automation & AI',
      'filter.empty': 'No items found for this filter.',

      'projects.title': 'Featured Projects & Deliveries',
      'projects.detailsBtn': 'View details',
      'projects.p1Title': 'Enterprise Telephony (Club Med & Colégios Salta)',
      'projects.p1Desc': 'Technical leadership in end-to-end 3CX IP telephony deployments for resort chains (Trancoso, Rio das Pedras, and Lake Paradise) and educational institutions.',
      'projects.p2Title': 'Smart Contact & AI (Blip / Make / n8n)',
      'projects.p2Desc': 'Design and refinement of conversational agents (such as the MIA assistant at Múltipla TI) and automated WhatsApp triage workflows for clinics and businesses.',
      'projects.p3Title': '3CX Management Dashboard',
      'projects.p3Desc': 'Web dashboard (Node.js, Express, HTML5/React) with credential isolation via <code>.env</code> to automate logins and administration across 3CX instances.',
      'projects.p4Title': 'Security Lab (FortiGate 60D)',
      'projects.p4Desc': 'Hands-on lab covering static routing, firewall policies, monitoring, and WAN/LAN subnet conflict resolution integrated with security tooling.',

      'modal.context': 'Context & Challenge',
      'modal.stack': 'Tech Stack',
      'modal.architecture': 'Architecture & Flow',
      'modal.results': 'Results',
      'modal.closeAria': 'Close project details dialog',

      'repos.title': 'GitHub Repositories',
      'repos.subtitle': 'Recent public projects and automations synced directly from GitHub.',
      'repos.loading': 'Loading GitHub repositories...',
      'repos.updated': 'Updated on',
      'repos.noDesc': 'No description provided.',
      'repos.viewRepo': 'View repository',
      'repos.fallbackTitle': 'Explore my repositories on GitHub',
      'repos.fallbackDesc': 'Could not load the live list right now. Visit the profile directly to explore code, scripts, and projects.',
      'repos.fallbackBtn': 'Open GitHub profile',

      'timeline.title': 'Professional Experience',
      'timeline.t1Date': '2020 – Present • Múltipla TI',
      'timeline.t1Role': 'Unified Communications, Infrastructure & Automation Specialist',
      'timeline.t1Desc': 'Advanced engineering across 3CX, VoIP, cloud/on-premises infrastructure, mission-critical stability, and operational workflow optimization with automation.',
      'timeline.t2Date': '2010 – 2020 • Múltipla TI',
      'timeline.t2Role': 'Technical Support, Microsoft & Backup Servers',
      'timeline.t2Desc': 'Progressed from Field Support (2010–2013) to Microsoft Analyst & Backup Administrator (2013–2015) and Support Analyst (2015–2020).',
      'timeline.t3Date': '2011 – 2013 • Affero',
      'timeline.t3Role': 'Junior Support Technician',
      'timeline.t3Desc': 'Administration of Windows 7, Active Directory (Windows Server 2003/2008), Exchange accounts, and print servers.',

      'contact.title': 'Contact',
      'contact.subtitle': "Let's talk about IP telephony, infrastructure, security, or intelligent automation projects.",
      'contact.directTitle': 'Direct Channels',
      'contact.directDesc': 'Available for technical consulting, deployment projects, partnerships, and strategic IT opportunities.',
      'contact.availability': 'Available for projects & consulting',
      'contact.emailLabel': 'Email',
      'contact.locationLabel': 'Location',
      'contact.locationValue': 'Rio de Janeiro, RJ — Brazil',
      'contact.directMailto': 'Send direct email',
      'contact.formTitle': 'Send a Message',
      'contact.nameLabel': 'Name',
      'contact.namePlaceholder': 'Your full name',
      'contact.emailInputLabel': 'Email',
      'contact.emailPlaceholder': 'you@company.com',
      'contact.subjectLabel': 'Subject',
      'contact.subjectPlaceholder': 'E.g., 3CX Project, n8n Automation...',
      'contact.messageLabel': 'Message',
      'contact.messagePlaceholder': 'Tell me briefly about your environment, needs, or goal...',
      'contact.submitBtn': 'Send message',
      'contact.sendingBtn': 'Sending...',
      'contact.errName': 'Please enter your name (at least 2 characters).',
      'contact.errEmail': 'Please enter a valid email address.',
      'contact.errMessage': 'Please write a message (at least 10 characters).',
      'contact.errGeneric': 'Could not send automatically. Please use the direct email button or copy your message.',
      'contact.errCopy': 'Could not copy automatically. Please select and copy manually.',
      'contact.successWebhook': 'Message sent successfully! I will get back to you soon.',
      'contact.successMailto': 'Your email client was opened with the message ready to send.',
      'contact.openMailtoBtn': 'Open email client',
      'contact.copyMessageBtn': 'Copy message',

      'terminal.title': 'Terminal — augusto@portfolio:~',
      'terminal.hint': 'Type "help" to list available commands. Use ↑/↓ for history and Tab to autocomplete.',
      'terminal.placeholder': 'Type a command (e.g., help, whoami, skills)...',
      'terminal.closeAria': 'Close interactive terminal',
      'terminal.welcome': "Welcome to Augusto Silva's interactive terminal. Type \"help\" to explore commands.",

      'toast.emailCopied': 'Email copied: contatolacds@gmail.com',
      'toast.emailCopyError': 'Could not copy email automatically.',
      'toast.messageCopied': 'Message copied to clipboard.',
      'toast.themeDark': 'Dark theme enabled.',
      'toast.themeLight': 'Light theme enabled.',

      'footer.text': '© 2026 Luiz Augusto Correia da Silva • Hosted via GitHub Pages',

      typingPhrases: [
        'Unified Communications (VoIP & 3CX)',
        'Network Infrastructure & Security',
        'Cloud, Linux & Monitoring',
        'Intelligent Automation with AI & n8n'
      ]
    }
  };

  function normalizeLang(lang) {
    if (typeof lang === 'string' && lang.toLowerCase().indexOf('en') === 0) {
      return 'en';
    }
    return DEFAULT_LANG;
  }

  function getLang() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return normalizeLang(stored);
      }
    } catch (_) {
      // Ignora erro de acesso ao localStorage em ambientes restritos
    }
    return DEFAULT_LANG;
  }

  function t(key, fallback) {
    var lang = getLang();
    var dict = i18n[lang] || i18n[DEFAULT_LANG];
    if (Object.prototype.hasOwnProperty.call(dict, key) && typeof dict[key] === 'string') {
      return dict[key];
    }
    var defaultDict = i18n[DEFAULT_LANG];
    if (Object.prototype.hasOwnProperty.call(defaultDict, key) && typeof defaultDict[key] === 'string') {
      return defaultDict[key];
    }
    return fallback !== undefined ? fallback : key;
  }

  // Renderiza com segurança tags inline estáticas (<strong>, <code>, <em>) do dicionário interno
  function setSafeInlineHtml(el, rawText) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
    var pattern = /<(strong|code|em)>([\s\S]*?)<\/\1>/gi;
    var lastIndex = 0;
    var match;

    while ((match = pattern.exec(rawText)) !== null) {
      if (match.index > lastIndex) {
        el.appendChild(document.createTextNode(rawText.slice(lastIndex, match.index)));
      }
      var tagName = match[1].toLowerCase();
      var node = document.createElement(tagName);
      node.textContent = match[2];
      el.appendChild(node);
      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < rawText.length) {
      el.appendChild(document.createTextNode(rawText.slice(lastIndex)));
    }
  }

  function applyLanguage(lang) {
    var normalized = normalizeLang(lang);
    var dict = i18n[normalized] || i18n[DEFAULT_LANG];

    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } catch (_) {
      // Ignora erro de escrita no localStorage
    }

    document.documentElement.lang = normalized;

    if (dict['meta.title']) {
      document.title = dict['meta.title'];
    }

    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict['meta.description']) {
      metaDesc.setAttribute('content', dict['meta.description']);
    }

    var textNodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      var key = el.getAttribute('data-i18n');
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    }

    var htmlNodes = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < htmlNodes.length; j++) {
      var htmlEl = htmlNodes[j];
      var htmlKey = htmlEl.getAttribute('data-i18n-html');
      if (htmlKey && Object.prototype.hasOwnProperty.call(dict, htmlKey)) {
        setSafeInlineHtml(htmlEl, dict[htmlKey]);
      }
    }

    var placeholderNodes = document.querySelectorAll('[data-i18n-placeholder]');
    for (var k = 0; k < placeholderNodes.length; k++) {
      var phEl = placeholderNodes[k];
      var phKey = phEl.getAttribute('data-i18n-placeholder');
      if (phKey && Object.prototype.hasOwnProperty.call(dict, phKey)) {
        phEl.setAttribute('placeholder', dict[phKey]);
      }
    }

    var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    for (var m = 0; m < ariaNodes.length; m++) {
      var ariaEl = ariaNodes[m];
      var ariaKey = ariaEl.getAttribute('data-i18n-aria');
      if (ariaKey && Object.prototype.hasOwnProperty.call(dict, ariaKey)) {
        ariaEl.setAttribute('aria-label', dict[ariaKey]);
      }
    }

    var langBtnSpan = document.querySelector('#lang-toggle span');
    if (langBtnSpan) {
      langBtnSpan.textContent = normalized === 'en' ? 'EN' : 'PT';
    }

    window.dispatchEvent(new CustomEvent('portfolio:langchange', { detail: { lang: normalized } }));
  }

  window.Portfolio.i18n = i18n;
  window.Portfolio.getLang = getLang;
  window.Portfolio.t = t;
  window.Portfolio.applyLanguage = applyLanguage;
})();
