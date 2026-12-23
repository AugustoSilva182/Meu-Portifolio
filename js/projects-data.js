(function () {
  'use strict';

  window.Portfolio = window.Portfolio || {};

  function buildArchSvg(options) {
    var ariaLabel = options.ariaLabel;
    var nodes = options.nodes;
    var footerLabel = options.footerLabel;
    var accentIndex = typeof options.accentIndex === 'number' ? options.accentIndex : 2;
    var xs = [20, 188, 356, 524];
    var nodeWidth = 136;
    var nodeHeight = 76;
    var nodeY = 44;
    var midY = nodeY + nodeHeight / 2;

    var parts = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 180" role="img" aria-label="' + ariaLabel + '" style="width:100%;height:auto;display:block;">',
      '<rect x="2" y="2" width="676" height="176" rx="12" fill="var(--surface)" fill-opacity="0.35" stroke="var(--border)" stroke-width="1"/>'
    ];

    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var x = xs[i];
      var cx = x + nodeWidth / 2;
      var isAccent = i === accentIndex;
      var strokeColor = isAccent ? 'var(--accent)' : 'var(--border)';
      var strokeWidth = isAccent ? '1.8' : '1.2';

      parts.push(
        '<g>',
        '<rect x="' + x + '" y="' + nodeY + '" width="' + nodeWidth + '" height="' + nodeHeight + '" rx="10" fill="var(--surface)" stroke="' + strokeColor + '" stroke-width="' + strokeWidth + '"/>',
        '<text x="' + cx + '" y="' + (nodeY + 20) + '" text-anchor="middle" fill="var(--accent)" font-size="9" font-weight="600" letter-spacing="0.06em" font-family="var(--font-mono, monospace)">' + node.step + '</text>',
        '<text x="' + cx + '" y="' + (nodeY + 42) + '" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600" font-family="var(--font-sans, system-ui, -apple-system, sans-serif)">' + node.title + '</text>',
        '<text x="' + cx + '" y="' + (nodeY + 60) + '" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-family="var(--font-sans, system-ui, -apple-system, sans-serif)">' + node.sub + '</text>',
        '</g>'
      );

      if (i < nodes.length - 1) {
        var lineStart = x + nodeWidth + 3;
        var lineEnd = xs[i + 1] - 8;
        var tipX = xs[i + 1] - 2;
        parts.push(
          '<line x1="' + lineStart + '" y1="' + midY + '" x2="' + lineEnd + '" y2="' + midY + '" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round"/>',
          '<polygon points="' + lineEnd + ',' + (midY - 4) + ' ' + tipX + ',' + midY + ' ' + lineEnd + ',' + (midY + 4) + '" fill="var(--accent)"/>'
        );
      }
    }

    // Linha de retorno / telemetria horizontal na base
    var startCenter = xs[0] + nodeWidth / 2;
    var endCenter = xs[xs.length - 1] + nodeWidth / 2;
    var railY = 142;

    parts.push(
      '<path d="M ' + endCenter + ' ' + (nodeY + nodeHeight) + ' L ' + endCenter + ' ' + railY + ' L ' + startCenter + ' ' + railY + ' L ' + startCenter + ' ' + (nodeY + nodeHeight + 3) + '" fill="none" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 4"/>',
      '<rect x="170" y="132" width="340" height="22" rx="11" fill="var(--surface)" stroke="var(--border)" stroke-width="1"/>',
      '<text x="340" y="146.5" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-weight="500" font-family="var(--font-mono, monospace)">' + footerLabel + '</text>',
      '</svg>'
    );

    return parts.join('');
  }

  window.Portfolio.projectsData = {
    telefonia: {
      'pt-BR': {
        title: 'Telefonia Enterprise — Club Med & Colégios Salta',
        categoryLabel: 'VoIP & Cloud',
        context:
          'Liderança técnica em implantações ponta a ponta de telefonia IP com 3CX para ambientes de alta criticidade, atendendo redes de resorts do Club Med (Trancoso, Rio das Pedras e Lake Paradise) e instituições de ensino dos Colégios Salta. O desafio envolveu padronizar a arquitetura de voz entre múltiplas unidades, garantir conectividade segura com operadoras e manter continuidade operacional em rotinas de atendimento contínuo.',
        stack: [
          '3CX V18 / V20',
          'Call Flow Designer',
          'Debian SBC',
          'FortiGate',
          'SIP Trunk / PSTN',
          'Khomp (KAP 302/320)',
          'Yeastar / Intelbras'
        ],
        results: [
          'Arquitetura de telefonia IP padronizada e escalável entre unidades hoteleiras e educacionais.',
          'Conectividade de borda estruturada com Debian SBC e políticas de segurança em firewalls FortiGate.',
          'Fluxos de atendimento e roteamento otimizados via Call Flow Designer para operação diária.',
          'Maior previsibilidade de manutenção, documentação técnica clara e suporte a ambientes críticos.'
        ],
        architectureSvg: buildArchSvg({
          ariaLabel: 'Fluxo de arquitetura VoIP: SIP Trunk e PSTN seguem para FortiGate e SBC Debian, chegam ao núcleo 3CX V20 e atendem ramais e resorts.',
          accentIndex: 2,
          nodes: [
            { step: '01 • BORDA', title: 'SIP Trunk / PSTN', sub: 'Operadoras &amp; DIDs' },
            { step: '02 • SEGURANÇA', title: 'FortiGate / SBC', sub: 'Debian SBC &amp; NAT' },
            { step: '03 • CORE VOZ', title: '3CX V20', sub: 'Call Flow &amp; Filas' },
            { step: '04 • OPERAÇÃO', title: 'Ramais / Resorts', sub: 'Club Med &amp; Salta' }
          ],
          footerLabel: 'Disponibilidade contínua &amp; roteamento multiunidade'
        })
      },
      en: {
        title: 'Enterprise Telephony — Club Med & Colégios Salta',
        categoryLabel: 'VoIP & Cloud',
        context:
          'Technical leadership in end-to-end 3CX IP telephony deployments for mission-critical environments, serving Club Med resorts (Trancoso, Rio das Pedras, and Lake Paradise) and Colégios Salta educational campuses. The challenge centered on standardizing voice architecture across multiple locations, securing carrier interconnection, and maintaining operational continuity for round-the-clock communications.',
        stack: [
          '3CX V18 / V20',
          'Call Flow Designer',
          'Debian SBC',
          'FortiGate',
          'SIP Trunk / PSTN',
          'Khomp (KAP 302/320)',
          'Yeastar / Intelbras'
        ],
        results: [
          'Standardized and scalable IP telephony architecture across hospitality and education sites.',
          'Edge connectivity structured with Debian SBC and security policies on FortiGate firewalls.',
          'Streamlined call handling and routing workflows built with Call Flow Designer.',
          'Improved maintainability, clearer technical documentation, and reliable support for critical operations.'
        ],
        architectureSvg: buildArchSvg({
          ariaLabel: 'VoIP architecture flow: SIP Trunk and PSTN connect through FortiGate and Debian SBC into the 3CX V20 core, serving extensions and resort sites.',
          accentIndex: 2,
          nodes: [
            { step: '01 • EDGE', title: 'SIP Trunk / PSTN', sub: 'Carriers &amp; DIDs' },
            { step: '02 • SECURITY', title: 'FortiGate / SBC', sub: 'Debian SBC &amp; NAT' },
            { step: '03 • VOICE CORE', title: '3CX V20', sub: 'Call Flow &amp; Queues' },
            { step: '04 • OPERATIONS', title: 'Extensions / Sites', sub: 'Club Med &amp; Salta' }
          ],
          footerLabel: 'Continuous availability &amp; multi-site routing'
        })
      }
    },

    'ia-contato': {
      'pt-BR': {
        title: 'Contato Inteligente & IA — Blip / Make / n8n',
        categoryLabel: 'Automação & IA',
        context:
          'Construção e refinamento de agentes conversacionais — incluindo o assistente MIA na Múltipla TI — e fluxos de triagem automática via WhatsApp para clínicas e empresas. O objetivo foi organizar o primeiro atendimento, reduzir gargalos operacionais no encaminhamento de chamados e integrar canais de mensagens a rotinas internas de CRM e suporte.',
        stack: [
          'Blip',
          'n8n',
          'Make',
          'WhatsApp Business',
          'ManyChat',
          'Webhooks / APIs REST',
          'IA Conversacional'
        ],
        results: [
          'Triagem inicial automatizada com classificação de demanda antes do atendimento humano.',
          'Orquestração flexível entre WhatsApp, plataformas conversacionais e sistemas de registro via n8n e Make.',
          'Padronização da experiência de contato com respostas consistentes e encaminhamento direcionado.',
          'Base modular para evolução contínua de fluxos, prompts e integrações sem reescrever o canal.'
        ],
        architectureSvg: buildArchSvg({
          ariaLabel: 'Fluxo de automação e IA: mensagens do WhatsApp passam pelo Blip e assistente MIA, são orquestradas por n8n e Make e seguem para CRM e triagem.',
          accentIndex: 1,
          nodes: [
            { step: '01 • CANAL', title: 'WhatsApp', sub: 'Entrada de Mensagens' },
            { step: '02 • AGENTE IA', title: 'Blip / MIA', sub: 'Triagem &amp; Contexto' },
            { step: '03 • ORQUESTRAÇÃO', title: 'n8n / Make', sub: 'Webhooks &amp; Regras' },
            { step: '04 • DESTINO', title: 'CRM / Triagem', sub: 'Fila &amp; Atendimento' }
          ],
          footerLabel: 'Retorno automático &amp; escalonamento para equipe humana'
        })
      },
      en: {
        title: 'Intelligent Contact & AI — Blip / Make / n8n',
        categoryLabel: 'Automation & AI',
        context:
          'Design and refinement of conversational agents — including the MIA assistant at Múltipla TI — and automated WhatsApp triage workflows for clinics and businesses. The goal was to structure first-line support, eliminate routing bottlenecks, and connect messaging channels directly to internal CRM and service desk processes.',
        stack: [
          'Blip',
          'n8n',
          'Make',
          'WhatsApp Business',
          'ManyChat',
          'Webhooks / REST APIs',
          'Conversational AI'
        ],
        results: [
          'Automated initial triage classifying incoming requests prior to human handoff.',
          'Flexible orchestration connecting WhatsApp, conversational platforms, and back-office tools via n8n and Make.',
          'Consistent customer experience with standardized responses and accurate team routing.',
          'Modular foundation allowing continuous updates to flows, prompts, and integrations.'
        ],
        architectureSvg: buildArchSvg({
          ariaLabel: 'AI automation flow: WhatsApp messages enter Blip and the MIA assistant, are orchestrated by n8n and Make, and route into CRM and triage queues.',
          accentIndex: 1,
          nodes: [
            { step: '01 • CHANNEL', title: 'WhatsApp', sub: 'Incoming Messages' },
            { step: '02 • AI AGENT', title: 'Blip / MIA', sub: 'Triage &amp; Context' },
            { step: '03 • WORKFLOW', title: 'n8n / Make', sub: 'Webhooks &amp; Rules' },
            { step: '04 • TARGET', title: 'CRM / Triage', sub: 'Queues &amp; Support' }
          ],
          footerLabel: 'Automated replies &amp; seamless human handoff'
        })
      }
    },

    'dashboard-3cx': {
      'pt-BR': {
        title: 'Dashboard de Gestão 3CX',
        categoryLabel: 'Web & Automação',
        context:
          'Desenvolvimento de painel web voltado à administração ágil de múltiplas instâncias 3CX, utilizando Node.js, Express e interface em HTML5/React. O projeto nasceu da necessidade operacional de centralizar o acesso administrativo e automatizar logins com segurança, isolando credenciais em variáveis de ambiente (.env) no backend em vez de expô-las no cliente.',
        stack: [
          'Node.js',
          'Express',
          'React / HTML5',
          'Tailwind CSS',
          'Python (Playwright)',
          'Variáveis .env',
          'REST API'
        ],
        results: [
          'Centralização do gerenciamento operacional de instâncias 3CX em uma interface web única.',
          'Isolamento de credenciais e segredos no backend via arquivo .env, evitando exposição no navegador.',
          'Automação de fluxos repetitivos de login e verificação administrativa.',
          'Separação clara entre camada de apresentação e API para facilitar novas integrações.'
        ],
        architectureSvg: buildArchSvg({
          ariaLabel: 'Fluxo do Dashboard 3CX: interface Browser React comunica com API Express, consulta credenciais isoladas no .env Vault e gerencia instâncias 3CX.',
          accentIndex: 2,
          nodes: [
            { step: '01 • FRONTEND', title: 'Browser React', sub: 'Painel Administrativo' },
            { step: '02 • BACKEND', title: 'API Express', sub: 'Rotas &amp; Automação' },
            { step: '03 • SEGREDOS', title: '.env Vault', sub: 'Credenciais Isoladas' },
            { step: '04 • DESTINO', title: 'Instâncias 3CX', sub: 'Acesso Centralizado' }
          ],
          footerLabel: 'Sessão protegida • sem credenciais no frontend'
        })
      },
      en: {
        title: '3CX Management Dashboard',
        categoryLabel: 'Web & Automation',
        context:
          'Development of a web management panel to streamline administration across multiple 3CX instances using Node.js, Express, and an HTML5/React interface. The project addressed the operational need to centralize administrative access and automate logins securely, isolating credentials inside backend environment variables (.env) rather than exposing them in the browser.',
        stack: [
          'Node.js',
          'Express',
          'React / HTML5',
          'Tailwind CSS',
          'Python (Playwright)',
          '.env Variables',
          'REST API'
        ],
        results: [
          'Centralized operational management of multiple 3CX instances in a single web interface.',
          'Credentials and secrets isolated strictly on the backend via .env configuration.',
          'Automated repetitive login and administrative access workflows.',
          'Clean separation between UI and API layers to support future automation modules.'
        ],
        architectureSvg: buildArchSvg({
          ariaLabel: '3CX Dashboard architecture flow: React browser interface communicates with an Express API backed by an isolated .env vault to manage 3CX instances.',
          accentIndex: 2,
          nodes: [
            { step: '01 • FRONTEND', title: 'Browser React', sub: 'Admin Console' },
            { step: '02 • BACKEND', title: 'API Express', sub: 'Routes &amp; Automation' },
            { step: '03 • SECRETS', title: '.env Vault', sub: 'Isolated Credentials' },
            { step: '04 • TARGET', title: '3CX Instances', sub: 'Central Management' }
          ],
          footerLabel: 'Protected session • zero credentials in browser'
        })
      }
    },

    'lab-fortigate': {
      'pt-BR': {
        title: 'Laboratório de Segurança — FortiGate 60D',
        categoryLabel: 'Redes & Segurança',
        context:
          'Ambiente prático estruturado com appliance FortiGate 60D para validação de cenários reais de rede e segurança da informação. O laboratório explora rotas estáticas, políticas de firewall, diagnóstico e resolução de conflitos de sub-rede WAN/LAN, além da integração com ferramentas de monitoramento e SIEM como Zabbix e Wazuh.',
        stack: [
          'FortiGate 60D',
          'Rotas Estáticas',
          'Políticas de Firewall',
          'OpenVPN',
          'Wazuh SIEM',
          'Zabbix',
          'Wireshark / Nmap'
        ],
        results: [
          'Ambiente isolado e reproduzível para testar políticas de firewall e regras de roteamento antes da produção.',
          'Diagnóstico prático e correção de conflitos de endereçamento e sub-redes entre interfaces WAN e LAN.',
          'Visibilidade aprimorada de eventos de segurança e disponibilidade com integração a Wazuh e Zabbix.',
          'Apoio direto à evolução técnica contínua em segurança de perímetro e preparação CCNA.'
        ],
        architectureSvg: buildArchSvg({
          ariaLabel: 'Fluxo do laboratório de segurança: redes WAN e LAN passam pelo FortiGate 60D, atravessam políticas e rotas estáticas e reportam para Zabbix e Wazuh.',
          accentIndex: 1,
          nodes: [
            { step: '01 • TOPOLOGIA', title: 'WAN / LAN', sub: 'Sub-redes Isoladas' },
            { step: '02 • PERÍMETRO', title: 'FortiGate 60D', sub: 'Gateway &amp; Inspeção' },
            { step: '03 • CONTROLE', title: 'Políticas &amp; Rotas', sub: 'NAT &amp; Regras FW' },
            { step: '04 • VISIBILIDADE', title: 'Zabbix / Wazuh', sub: 'Métricas &amp; SIEM' }
          ],
          footerLabel: 'Telemetria, logs de eventos &amp; diagnóstico WAN/LAN'
        })
      },
      en: {
        title: 'Security Lab — FortiGate 60D',
        categoryLabel: 'Networks & Security',
        context:
          'Hands-on lab environment built around a FortiGate 60D appliance to validate real-world networking and cybersecurity scenarios. The lab covers static routing, firewall policies, troubleshooting and resolving WAN/LAN subnet conflicts, and integration with monitoring and SIEM platforms such as Zabbix and Wazuh.',
        stack: [
          'FortiGate 60D',
          'Static Routing',
          'Firewall Policies',
          'OpenVPN',
          'Wazuh SIEM',
          'Zabbix',
          'Wireshark / Nmap'
        ],
        results: [
          'Isolated, reproducible environment for testing firewall policies and routing rules before production.',
          'Practical troubleshooting and resolution of addressing and subnet conflicts across WAN and LAN interfaces.',
          'Enhanced visibility into availability and security events through Zabbix and Wazuh integration.',
          'Continuous skill building in perimeter security and hands-on preparation aligned with CCNA studies.'
        ],
        architectureSvg: buildArchSvg({
          ariaLabel: 'Security lab architecture flow: WAN and LAN networks pass through the FortiGate 60D, traverse firewall policies and static routes, and feed telemetry to Zabbix and Wazuh.',
          accentIndex: 1,
          nodes: [
            { step: '01 • TOPOLOGY', title: 'WAN / LAN', sub: 'Isolated Subnets' },
            { step: '02 • PERIMETER', title: 'FortiGate 60D', sub: 'Gateway &amp; Inspection' },
            { step: '03 • CONTROL', title: 'Policies &amp; Routes', sub: 'NAT &amp; FW Rules' },
            { step: '04 • VISIBILITY', title: 'Zabbix / Wazuh', sub: 'Metrics &amp; SIEM' }
          ],
          footerLabel: 'Telemetry, event logs &amp; WAN/LAN diagnostics'
        })
      }
    }
  };
})();
