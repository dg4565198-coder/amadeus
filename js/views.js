// ============================================================================
// AMADEUS - Camada de Interface e Módulos Visuais (Views & Interações)
// Login Obrigatório + Aprovação pelo Admin + 3 Modos (Admin, Colaborador, Leitor)
// ============================================================================

const AmadeusViews = {
  authGateTab: 'login', // 'login' | 'cadastro' | 'emergencia'
  viewMode: localStorage.getItem('AMADEUS_VIEW_MODE') || 'auto', // 'auto' | 'mobile' | 'desktop'

  aplicarModoTela() {
    document.body.classList.remove('force-mobile-view', 'force-desktop-view');
    if (this.viewMode === 'mobile') {
      document.body.classList.add('force-mobile-view');
    } else if (this.viewMode === 'desktop') {
      document.body.classList.add('force-desktop-view');
    }
  },

  alterarModoTela(novoModo) {
    this.viewMode = novoModo;
    localStorage.setItem('AMADEUS_VIEW_MODE', novoModo);
    this.aplicarModoTela();
    this.renderApp();
    const label =
      novoModo === 'mobile'
        ? '📱 Visualização Celular ativada!'
        : novoModo === 'desktop'
        ? '💻 Visualização Notebook ativada!'
        : '🔄 Visualização Automática ativada!';
    if (window.AmadeusCore) window.AmadeusCore.toast(label);
  },

  renderApp() {
    this.aplicarModoTela();
    const core = window.AmadeusCore;
    if (core && typeof core.normalizarUsuarios === 'function') {
      core.normalizarUsuarios();
    }
    const headerEl = document.getElementById('app-header');
    const sidebarEl = document.getElementById('app-sidebar');
    const mainEl = document.getElementById('app-main');
    const bottomNavEl = document.getElementById('app-bottom-nav');

    // Bloqueio total antes do login: nada do sistema aparece sem usuário autenticado e aprovado
    if (!core.currentUser) {
      if (headerEl) {
        headerEl.innerHTML = '';
        headerEl.style.display = 'none';
      }
      if (sidebarEl) {
        sidebarEl.innerHTML = '';
        sidebarEl.style.display = 'none';
      }
      if (bottomNavEl) {
        bottomNavEl.innerHTML = '';
        bottomNavEl.style.display = 'none';
      }
      if (mainEl) {
        mainEl.innerHTML = this.viewAuthGate();
      }
      return;
    }

    if (headerEl) headerEl.style.display = '';
    if (sidebarEl) sidebarEl.style.display = '';
    if (bottomNavEl) bottomNavEl.style.display = '';
    this.renderHeader();
    this.renderSidebar();
    this.renderBottomNav();
    this.renderMainContent();
  },

  viewAuthGate() {
    const core = window.AmadeusCore;
    const cfg = core.db.configuracoes || {};
    const aba = this.authGateTab || 'login';
    const fbOn = window.AmadeusCloud && window.AmadeusCloud.config.firebase.enabled;
    const isMob = this.viewMode === 'mobile' || (this.viewMode === 'auto' && window.innerWidth <= 900);

    return `
      <div style="min-height:88vh; display:flex; align-items:center; justify-content:center; padding:0.85rem;">
        <div class="card" style="max-width:520px; width:100%; margin:0; padding:${isMob ? '1.35rem 1.1rem' : '2rem'}; border-top:6px solid var(--green-700); box-shadow:0 20px 45px rgba(15,23,42,0.16);">
          <div style="display:flex; justify-content:center; margin-bottom:0.85rem;">
            <div style="display:inline-flex; background:var(--slate-100); padding:0.2rem; border-radius:999px; border:1px solid var(--slate-200); gap:0.2rem;">
              <button type="button" class="btn btn-sm ${!isMob ? 'btn-primary' : 'btn-secondary'}" style="border-radius:999px; padding:0.25rem 0.7rem; font-size:0.74rem;"
                onclick="AmadeusViews.alterarModoTela('desktop')">
                💻 Versão Notebook
              </button>
              <button type="button" class="btn btn-sm ${isMob ? 'btn-primary' : 'btn-secondary'}" style="border-radius:999px; padding:0.25rem 0.7rem; font-size:0.74rem;"
                onclick="AmadeusViews.alterarModoTela('mobile')">
                📱 Versão Celular
              </button>
            </div>
          </div>

          <div style="text-align:center; margin-bottom:1.25rem;">
            <img src="${cfg.logoUrl || 'assets/logo-amadeus.png'}" alt="Logo AMADEUS" onerror="this.src='assets/logo-amadeus.png'"
              style="width:${isMob ? '96px' : '118px'}; height:${isMob ? '96px' : '118px'}; object-fit:contain; border-radius:20px; background:#fff; padding:6px; box-shadow:0 6px 18px rgba(0,0,0,0.12); margin-bottom:0.65rem;" />
            <h1 style="font-size:${isMob ? '1.4rem' : '1.65rem'}; font-weight:900; color:var(--green-900); margin:0;">${cfg.nomeSistema || 'AMADEUS'}</h1>
            <div style="font-size:0.84rem; font-weight:700; color:var(--green-700); margin-top:0.2rem;">
              ${cfg.subtitulo || 'Ambiente de Aprendizado e Desenvolvimento em SIPA na Bahia'}
            </div>
            <div style="font-size:0.75rem; color:var(--slate-500); margin-top:0.2rem;">
              Acesso Restrito · Identifique-se ou solicite autorização ao Administrador
            </div>
          </div>

          <!-- Abas da Tela de Entrada -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; background:var(--slate-100); padding:0.35rem; border-radius:10px; margin-bottom:1.25rem;">
            <button type="button" class="btn ${aba === 'login' ? 'btn-primary' : 'btn-secondary'}" style="justify-content:center;"
              onclick="AmadeusViews.authGateTab='login'; AmadeusViews.renderApp();">
              🔑 Entrar no Sistema
            </button>
            <button type="button" class="btn ${aba === 'cadastro' ? 'btn-primary' : 'btn-secondary'}" style="justify-content:center;"
              onclick="AmadeusViews.authGateTab='cadastro'; AmadeusViews.renderApp();">
              📝 Solicitar Acesso
            </button>
          </div>

          ${
            aba === 'login'
              ? `
            <form onsubmit="AmadeusViews.submeterLoginGate(event)">
              <div class="form-group" style="margin-bottom:0.85rem;">
                <label>Usuário ou E-mail *</label>
                <input type="text" id="gate-user" class="form-control" placeholder="Digite seu login ou e-mail..." required autofocus />
              </div>
              <div class="form-group" style="margin-bottom:1rem;">
                <label>Senha *</label>
                <input type="password" id="gate-pass" class="form-control" placeholder="Digite sua senha..." required />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; padding:0.75rem; font-size:0.95rem;">
                🔓 Acessar o AMADEUS
              </button>
            </form>

            <div style="margin-top:1.15rem; padding-top:1rem; border-top:1px solid var(--slate-200); font-size:0.78rem; color:var(--slate-600);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                <span>🔥 Banco em Nuvem: <strong>${fbOn ? 'Firebase Conectado' : 'Local'}</strong></span>
                <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusCloud.pullFromFirebase(false)">
                  🔄 Sincronizar Cadastros da Nuvem
                </button>
              </div>
              <div style="margin-top:0.75rem; background:var(--green-50); padding:0.75rem; border-radius:8px; border:1px solid var(--green-200);">
                <div style="font-size:0.8rem; font-weight:800; color:var(--green-900); margin-bottom:0.4rem;">
                  🔑 Contas Rápidas Autorizadas (Clique para preencher):
                </div>
                <div style="display:flex; flex-direction:column; gap:0.35rem;">
                  <button type="button" class="btn btn-sm btn-secondary" style="background:#fff; justify-content:space-between; font-size:0.76rem; border:1px solid var(--slate-300);"
                    onclick="document.getElementById('gate-user').value='charles'; document.getElementById('gate-pass').value='123'; AmadeusCore.toast('Preenchido: Professor Charles');">
                    <span>👨‍🏫 <strong>Professor Charles Leonel</strong> (Admin)</span>
                    <span style="color:var(--slate-500);">charles / 123</span>
                  </button>
                  <button type="button" class="btn btn-sm btn-secondary" style="background:#fff; justify-content:space-between; font-size:0.76rem; border:1px solid var(--slate-300);"
                    onclick="document.getElementById('gate-user').value='admin'; document.getElementById('gate-pass').value='123'; AmadeusCore.toast('Preenchido: Guilherme Admin');">
                    <span>👑 <strong>Guilherme Dias Pereira</strong> (Admin)</span>
                    <span style="color:var(--slate-500);">admin / 123</span>
                  </button>
                </div>
              </div>

              <div style="margin-top:0.75rem; background:var(--slate-50); padding:0.65rem; border-radius:8px; border:1px solid var(--slate-200);">
                <strong>Perfis de Acesso do Sistema:</strong><br/>
                • <strong>👑 Admin:</strong> Controle total (criar, editar, excluir registros e aprovar usuários)<br/>
                • <strong>🛠️ Colaborador:</strong> Consulta painéis, exporta PDFs e cadastra novos lançamentos<br/>
                • <strong>👁️ Leitor:</strong> Somente leitura de dados, gráficos e exportação de relatórios
              </div>
              <div style="margin-top:0.6rem; text-align:center;">
                <a href="javascript:void(0)" onclick="AmadeusViews.authGateTab='emergencia'; AmadeusViews.renderApp();" style="color:var(--green-800); font-weight:700; text-decoration:none;">
                  🛠️ Recuperação de Administrador de Emergência
                </a>
              </div>
            </div>
          `
              : aba === 'cadastro'
              ? `
            <div class="alert-banner alert-info" style="font-size:0.8rem; margin-bottom:1rem;">
              <div>🛡️</div>
              <div>
                <strong>Solicitação de Cadastro mediante Autorização:</strong><br/>
                Preencha seus dados abaixo. Seu pedido ficará <strong>Pendente</strong> até que o Administrador autorize sua entrada e defina seu modo (<em>Leitor</em>, <em>Colaborador</em> ou <em>Admin</em>).
              </div>
            </div>

            <form onsubmit="AmadeusViews.submeterSolicitacaoCadastro(event)">
              <div class="form-group" style="margin-bottom:0.75rem;">
                <label>Nome Completo *</label>
                <input type="text" id="cad-nome" class="form-control" placeholder="Ex.: Maria Silva" required />
              </div>
              <div class="form-grid">
                <div class="form-group">
                  <label>Nome de Usuário (Login) *</label>
                  <input type="text" id="cad-login" class="form-control" placeholder="Ex.: mariasilva" required />
                </div>
                <div class="form-group">
                  <label>E-mail *</label>
                  <input type="email" id="cad-email" class="form-control" placeholder="maria@email.com" required />
                </div>
              </div>
              <div class="form-grid">
                <div class="form-group">
                  <label>Crie uma Senha *</label>
                  <input type="password" id="cad-senha" class="form-control" placeholder="Mínimo 4 caracteres" required />
                </div>
                <div class="form-group">
                  <label>Cargo / Vínculo / Setor *</label>
                  <input type="text" id="cad-cargo" class="form-control" placeholder="Ex.: Estudante, Técnico, Visitante..." required />
                </div>
              </div>
              <div class="form-group" style="margin-bottom:1rem;">
                <label>Perfil Solicitado (Sujeito à aprovação do Admin) *</label>
                <select id="cad-modo" class="form-control">
                  <option value="leitor">👁️ Leitor (Visualizar painéis, gráficos e baixar PDFs)</option>
                  <option value="colaborador">🛠️ Colaborador (Visualizar + Cadastrar chuvas, pesagens e atividades)</option>
                </select>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; padding:0.75rem;">
                📨 Enviar Solicitação para o Administrador
              </button>
            </form>
          `
              : `
            <div class="alert-banner alert-warning" style="font-size:0.8rem; margin-bottom:1rem;">
              <div>🔑</div>
              <div>
                <strong>Restauração de Administrador:</strong> Insira a chave mestra do projeto AMADEUS para entrar imediatamente como Administrador.
              </div>
            </div>
            <div class="form-group" style="margin-bottom:1rem;">
              <label>Chave Mestra de Segurança</label>
              <input type="password" id="gate-rec-key" class="form-control" placeholder="Digite a chave mestra..." />
            </div>
            <div style="display:flex; gap:0.5rem;">
              <button type="button" class="btn btn-secondary" style="flex:1; justify-content:center;" onclick="AmadeusViews.authGateTab='login'; AmadeusViews.renderApp();">
                Voltar
              </button>
              <button type="button" class="btn btn-primary" style="flex:2; justify-content:center;"
                onclick="AmadeusCore.restaurarAcessoAdminEmergencia(document.getElementById('gate-rec-key').value)">
                🛠️ Restaurar e Entrar como Admin
              </button>
            </div>
          `
          }
        </div>
      </div>
    `;
  },

  async submeterLoginGate(e) {
    e.preventDefault();
    const uInput = document.getElementById('gate-user');
    const pInput = document.getElementById('gate-pass');
    const u = uInput ? uInput.value : '';
    const p = pInput ? pInput.value : '';
    await window.AmadeusCore.login(u, p);
  },

  async submeterSolicitacaoCadastro(e) {
    e.preventDefault();
    const ok = await window.AmadeusCore.solicitarCadastro({
      nome: document.getElementById('cad-nome').value,
      login: document.getElementById('cad-login').value,
      email: document.getElementById('cad-email').value,
      senha: document.getElementById('cad-senha').value,
      cargo: document.getElementById('cad-cargo').value,
      modoSolicitado: document.getElementById('cad-modo').value
    });
    if (ok) {
      this.authGateTab = 'login';
      this.renderApp();
    }
  },

  renderHeader() {
    const el = document.getElementById('app-header');
    if (!el) return;
    const core = window.AmadeusCore;
    const cfg = core.db.configuracoes;
    const u = core.currentUser;
    if (!u) return;
    const fbOn = window.AmadeusCloud && window.AmadeusCloud.config.firebase.enabled;
    const pendentes = core.db.usuarios.filter((x) => x.statusAcesso === 'pendente').length;
    const isMobActive = this.viewMode === 'mobile' || (this.viewMode === 'auto' && window.innerWidth <= 900);
    const isStandalone = (typeof window !== 'undefined' && (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true));

    el.innerHTML = `
      <div class="brand-area" onclick="AmadeusViews.navegar('dashboard')" title="Ir para o Painel Geral">
        <img src="${cfg.logoUrl || 'assets/logo-amadeus.png'}" alt="Logo AMADEUS" class="brand-logo" onerror="this.src='assets/logo-amadeus.png'" />
        <div style="display:flex; flex-direction:column; min-width:0;">
          <div class="brand-title" style="display:flex; align-items:center; gap:0.4rem; white-space:nowrap;">
            ${cfg.nomeSistema}
            <span class="role-badge ${core.isAdmin() ? 'role-admin' : 'role-comum'}" style="font-size:0.68rem; padding:0.12rem 0.45rem;">
              ${core.getRoleLabel(u.perfil)}
            </span>
            <span class="status-dot ${core.isOnline ? '' : 'offline'}" style="width:8px; height:8px;" title="${core.isOnline ? 'Online' + (fbOn ? ' (Firebase)' : '') : 'Modo Offline'}"></span>
          </div>
          <div class="brand-subtitle">${cfg.subtitulo || cfg.nomeExpandido}</div>
        </div>
      </div>

      <div class="header-actions">
        ${
          core.isAdmin() && pendentes > 0
            ? `
          <button class="btn btn-sm btn-amber" onclick="AmadeusViews.navegar('admin')" title="Solicitações de acesso pendentes" style="padding:0.25rem 0.55rem; font-size:0.75rem;">
            🔔 ${pendentes}
          </button>
        `
            : ''
        }

        <button type="button" class="header-profile-btn" id="header-profile-toggle" onclick="AmadeusViews.toggleUserMenu(event)" title="Opções de Usuário e Sistema">
          <span>👤 ${u.nome.split(' ')[0]}</span>
          <span style="font-size:0.65rem; opacity:0.85;">▼</span>
        </button>

        <!-- Menu Flutuante de Perfil (PopOver) -->
        <div class="header-user-popover" id="header-user-popover" style="display:none;" onclick="event.stopPropagation()">
          <div style="padding:0.35rem 0.45rem 0.65rem; border-bottom:1px solid #e2e8f0; margin-bottom:0.45rem;">
            <div style="font-size:0.88rem; font-weight:800; color:#0f172a; line-height:1.2;">${u.nome}</div>
            <div style="font-size:0.72rem; color:#64748b; margin-top:0.25rem;">
              <span class="role-badge ${core.isAdmin() ? 'role-admin' : 'role-comum'}" style="font-size:0.65rem; padding:0.1rem 0.4rem;">
                ${core.getRoleLabel(u.perfil)}
              </span>
              ${u.cargo ? ` · ${u.cargo}` : ''}
            </div>
            <div style="font-size:0.7rem; color:${core.isOnline ? '#15803d' : '#94a3b8'}; margin-top:0.35rem; display:flex; align-items:center; gap:0.3rem;">
              <span class="status-dot ${core.isOnline ? '' : 'offline'}"></span>
              ${core.isOnline ? '🟢 Online' + (fbOn ? ' · Nuvem Firebase Ativa' : ' · Armazenamento Local') : '⚪ Modo Offline'}
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:0.2rem;">
            <button type="button" class="popover-item" onclick="AmadeusViews.alterarModoTela('${isMobActive ? 'desktop' : 'mobile'}'); AmadeusViews.fecharUserMenu();">
              ${isMobActive ? '💻 Alternar para Modo Notebook' : '📱 Alternar para Modo Celular'}
            </button>

            ${
              !isStandalone
                ? `
              <button type="button" class="popover-item" onclick="AmadeusCore.instalarPWA(); AmadeusViews.fecharUserMenu();">
                📲 Instalar no Celular / Computador
              </button>
            `
                : ''
            }

            <div style="height:1px; background:#e2e8f0; margin:0.3rem 0;"></div>

            <button type="button" class="popover-item danger" onclick="AmadeusViews.fecharUserMenu(); AmadeusCore.logout();">
              🚪 Encerrar Sessão
            </button>
          </div>
        </div>
      </div>
    `;
  },

  toggleUserMenu(event) {
    if (event) event.stopPropagation();
    const pop = document.getElementById('header-user-popover');
    if (!pop) return;
    const isVis = pop.style.display !== 'none';
    pop.style.display = isVis ? 'none' : 'block';
  },

  fecharUserMenu() {
    const pop = document.getElementById('header-user-popover');
    if (pop) pop.style.display = 'none';
  },

  getMenuModules() {
    const core = window.AmadeusCore;
    const db = core.db;
    const notasVisiveis = core.getVisibleNotesForCurrentUser();
    const pendentes = db.usuarios.filter((x) => x.statusAcesso === 'pendente').length;
    const totalSipa =
      (db.sipa && Array.isArray(db.sipa.plantios) ? db.sipa.plantios.length : 0) +
      (db.sipa && Array.isArray(db.sipa.avaliacoes) ? db.sipa.avaliacoes.length : 0);

    return [
      { id: 'dashboard', icone: '📊', label: 'Painel Geral', badge: '' },
      { id: 'sipa', icone: '🌱', label: 'SIPA', badge: totalSipa || 'SPD' },
      { id: 'pluviometria', icone: '🌧️', label: 'Pluviometria 25/26', badge: db.chuvas.length },
      { id: 'atividades', icone: '🚜', label: 'Atividades Rurais', badge: db.atividades.length },
      { id: 'agendamento', icone: '📅', label: 'Agendamento & Calc', badge: db.agendamentos.length },
      { id: 'pessoas', icone: '👥', label: 'Pessoas & Biometria', badge: db.pessoas.length },
      { id: 'animais', icone: '🐄', label: 'Animais', badge: db.animais.length },
      { id: 'anotacoes', icone: '📝', label: 'Anotações Privadas', badge: notasVisiveis.length },
      { id: 'producao', icone: '🌾', label: 'Produção & Estoque', badge: db.producaoEstoqueFinanceiro.estoque.length },
      { id: 'relatorios', icone: '📑', label: 'Relatórios & PDFs', badge: 'PDF' },
      { id: 'portal', icone: '🏛️', label: 'Portal Institucional', badge: db.publicacoesPortal.length },
      { id: 'admin', icone: '⚙️', label: 'Admin, Acessos & Nuvem', badge: core.isAdmin() ? (pendentes > 0 ? `🔔 ${pendentes}` : 'Admin') : '🔒' }
    ];
  },

  renderSidebar() {
    const el = document.getElementById('app-sidebar');
    if (!el) return;
    const core = window.AmadeusCore;
    const itens = this.getMenuModules();

    el.innerHTML = `
      <div class="nav-section-label">Módulos AMADEUS</div>
      ${itens
        .map(
          (item) => `
        <button class="nav-btn ${core.activeTab === item.id ? 'active' : ''}" onclick="AmadeusViews.navegar('${item.id}')">
          <span>${item.icone}</span>
          <span>${item.label}</span>
          ${item.badge !== '' ? `<span class="nav-badge">${item.badge}</span>` : ''}
        </button>
      `
        )
        .join('')}
    `;
  },

  renderBottomNav() {
    const el = document.getElementById('app-bottom-nav');
    if (!el) return;
    const core = window.AmadeusCore;
    if (!core.currentUser) {
      el.innerHTML = '';
      return;
    }
    const atv = core.activeTab;
    const Principais = [
      { id: 'dashboard', icone: '📊', label: 'Painel' },
      { id: 'sipa', icone: '🌱', label: 'SIPA' },
      { id: 'pluviometria', icone: '🌧️', label: 'Chuvas' },
      { id: 'atividades', icone: '🚜', label: 'Atividades' }
    ];

    el.innerHTML = `
      ${Principais.map(
        (item) => `
        <button type="button" class="mobile-bottom-btn ${atv === item.id ? 'active' : ''}" onclick="AmadeusViews.navegar('${item.id}')">
          <span class="mb-icon">${item.icone}</span>
          <span>${item.label}</span>
        </button>
      `
      ).join('')}
      <button type="button" class="mobile-bottom-btn ${!Principais.some((p) => p.id === atv) ? 'active' : ''}" onclick="AmadeusViews.abrirMenuMobileModulos()">
        <span class="mb-icon">☰</span>
        <span>Módulos</span>
      </button>
    `;
  },

  abrirMenuMobileModulos() {
    const core = window.AmadeusCore;
    const itens = this.getMenuModules();
    this.abrirModalGenerico(
      '📱 Módulos do AMADEUS',
      `
        <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:0.65rem;">
          ${itens
            .map(
              (item) => `
            <button type="button" class="btn ${core.activeTab === item.id ? 'btn-primary' : 'btn-secondary'}"
              style="flex-direction:column; padding:0.95rem 0.6rem; gap:0.35rem; height:auto; text-align:center; border-radius:12px;"
              onclick="AmadeusViews.fecharModal(); AmadeusViews.navegar('${item.id}');">
              <span style="font-size:1.6rem; line-height:1;">${item.icone}</span>
              <span style="font-size:0.84rem; font-weight:700; line-height:1.2;">${item.label}</span>
              ${item.badge !== '' ? `<span style="font-size:0.72rem; opacity:0.85;">(${item.badge})</span>` : ''}
            </button>
          `
            )
            .join('')}
        </div>
      `,
      'modal-modulos-mobile'
    );
  },

  navegar(tabId) {
    window.AmadeusCore.activeTab = tabId;
    this.renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  renderMainContent() {
    const el = document.getElementById('app-main');
    if (!el) return;
    const tab = window.AmadeusCore.activeTab;

    switch (tab) {
      case 'dashboard':
        el.innerHTML = this.viewDashboard();
        break;
      case 'sipa':
        el.innerHTML = this.viewSipa();
        break;
      case 'pluviometria':
        el.innerHTML = this.viewPluviometria();
        break;
      case 'atividades':
        el.innerHTML = this.viewAtividades();
        break;
      case 'agendamento':
        el.innerHTML = this.viewAgendamento();
        break;
      case 'pessoas':
        el.innerHTML = this.viewPessoas();
        break;
      case 'animais':
        el.innerHTML = this.viewAnimais();
        break;
      case 'anotacoes':
        el.innerHTML = this.viewAnotacoes();
        break;
      case 'producao':
        el.innerHTML = this.viewProducaoEstoqueFinanceiro();
        break;
      case 'relatorios':
        el.innerHTML = this.viewRelatorios();
        break;
      case 'portal':
        el.innerHTML = this.viewPortalInstitucional();
        break;
      case 'admin':
        el.innerHTML = this.viewAdministracao();
        break;
      default:
        el.innerHTML = this.viewDashboard();
    }
  },

  // ==========================================================================
  // 1. PAINEL EXECUTIVO (DASHBOARD)
  // ==========================================================================
  viewDashboard() {
    const core = window.AmadeusCore;
    const db = core.db;
    const u = core.currentUser || { nome: 'Usuário' };
    const ch2025 = db.chuvas.filter((c) => c.data.startsWith('2025'));
    const ch2026 = db.chuvas.filter((c) => c.data.startsWith('2026'));
    const mm2025 = ch2025.reduce((s, r) => s + Number(r.mm), 0);
    const mm2026 = ch2026.reduce((s, r) => s + Number(r.mm), 0);

    const gmds = db.animais.map((a) => core.calcularMetricasAnimal(a).gmdGlobal);
    const gmdMedioRebanho = gmds.length ? gmds.reduce((s, v) => s + v, 0) / gmds.length : 0;

    const plantiosSipa = db.sipa?.plantios || [];
    const areaTotalHa = plantiosSipa.reduce((s, p) => s + (Number(p.areaHa) || 0), 0);

    const pendentes = db.usuarios.filter((u) => u.statusAcesso === 'pendente');

    return `
      <!-- Alerta Discreto de Usuários Pendentes (Somente Admin) -->
      ${
        core.isAdmin() && pendentes.length > 0
          ? `
        <div class="alert-banner alert-warning" style="justify-content:space-between; align-items:center; flex-wrap:wrap; margin-bottom:1rem; padding:0.75rem 1rem;">
          <div style="display:flex; gap:0.6rem; align-items:center;">
            <span style="font-size:1.2rem;">🔔</span>
            <div style="font-size:0.86rem;">
              <strong>${pendentes.length} solicitação(ões) pendente(s):</strong> ${pendentes.map((p) => p.nome).join(', ')}
            </div>
          </div>
          <button class="btn btn-sm btn-primary" onclick="AmadeusViews.navegar('admin')">
            Revisar Acessos
          </button>
        </div>
      `
          : ''
      }

      <!-- KPIs Principais em Visual Limpo e Elegante -->
      <div class="kpi-grid">
        <div class="kpi-card blue" onclick="AmadeusViews.navegar('pluviometria')" style="cursor:pointer;" title="Ver histórico de chuvas completo">
          <div class="kpi-label">🌧️ Chuva 2026</div>
          <div class="kpi-value" style="color:#0284c7;">${mm2026.toFixed(1)} mm</div>
          <div class="kpi-sub">Total 2025/26: <strong>${(mm2025 + mm2026).toFixed(0)} mm</strong> (${db.chuvas.length} leituras)</div>
        </div>

        <div class="kpi-card" onclick="AmadeusViews.navegar('animais')" style="cursor:pointer;" title="Ver rebanho e lotes">
          <div class="kpi-label">🐄 GMD Médio Rebanho</div>
          <div class="kpi-value" style="color:${gmdMedioRebanho >= 0 ? '#15803d' : '#d97706'};">${gmdMedioRebanho >= 0 ? '+' : ''}${gmdMedioRebanho.toFixed(3)} kg/d</div>
          <div class="kpi-sub">${db.animais.length} animais · ${db.lotesPasto?.length || 2} lotes monitorados</div>
        </div>

        <div class="kpi-card" onclick="AmadeusViews.navegar('sipa')" style="cursor:pointer; border-left-color:#16a34a;" title="Ver módulo SIPA">
          <div class="kpi-label">🌱 Área SIPA (SPD)</div>
          <div class="kpi-value" style="color:#166534;">${areaTotalHa > 0 ? areaTotalHa.toFixed(1) + ' ha' : '1.5 ha'}</div>
          <div class="kpi-sub">${plantiosSipa.length || 1} gleba implantada · Milho + Braquiária</div>
        </div>

        <div class="kpi-card amber" onclick="AmadeusViews.navegar('agendamento')" style="cursor:pointer;" title="Ver agenda de campo">
          <div class="kpi-label">📅 Próximas Atividades</div>
          <div class="kpi-value" style="color:#d97706;">${db.agendamentos.length}</div>
          <div class="kpi-sub">Manejos e avaliações agendadas</div>
        </div>
      </div>

      <!-- Grade de Atalhos Rápidos (Clean Cards) -->
      <div class="quick-shortcuts-grid">
        <div class="shortcut-card" onclick="AmadeusViews.navegar('sipa')">
          <div class="shortcut-icon" style="background:#dcfce7; color:#15803d;">🌱</div>
          <div class="shortcut-info">
            <span class="shortcut-title">Módulo SIPA</span>
            <span class="shortcut-desc">Plantios, palhada, mapa e milho</span>
          </div>
        </div>

        <div class="shortcut-card" onclick="AmadeusViews.navegar('pluviometria')">
          <div class="shortcut-icon" style="background:#e0f2fe; color:#0284c7;">🌧️</div>
          <div class="shortcut-info">
            <span class="shortcut-title">Pluviometria Oficial</span>
            <span class="shortcut-desc">Leituras diárias 2025 &amp; 2026</span>
          </div>
        </div>

        <div class="shortcut-card" onclick="AmadeusViews.navegar('animais')">
          <div class="shortcut-icon" style="background:#fef3c7; color:#b45309;">🐄</div>
          <div class="shortcut-info">
            <span class="shortcut-title">Animais &amp; Lotes</span>
            <span class="shortcut-desc">GMD, sanidade e rotação de pasto</span>
          </div>
        </div>

        <div class="shortcut-card" onclick="AmadeusViews.navegar('atividades')">
          <div class="shortcut-icon" style="background:#ede9fe; color:#6d28d9;">🚜</div>
          <div class="shortcut-info">
            <span class="shortcut-title">Atividades Rurais</span>
            <span class="shortcut-desc">Histórico operacional da equipe</span>
          </div>
        </div>
      </div>

      <!-- Seção Principal Dividida em 2 Colunas Limpas -->
      <div class="responsive-grid-2">
        <!-- Coluna 1: Próximos Agendamentos -->
        <div class="card" style="margin-bottom:0;">
          <div class="card-header" style="margin-bottom:0.75rem;">
            <div class="card-title" style="font-size:1.02rem;">
              📅 Agenda Operacional de Campo
            </div>
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.navegar('agendamento')" style="font-size:0.78rem;">
              Ver Agenda Completa
            </button>
          </div>

          <div style="display:flex; flex-direction:column; gap:0.65rem;">
            ${
              db.agendamentos.length === 0
                ? `<div class="empty-state-clean" style="padding:1.4rem 1rem; margin:0.25rem 0;">
                    <div class="empty-state-icon" style="width:42px; height:42px; font-size:1.2rem; margin-bottom:0.4rem; background:#ecfdf5; color:#15803d;">✅</div>
                    <div class="empty-state-title" style="font-size:0.88rem;">Tudo em dia no campo</div>
                    <div class="empty-state-sub" style="font-size:0.78rem; margin-bottom:0.6rem;">Nenhum manejo ou compromisso pendente no momento.</div>
                    <button class="btn btn-secondary btn-sm" onclick="AmadeusViews.navegar('agendamento')">➕ Novo Agendamento</button>
                  </div>`
                : db.agendamentos
                    .slice(0, 3)
                    .map(
                      (ag) => `
                  <div style="background:#ffffff; border:1px solid #e2e8f0; border-left:4px solid ${ag.corCartao === 'verde' ? '#16a34a' : '#f59e0b'}; border-radius:10px; padding:0.75rem 0.9rem;">
                    <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.75rem; margin-bottom:0.25rem;">
                      <span style="font-weight:700; color:#475569;">⏰ ${core.formatDateBR(ag.data)} às ${ag.horario}</span>
                      <span class="role-badge" style="background:${ag.corCartao === 'verde' ? '#dcfce7' : '#fef3c7'}; color:${ag.corCartao === 'verde' ? '#15803d' : '#92400e'}; font-size:0.7rem; font-weight:700;">
                        ${ag.corCartao === 'verde' ? 'Confirmada' : 'Programada'}
                      </span>
                    </div>
                    <div style="font-weight:700; font-size:0.92rem; color:var(--slate-900); margin-bottom:0.2rem;">
                      ${ag.titulo}
                    </div>
                    <div style="font-size:0.78rem; color:var(--slate-500);">
                      📍 ${ag.local} &nbsp;·&nbsp; 👤 ${ag.responsavel}
                    </div>
                  </div>
                `
                    )
                    .join('')
            }
          </div>
        </div>

        <!-- Coluna 2: Síntese Pluviométrica Consolidada -->
        <div class="card" style="margin-bottom:0;">
          <div class="card-header" style="margin-bottom:0.75rem;">
            <div class="card-title" style="font-size:1.02rem;">
              🌧️ Síntese de Chuvas (Área Experimental)
            </div>
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.navegar('pluviometria')" style="font-size:0.78rem;">
              Abrir Gráficos
            </button>
          </div>

          <div class="table-responsive">
            <table class="data-table" style="font-size:0.83rem;">
              <thead>
                <tr>
                  <th>Ano</th>
                  <th>Período</th>
                  <th>Dias</th>
                  <th>Acumulado</th>
                  <th>Pico Diário</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong style="color:#0284c7;">2025</strong></td>
                  <td>Maio a Dezembro</td>
                  <td>${ch2025.length} dias</td>
                  <td><strong>${mm2025.toFixed(1)} mm</strong></td>
                  <td>86,0 mm</td>
                </tr>
                <tr>
                  <td><strong style="color:#15803d;">2026</strong></td>
                  <td>Janeiro a Agosto</td>
                  <td>${ch2026.length} dias</td>
                  <td><strong>${mm2026.toFixed(1)} mm</strong></td>
                  <td>150,0 mm</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style="margin-top:0.75rem; background:#f8fafc; border-radius:8px; padding:0.6rem 0.85rem; font-size:0.78rem; color:var(--slate-600); display:flex; justify-content:space-between; align-items:center;">
            <span>💧 Total consolidado no campus: <strong>${(mm2025 + mm2026).toFixed(1)} mm</strong></span>
            <span style="font-weight:700; color:#15803d;">${db.chuvas.length} medições</span>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // 2. CONTROLE PLUVIOMÉTRICO E HISTÓRICO DE CHUVAS (Seção 6)
  // ==========================================================================
  viewPluviometria() {
    const core = window.AmadeusCore;
    const isAdmin = core.isAdmin();
    const canCreate = core.canCreate();
    const f = core.pluvFilters;
    if (!['combo', 'linha', 'mensal', 'comparativo', 'pluviometros'].includes(f.modoGrafico)) {
      f.modoGrafico = 'combo';
    }
    const registros = core.getFilteredRainfall();
    const resumo = core.calcularResumoPluviometrico(registros);
    const pluviometrosUnicos = Array.from(new Set(core.db.chuvas.map((c) => c.pluviometro)));
    const isFullscreen = core.chartFullscreenId === 'pluv-chart';

    // A barra amarela de aviso metodológico de 2025 SÓ aparece quando a pessoa seleciona 2025 ou compara 2025 e 2026
    const mostrarAviso2025 = f.ano === '2025' || f.ano === 'todos' || f.modoGrafico === 'comparativo';
    const st = resumo.statusHidrico;

    return `
      ${
        mostrarAviso2025
          ? `
      <div class="alert-banner alert-warning">
        <div>⚠️</div>
        <div>
          <strong>Limitação de Dados e Nota Metodológica (Início de 2025):</strong>
          Houve uma lacuna de registros identificada entre <strong>janeiro e abril de 2025</strong> (as medições importadas de 2025 iniciam em <strong>06/05/2025</strong>).
          No AMADEUS, <strong>ausência de registro nunca é interpretada como chuva igual a zero (0 mm)</strong>. Dias secos efetivamente lidos constam explicitamente com <code>0 mm</code>.
        </div>
      </div>
      `
          : ''
      }

      <!-- Cabeçalho Clean Pluviometria -->
      <div class="page-header-clean">
        <div>
          <div class="page-title">
            🌧️ Pluviometria &amp; Apoio à Decisão
            <span class="role-badge role-comum" style="font-size:0.72rem; font-weight:700;">Área IF Baiano</span>
          </div>
          <div class="page-subtitle">
            Série histórica 2025/2026 · Leituras diárias, curva acumulada e balanço hídrico para o manejo SIPA
          </div>
        </div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
          ${
            canCreate
              ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalChuva()" style="font-size:0.8rem;">➕ Registrar Chuva</button>`
              : `<span class="status-pill">👁️ Leitor</span>`
          }
          <button class="btn btn-sm btn-secondary" onclick="AmadeusCore.exportarCSVPluviometria()" style="font-size:0.8rem;">📥 CSV</button>
          <button class="btn btn-sm btn-secondary" onclick="AmadeusCore.exportarRelatorioPluviometricoPDF()" style="font-size:0.8rem;">📄 PDF</button>
          ${
            isAdmin
              ? `
            <label class="btn btn-sm btn-secondary" style="margin:0; font-size:0.8rem;">
              📤 Importar CSV
              <input type="file" accept=".csv,.txt" style="display:none;" onchange="AmadeusViews.importarArquivoCSVChuva(this.files[0])" />
            </label>
          `
              : ''
          }
        </div>
      </div>

      <div class="card">

        <!-- Barra de Filtros -->
        <div class="form-grid" style="background:var(--slate-50); padding:0.9rem; border-radius:var(--radius-md); border:1px solid var(--slate-200);">
          <div class="form-group">
            <label>Filtrar por Ano</label>
            <select class="form-control" onchange="AmadeusViews.setPluvFilter('ano', this.value)">
              <option value="2026" ${f.ano === '2026' ? 'selected' : ''}>2026 (Janeiro a Agosto)</option>
              <option value="2025" ${f.ano === '2025' ? 'selected' : ''}>2025 (Maio a Dezembro)</option>
              <option value="todos" ${f.ano === 'todos' ? 'selected' : ''}>Comparar 2025 e 2026 (Todos)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Filtrar por Mês</label>
            <select class="form-control" onchange="AmadeusViews.setPluvFilter('mes', this.value)">
              <option value="todos" ${f.mes === 'todos' ? 'selected' : ''}>Todos os meses</option>
              <option value="01" ${f.mes === '01' ? 'selected' : ''}>01 - Janeiro</option>
              <option value="02" ${f.mes === '02' ? 'selected' : ''}>02 - Fevereiro</option>
              <option value="03" ${f.mes === '03' ? 'selected' : ''}>03 - Março</option>
              <option value="04" ${f.mes === '04' ? 'selected' : ''}>04 - Abril</option>
              <option value="05" ${f.mes === '05' ? 'selected' : ''}>05 - Maio</option>
              <option value="06" ${f.mes === '06' ? 'selected' : ''}>06 - Junho</option>
              <option value="07" ${f.mes === '07' ? 'selected' : ''}>07 - Julho</option>
              <option value="08" ${f.mes === '08' ? 'selected' : ''}>08 - Agosto</option>
              <option value="09" ${f.mes === '09' ? 'selected' : ''}>09 - Setembro</option>
              <option value="10" ${f.mes === '10' ? 'selected' : ''}>10 - Outubro</option>
              <option value="11" ${f.mes === '11' ? 'selected' : ''}>11 - Novembro</option>
              <option value="12" ${f.mes === '12' ? 'selected' : ''}>12 - Dezembro</option>
            </select>
          </div>
          <div class="form-group">
            <label>Pluviômetro / Ponto</label>
            <select class="form-control" onchange="AmadeusViews.setPluvFilter('pluviometro', this.value)">
              <option value="todos" ${f.pluviometro === 'todos' ? 'selected' : ''}>Todos os Pluviômetros</option>
              ${pluviometrosUnicos
                .map((p) => `<option value="${p}" ${f.pluviometro === p ? 'selected' : ''}>${p}</option>`)
                .join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Pesquisar (Data, Responsável, Local)</label>
            <input type="text" class="form-control" placeholder="Ex.: Felipe Zeca, Alisson, 2026-03..."
              value="${f.busca}" oninput="AmadeusViews.setPluvFilter('busca', this.value)" />
          </div>
          <div class="form-group" style="justify-content:flex-end;">
            <label>Atalhos de Período</label>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              <button class="btn btn-sm ${f.ultimos7Dias ? 'btn-primary' : 'btn-secondary'}"
                onclick="AmadeusViews.setPluvFilter('ultimos7Dias', ${!f.ultimos7Dias})">
                🗓️ Últimos 7 Dias
              </button>
              <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.limparFiltrosPluv()">
                🔄 Padrão (2026)
              </button>
            </div>
          </div>
        </div>

        <!-- KPIs Principais e Indicadores de Tomada de Decisão -->
        <div class="kpi-grid">
          <div class="kpi-card blue">
            <div class="kpi-label">Acumulado no Período</div>
            <div class="kpi-value">${resumo.acumuladoMm.toFixed(1)} mm</div>
            <div class="kpi-sub">Últimos 30d: <strong>${resumo.acum30d.toFixed(1)} mm</strong> · 15d: <strong>${resumo.acum15d.toFixed(1)} mm</strong></div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Média por Dia Chuvoso</div>
            <div class="kpi-value">${resumo.mediaNosDiasChuvosos.toFixed(1)} mm</div>
            <div class="kpi-sub">Média geral (com secos): ${resumo.mediaPorDiaRegistrado.toFixed(1)} mm/leitura</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Chuvas Úteis (&ge; 5 mm)</div>
            <div class="kpi-value">${resumo.chuvasUteisCount} eventos</div>
            <div class="kpi-sub">${resumo.chuvasUteisMm.toFixed(1)} mm efetivos p/ solo e pastagem</div>
          </div>
          <div class="kpi-card amber">
            <div class="kpi-label">Regularidade &amp; Veranico</div>
            <div class="kpi-value">${resumo.frequenciaChuvaPct.toFixed(0)}% chuvoso</div>
            <div class="kpi-sub">${resumo.diasComChuva} chuvosos · ${resumo.diasZeroMm} secos (Máx. ${resumo.maiorVeranicoLeituras} leituras s/ chuva útil)</div>
          </div>
          <div class="kpi-card blue">
            <div class="kpi-label">Pico Diário &amp; Intensidade</div>
            <div class="kpi-value">${resumo.maiorChuva ? Number(resumo.maiorChuva.mm).toFixed(1) + ' mm' : '0 mm'}</div>
            <div class="kpi-sub">${resumo.maiorChuva ? core.formatDateBR(resumo.maiorChuva.data) : '—'} · ${resumo.eventosExtremos} evento(s) &ge; 50 mm</div>
          </div>
        </div>

        <!-- Painel Gráfico Moderno de Telemetria Agroclimática -->
        <div class="chart-container ${isFullscreen ? 'fullscreen' : ''}" id="pluv-chart-box"
          style="padding:1.35rem; border-radius:16px; background:linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); border:1px solid #e2e8f0; box-shadow:0 10px 25px -5px rgba(15, 23, 42, 0.06);">
          <div class="card-header" style="margin-bottom:0.85rem; border-bottom:1px solid #e2e8f0; padding-bottom:0.85rem;">
            <div>
              <div style="display:inline-flex; align-items:center; gap:0.4rem; background:#dcfce7; color:#166534; padding:0.2rem 0.65rem; border-radius:999px; font-size:0.7rem; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:0.35rem;">
                <span>📡 TELEMETRIA PLUVIOMÉTRICA SIPA</span>
                <span>•</span>
                <span>${f.somenteChuvosos ? 'SOMENTE DIAS CHUVOSOS' : 'SÉRIE COMPLETA'}</span>
              </div>
              <div style="font-size:1.28rem; font-weight:800; color:#0f172a; letter-spacing:-0.01em; line-height:1.25;">
                ${
                  f.modoGrafico === 'combo'
                    ? 'Hidrograma Interativo: Precipitação Diária & Curva Acumulada'
                    : f.modoGrafico === 'linha'
                    ? 'Dinâmica Hídrica: Curva Suavizada, Média Móvel (7d) & Zonas de Decisão'
                    : f.modoGrafico === 'mensal'
                    ? 'Balanço Mensal Consolidado & Frequência de Dias Chuvosos'
                    : f.modoGrafico === 'comparativo'
                    ? 'Análise Comparativa Multi-Anual (2025 × 2026)'
                    : 'Distribuição por Pluviômetro / Unidade Experimental'
                }
              </div>
              <div style="font-size:0.8rem; color:#64748b; margin-top:0.2rem;">
                Passe o mouse (ou deslize o dedo no celular) sobre o gráfico para inspecionar cada leitura em tempo real.
              </div>
            </div>

            <div style="display:flex; gap:0.35rem; flex-wrap:wrap; align-items:center;">
              <div style="display:inline-flex; background:#f1f5f9; padding:0.22rem; border-radius:10px; border:1px solid #cbd5e1; gap:0.2rem; flex-wrap:wrap;">
                <button class="btn btn-sm ${f.modoGrafico === 'combo' ? 'btn-primary' : ''}"
                  style="${f.modoGrafico === 'combo' ? 'border-radius:8px;' : 'background:transparent; color:#334155; border:none; border-radius:8px;'}"
                  onclick="AmadeusViews.setPluvFilter('modoGrafico', 'combo')">📊 Hidrograma + Acumulado</button>
                <button class="btn btn-sm ${f.modoGrafico === 'linha' ? 'btn-primary' : ''}"
                  style="${f.modoGrafico === 'linha' ? 'border-radius:8px;' : 'background:transparent; color:#334155; border:none; border-radius:8px;'}"
                  onclick="AmadeusViews.setPluvFilter('modoGrafico', 'linha')">📈 Curva de Linha &amp; Tendência</button>
                <button class="btn btn-sm ${f.modoGrafico === 'mensal' ? 'btn-primary' : ''}"
                  style="${f.modoGrafico === 'mensal' ? 'border-radius:8px;' : 'background:transparent; color:#334155; border:none; border-radius:8px;'}"
                  onclick="AmadeusViews.setPluvFilter('modoGrafico', 'mensal')">📅 Mensal</button>
                <button class="btn btn-sm ${f.modoGrafico === 'comparativo' ? 'btn-primary' : ''}"
                  style="${f.modoGrafico === 'comparativo' ? 'border-radius:8px;' : 'background:transparent; color:#334155; border:none; border-radius:8px;'}"
                  onclick="AmadeusViews.setPluvFilter('modoGrafico', 'comparativo')">⚖️ 2025 × 2026</button>
              </div>

              ${
                f.modoGrafico === 'combo' || f.modoGrafico === 'linha'
                  ? `
                <button class="btn btn-sm ${f.somenteChuvosos ? 'btn-amber' : 'btn-secondary'}"
                  style="border-radius:8px;"
                  onclick="AmadeusViews.setPluvFilter('somenteChuvosos', ${!f.somenteChuvosos})"
                  title="Alternar entre todos os dias monitorados ou apenas os dias em que choveu (> 0 mm)">
                  ${f.somenteChuvosos ? '🌧️ Mostrando Só Dias c/ Chuva' : '🔎 Filtrar Só Dias c/ Chuva'}
                </button>
              `
                  : ''
              }

              <button class="btn btn-sm btn-secondary" style="border-radius:8px;" onclick="AmadeusViews.toggleChartFullscreen('pluv-chart')">
                ${isFullscreen ? '🗗 Sair' : '⛶ Tela cheia'}
              </button>
            </div>
          </div>

          ${this.renderGraficoPluviometrico(registros, resumo)}
        </div>

        <!-- Painel Técnico de Apoio à Tomada de Decisão Agronômica (SIPA) -->
        <div style="background:linear-gradient(145deg, #f8fafc 0%, #f0fdf4 100%); border:1px solid var(--green-200); border-radius:var(--radius-lg); padding:1.15rem; margin-bottom:1.25rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:0.9rem;">
            <div>
              <div style="font-size:0.72rem; font-weight:800; text-transform:uppercase; letter-spacing:0.08em; color:var(--green-800);">
                🧭 INTELIGÊNCIA CLIMÁTICA · APOIO À TOMADA DE DECISÃO NO CAMPO
              </div>
              <div style="font-size:1.05rem; font-weight:800; color:var(--slate-900);">
                Diagnóstico Hídrico e Recomendações de Manejo (SIPA / Pastagem / Solo)
              </div>
            </div>
            <span style="background:${st.bg}; color:${st.cor}; border:1px solid ${st.borda}; padding:0.35rem 0.8rem; border-radius:999px; font-size:0.8rem; font-weight:800;">
              ${st.icone} ${st.titulo}
            </span>
          </div>

          <div class="responsive-grid-2" style="margin-bottom:0;">
            <div style="background:#ffffff; border:1px solid var(--slate-200); border-left:4px solid #0284c7; border-radius:10px; padding:0.85rem;">
              <div style="font-size:0.82rem; font-weight:800; color:#0369a1; margin-bottom:0.3rem;">
                🌱 1. Janela de Adubação, Semeadura e Manejo Cultural
              </div>
              <p style="font-size:0.81rem; color:var(--slate-700); margin-bottom:0.45rem;">
                ${resumo.recomendacaoAdubacao}
              </p>
              <div style="font-size:0.75rem; color:var(--slate-500); display:flex; gap:0.75rem; flex-wrap:wrap;">
                <span>• Chuvas úteis (&ge; 5 mm): <strong>${resumo.chuvasUteisCount} dias</strong></span>
                <span>• Chuvas moderadas (10–30 mm): <strong>${resumo.eventosModerados} dias</strong></span>
              </div>
            </div>

            <div style="background:#ffffff; border:1px solid var(--slate-200); border-left:4px solid #16a34a; border-radius:10px; padding:0.85rem;">
              <div style="font-size:0.82rem; font-weight:800; color:#15803d; margin-bottom:0.3rem;">
                🐄 2. Manejo de Pastagem, Lotação Animal e Conservação do Solo
              </div>
              <p style="font-size:0.81rem; color:var(--slate-700); margin-bottom:0.45rem;">
                ${resumo.recomendacaoPastagem}
              </p>
              <div style="font-size:0.75rem; color:var(--slate-600);">
                🛡️ <strong>Solo &amp; Erosão:</strong> ${resumo.recomendacaoSolo}
              </div>
            </div>
          </div>
        </div>

        <!-- Tabela Histórica de Registros -->
        <div class="card-header" style="margin-top:0.5rem;">
          <div class="card-title">📋 Registros Diários Consultados (${registros.length} medições exibidas)</div>
          <span style="font-size:0.78rem; color:var(--slate-500);">
            ${isAdmin ? '👑 Modo Admin: você pode editar ou excluir qualquer leitura já lançada.' : '🔒 Edição e exclusão de leituras lançadas restritas ao Administrador.'}
          </span>
        </div>
        <div class="table-responsive" style="max-height:480px; overflow-y:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Precipitação</th>
                <th>Acumulado Prog.</th>
                <th>Classificação Agronômica</th>
                <th>Pluviômetro / Local</th>
                <th>Responsável</th>
                <th>Observação</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${resumo.serieDiariaAcumulada
                .slice()
                .reverse()
                .map((r) => {
                  const mm = Number(r.mm) || 0;
                  const classeAgro =
                    mm === 0
                      ? '<span style="color:#64748b; font-size:0.75rem;">☀️ Dia seco (0 mm)</span>'
                      : mm < 5
                      ? '<span style="color:#d97706; font-size:0.75rem; font-weight:600;">🌦️ Leve (&lt; 5 mm)</span>'
                      : mm < 30
                      ? '<span style="color:#15803d; font-size:0.75rem; font-weight:700;">🌱 Chuva Útil (5–30 mm)</span>'
                      : mm < 50
                      ? '<span style="color:#0284c7; font-size:0.75rem; font-weight:700;">🌧️ Forte (30–50 mm)</span>'
                      : '<span style="color:#dc2626; font-size:0.75rem; font-weight:800;">⚠️ Extrema (&ge; 50 mm)</span>';
                  return `
                <tr>
                  <td><strong>${core.formatDateBR(r.data)}</strong></td>
                  <td>
                    <span style="font-weight:800; color:${mm > 0 ? '#0284c7' : '#64748b'};">
                      ${mm.toFixed(1)} mm
                    </span>
                  </td>
                  <td><strong style="color:var(--green-800);">${r.acumulado.toFixed(1)} mm</strong></td>
                  <td>${classeAgro}</td>
                  <td>${r.pluviometro}<br/><span style="font-size:0.72rem; color:var(--slate-500);">${r.local}</span></td>
                  <td>${r.responsavel}</td>
                  <td style="font-size:0.78rem; color:var(--slate-600);">${r.observacao || '—'}</td>
                  <td>
                    <div style="display:flex; gap:0.25rem;">
                      <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.inspecionarDiaChuva('${r.id}')" title="Ver detalhes">🔍</button>
                      ${
                        isAdmin
                          ? `
                        <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalChuva('${r.id}')" title="Editar leitura (Admin)">✏️</button>
                        <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirRegistroChuva('${r.id}')" title="Excluir leitura (Admin)">🗑️</button>
                      `
                          : ''
                      }
                    </div>
                  </td>
                </tr>
              `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  // Gera curva Bezier cúbica suave (monotone-safe) a partir de [{x, y}]
  gerarCurvaSuaveSVG(pts, baseY = null) {
    if (!pts || pts.length === 0) return { path: '', area: '' };
    if (pts.length === 1) {
      const p = pts[0];
      return {
        path: `M ${p.x.toFixed(1)},${p.y.toFixed(1)}`,
        area: baseY !== null ? `M ${p.x.toFixed(1)},${baseY.toFixed(1)} L ${p.x.toFixed(1)},${p.y.toFixed(1)} L ${p.x.toFixed(1)},${baseY.toFixed(1)} Z` : ''
      };
    }
    let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const dx = (p1.x - p0.x) * 0.42;
      const cx1 = p0.x + dx;
      const cy1 = p0.y;
      const cx2 = p1.x - dx;
      const cy2 = p1.y;
      d += ` C ${cx1.toFixed(1)},${cy1.toFixed(1)} ${cx2.toFixed(1)},${cy2.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
    }
    const area =
      baseY !== null
        ? `${d} L ${pts[pts.length - 1].x.toFixed(1)},${baseY.toFixed(1)} L ${pts[0].x.toFixed(1)},${baseY.toFixed(1)} Z`
        : '';
    return { path: d, area };
  },

  destacarPontoPluv(idx) {
    const lista = this._ultimaSerieGraficoPluv;
    if (!lista || !lista[idx]) return;
    const item = lista[idx];
    const core = window.AmadeusCore;

    const elData = document.getElementById('hud-pluv-data');
    const elResp = document.getElementById('hud-pluv-resp');
    const elDia = document.getElementById('hud-pluv-dia');
    const elBadge = document.getElementById('hud-pluv-badge');
    const elAcum = document.getElementById('hud-pluv-acum');
    const elPct = document.getElementById('hud-pluv-pct');
    const elMM7 = document.getElementById('hud-pluv-mm7');
    const elRec = document.getElementById('hud-pluv-rec');

    if (elData) elData.textContent = core.formatDateBR(item.data);
    if (elResp) elResp.textContent = `${item.pluviometro} · Resp.: ${item.responsavel}`;
    if (elDia) elDia.textContent = `${item.mm.toFixed(1)} mm`;
    if (elBadge) {
      if (item.mm === 0) {
        elBadge.textContent = '☀️ Dia Seco (0 mm)';
        elBadge.style.background = '#f1f5f9';
        elBadge.style.color = '#475569';
      } else if (item.mm < 5) {
        elBadge.textContent = '🌦️ Chuva Leve (< 5 mm)';
        elBadge.style.background = '#fef3c7';
        elBadge.style.color = '#b45309';
      } else if (item.mm < 50) {
        elBadge.textContent = '🌱 Chuva Útil (Infiltração Ideal)';
        elBadge.style.background = '#dcfce7';
        elBadge.style.color = '#15803d';
      } else {
        elBadge.textContent = '⚠️ Evento Extremo (>= 50 mm)';
        elBadge.style.background = '#fee2e2';
        elBadge.style.color = '#b91c1c';
      }
    }
    const totalPer = lista[lista.length - 1].acumulado || 1;
    const pct = Math.min(100, (item.acumulado / totalPer) * 100);
    if (elAcum) elAcum.textContent = `${item.acumulado.toFixed(1)} mm`;
    if (elPct) elPct.textContent = `${pct.toFixed(1)}% do volume acumulado no período`;
    if (elMM7) elMM7.textContent = `${item.mediaMovel7.toFixed(1)} mm`;
    if (elRec) {
      elRec.textContent =
        item.mm >= 50
          ? 'Alerta de enxurrada: vistoriar terraços e drenagem'
          : item.mm >= 10
          ? 'Umidade ótima p/ adubação e rebrota do pasto'
          : item.mm >= 5
          ? 'Chuva útil p/ manutenção da umidade superficial'
          : 'Sem recarga hídrica significativa neste dia';
    }

    const line = document.getElementById('pluv-crosshair-line');
    const dotA = document.getElementById('pluv-active-dot-acum');
    const dotD = document.getElementById('pluv-active-dot-dia');
    if (line && item._cx !== undefined) {
      line.setAttribute('x1', item._cx);
      line.setAttribute('x2', item._cx);
      line.style.opacity = '1';
    }
    if (dotA && item._cx !== undefined && item._cyAcum !== undefined) {
      dotA.setAttribute('cx', item._cx);
      dotA.setAttribute('cy', item._cyAcum);
      dotA.style.opacity = '1';
    }
    if (dotD && item._cx !== undefined && item._cyDia !== undefined) {
      dotD.setAttribute('cx', item._cx);
      dotD.setAttribute('cy', item._cyDia);
      dotD.style.opacity = '1';
    }
  },

  renderGraficoPluviometrico(registros, resumo) {
    const core = window.AmadeusCore;
    const f = core.pluvFilters;
    const modo = f.modoGrafico || 'combo';
    const serieCompleta = resumo.serieDiariaAcumulada || [];
    const serie = f.somenteChuvosos ? serieCompleta.filter((d) => d.mm > 0) : serieCompleta;
    this._ultimaSerieGraficoPluv = serie;

    // Barra Interativa de Telemetria em Tempo Real (HUD Superior)
    const ult = serie.length > 0 ? serie[serie.length - 1] : null;
    const hudHtml = ult
      ? `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap:0.65rem; margin-bottom:0.95rem; background:#f8fafc; padding:0.75rem; border-radius:12px; border:1px solid #e2e8f0;">
        <div style="background:#ffffff; padding:0.6rem 0.8rem; border-radius:10px; border:1px solid #e2e8f0; border-left:4px solid #334155;">
          <div style="font-size:0.68rem; font-weight:700; text-transform:uppercase; color:#64748b;">📅 Leitura em Foco</div>
          <div id="hud-pluv-data" style="font-size:1.05rem; font-weight:800; color:#0f172a;">${core.formatDateBR(ult.data)}</div>
          <div id="hud-pluv-resp" style="font-size:0.72rem; color:#64748b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${ult.pluviometro} · Resp.: ${ult.responsavel}</div>
        </div>
        <div style="background:#ffffff; padding:0.6rem 0.8rem; border-radius:10px; border:1px solid #e2e8f0; border-left:4px solid #0284c7;">
          <div style="font-size:0.68rem; font-weight:700; text-transform:uppercase; color:#64748b;">🌧️ Precipitação Diária</div>
          <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
            <span id="hud-pluv-dia" style="font-size:1.1rem; font-weight:800; color:#0284c7;">${ult.mm.toFixed(1)} mm</span>
            <span id="hud-pluv-badge" style="font-size:0.68rem; font-weight:700; padding:0.12rem 0.45rem; border-radius:999px; background:#dcfce7; color:#15803d;">
              ${ult.mm === 0 ? '☀️ Dia Seco' : ult.mm >= 5 ? '🌱 Chuva Útil' : '🌦️ Chuva Leve'}
            </span>
          </div>
          <div style="font-size:0.71rem; color:#64748b;">Média chuvosa: <strong>${resumo.mediaNosDiasChuvosos.toFixed(1)} mm</strong></div>
        </div>
        <div style="background:#ffffff; padding:0.6rem 0.8rem; border-radius:10px; border:1px solid #e2e8f0; border-left:4px solid #10b981;">
          <div style="font-size:0.68rem; font-weight:700; text-transform:uppercase; color:#64748b;">📈 Acumulado Progressivo</div>
          <div id="hud-pluv-acum" style="font-size:1.1rem; font-weight:800; color:#065f46;">${ult.acumulado.toFixed(1)} mm</div>
          <div id="hud-pluv-pct" style="font-size:0.71rem; color:#64748b;">100% do volume acumulado no período</div>
        </div>
        <div style="background:#ffffff; padding:0.6rem 0.8rem; border-radius:10px; border:1px solid #e2e8f0; border-left:4px solid #8b5cf6;">
          <div style="font-size:0.68rem; font-weight:700; text-transform:uppercase; color:#64748b;">〰️ Média Móvel (7d) &amp; Manejo</div>
          <div id="hud-pluv-mm7" style="font-size:1.05rem; font-weight:800; color:#6d28d9;">${ult.mediaMovel7.toFixed(1)} mm</div>
          <div id="hud-pluv-rec" style="font-size:0.71rem; color:#64748b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Passe o cursor no gráfico p/ diagnóstico</div>
        </div>
      </div>
    `
      : '';

    // ========================================================================
    // MODO 1: HIDROGRAMA MODERNO (Colunas por Intensidade + Curva Bezier Acumulada)
    // ========================================================================
    if (modo === 'combo') {
      if (serie.length === 0) {
        return `<p style="padding:1rem; color:var(--slate-500);">Nenhum registro para o filtro selecionado.</p>`;
      }

      const W = 1000;
      const H = 380;
      const padL = 56;
      const padR = 64;
      const padT = 40;
      const padB = 46;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const maxDiaRaw = Math.max(25, ...serie.map((d) => d.mm));
      const scaleDiaMax = Math.ceil((maxDiaRaw * 1.18) / 25) * 25;

      const maxAcumRaw = Math.max(50, serie[serie.length - 1].acumulado);
      const stepAcum = maxAcumRaw <= 200 ? 50 : maxAcumRaw <= 500 ? 100 : maxAcumRaw <= 1000 ? 200 : 400;
      const scaleAcumMax = Math.ceil((maxAcumRaw * 1.1) / stepAcum) * stepAcum;

      const n = serie.length;
      const stepX = plotW / Math.max(1, n);
      const barW = Math.max(5, Math.min(24, stepX * 0.66));

      const yDia = (val) => padT + plotH - (Math.min(val, scaleDiaMax) / scaleDiaMax) * plotH;
      const yAcum = (val) => padT + plotH - (Math.min(val, scaleAcumMax) / scaleAcumMax) * plotH;
      const xPos = (i) => padL + i * stepX + stepX / 2;

      const ticks = [0, 0.25, 0.5, 0.75, 1];
      const gridLines = ticks
        .map((t) => {
          const y = padT + plotH * (1 - t);
          const vDia = Math.round(scaleDiaMax * t);
          const vAcum = Math.round(scaleAcumMax * t);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}"
              stroke="${t === 0 ? '#cbd5e1' : '#f1f5f9'}" stroke-width="${t === 0 ? '1.8' : '1.2'}" />
            <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="700" fill="#0284c7">${vDia}</text>
            <text x="${W - padR + 10}" y="${(y + 4).toFixed(1)}" text-anchor="start" font-size="11" font-weight="700" fill="#059669">${vAcum}</text>
          `;
        })
        .join('');

      // Linha de Média por Dia Chuvoso com Badge moderno na direita (sem colidir com barras!)
      const mediaChuv = resumo.mediaNosDiasChuvosos || 0;
      const yMedia = yDia(mediaChuv);
      const linhaMedia =
        mediaChuv > 0
          ? `
          <line x1="${padL}" y1="${yMedia.toFixed(1)}" x2="${W - padR}" y2="${yMedia.toFixed(1)}"
            stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.85" />
          <rect x="${W - padR - 178}" y="${Math.max(padT + 4, yMedia - 18).toFixed(1)}" width="172" height="19" rx="9.5"
            fill="#fffbeb" stroke="#fcd34d" stroke-width="1" />
          <text x="${W - padR - 92}" y="${Math.max(padT + 17, yMedia - 5).toFixed(1)}" text-anchor="middle"
            font-size="10.5" font-weight="800" fill="#b45309">
            Média chuvosa: ${mediaChuv.toFixed(1)} mm
          </text>
        `
          : '';

      // Coordenadas e curva Bezier suave para o Acumulado
      const ptsAcum = serie.map((d, i) => {
        const cx = xPos(i);
        const cyA = yAcum(d.acumulado);
        const cyD = yDia(d.mm);
        d._cx = cx;
        d._cyAcum = cyA;
        d._cyDia = cyD;
        return { x: cx, y: cyA };
      });
      const curvaAcum = this.gerarCurvaSuaveSVG(ptsAcum, padT + plotH);

      // Identifica os 3 maiores picos para destacar com Callout Badges limpos
      const topIds = new Set(
        [...serie]
          .filter((d) => d.mm >= 25)
          .sort((a, b) => b.mm - a.mm)
          .slice(0, 3)
          .map((d) => d.id)
      );

      // Colunas de Chuva Diária codificadas por intensidade + zona invisível de hover amplo
      const colunasSvg = serie
        .map((d, i) => {
          const cx = xPos(i);
          const bx = cx - barW / 2;
          const hBar = d.mm > 0 ? Math.max(5, (d.mm / scaleDiaMax) * plotH) : 0;
          const by = padT + plotH - hBar;
          const rx = Math.min(5, barW / 2);
          const gradId = d.mm >= 50 ? 'url(#barAlertGrad)' : d.mm >= 10 ? 'url(#barOceanGrad)' : 'url(#barSkyGrad)';
          const isTop = topIds.has(d.id);
          const mostrarValorBarra = isTop || (f.somenteChuvosos && n <= 35 && d.mm > 0);

          return `
            <g style="cursor:pointer;"
              onmouseenter="AmadeusViews.destacarPontoPluv(${i})"
              ontouchstart="AmadeusViews.destacarPontoPluv(${i})"
              onclick="AmadeusViews.inspecionarDiaChuva('${d.id}')">
              <!-- Faixa invisível para facilitar hover/toque em qualquer altura da coluna -->
              <rect x="${(cx - stepX / 2).toFixed(1)}" y="${padT}" width="${stepX.toFixed(1)}" height="${plotH}" fill="transparent" />
              ${
                d.mm > 0
                  ? `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${hBar.toFixed(1)}"
                      rx="${rx.toFixed(1)}" fill="${gradId}" filter="url(#softShadow)" />`
                  : `<circle cx="${cx.toFixed(1)}" cy="${(padT + plotH - 2).toFixed(1)}" r="1.5" fill="#cbd5e1" />`
              }
              ${
                mostrarValorBarra
                  ? `
                  <rect x="${(cx - 22).toFixed(1)}" y="${Math.max(padT + 2, by - 20).toFixed(1)}" width="44" height="16" rx="6"
                    fill="${d.mm >= 50 ? '#fef2f2' : '#f0f9ff'}" stroke="${d.mm >= 50 ? '#fca5a5' : '#bae6fd'}" stroke-width="1" />
                  <text x="${cx.toFixed(1)}" y="${Math.max(padT + 13, by - 9).toFixed(1)}" text-anchor="middle"
                    font-size="9.5" font-weight="800" fill="${d.mm >= 50 ? '#dc2626' : '#0369a1'}">
                    ${d.mm.toFixed(0)} mm
                  </text>
                `
                  : ''
              }
            </g>
          `;
        })
        .join('');

      // Marcadores elegantes na curva de acumulado APENAS nos dias com chuva significativa (>= 10 mm) e início/fim
      const pontosChaveSvg = serie
        .map((d, i) => {
          if (d.mm < 10 && i !== 0 && i !== n - 1) return '';
          return `
            <circle cx="${d._cx.toFixed(1)}" cy="${d._cyAcum.toFixed(1)}" r="${i === n - 1 ? '5' : '3.6'}"
              fill="#ffffff" stroke="#059669" stroke-width="2.5" style="pointer-events:none;" />
          `;
        })
        .join('');

      // Rótulos do eixo X
      const qtdLabels = Math.min(n, 8);
      const labelsX = [];
      for (let k = 0; k < qtdLabels; k++) {
        const idx = qtdLabels === 1 ? 0 : Math.round((k * (n - 1)) / (qtdLabels - 1));
        const d = serie[idx];
        const cx = xPos(idx);
        const label =
          f.ano === 'todos'
            ? `${d.data.slice(8, 10)}/${d.data.slice(5, 7)}/${d.data.slice(2, 4)}`
            : `${d.data.slice(8, 10)}/${d.data.slice(5, 7)}`;
        labelsX.push(
          `<text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">${label}</text>`
        );
      }

      const ultPt = serie[n - 1];

      return `
        ${hudHtml}
        <div style="width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; border-radius:14px; border:1px solid #e2e8f0; background:#ffffff; padding:0.5rem;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; min-width:560px; height:auto; display:block; user-select:none;">
            <defs>
              <linearGradient id="barSkyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#38bdf8" />
                <stop offset="100%" stop-color="#0284c7" />
              </linearGradient>
              <linearGradient id="barOceanGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0284c7" />
                <stop offset="100%" stop-color="#1d4ed8" />
              </linearGradient>
              <linearGradient id="barAlertGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f97316" />
                <stop offset="100%" stop-color="#dc2626" />
              </linearGradient>
              <linearGradient id="acumModernArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#10b981" stop-opacity="0.28" />
                <stop offset="65%" stop-color="#10b981" stop-opacity="0.08" />
                <stop offset="100%" stop-color="#10b981" stop-opacity="0.0" />
              </linearGradient>
              <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#0f172a" flood-opacity="0.12" />
              </filter>
              <filter id="glowLine" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#059669" flood-opacity="0.25" />
              </filter>
            </defs>

            <!-- Títulos dos Eixos Y -->
            <text x="${padL}" y="22" text-anchor="start" font-size="11" font-weight="800" letter-spacing="0.06em" fill="#0284c7">
              ▊ CHUVA DIÁRIA (mm)
            </text>
            <text x="${W - padR}" y="22" text-anchor="end" font-size="11" font-weight="800" letter-spacing="0.06em" fill="#059669">
              〰️ SOMA ACUMULADA (mm)
            </text>

            ${gridLines}

            <!-- Área Sombreada e Curva Suave Bezier do Acumulado -->
            <path d="${curvaAcum.area}" fill="url(#acumModernArea)" />
            <path d="${curvaAcum.path}" fill="none" stroke="#059669" stroke-width="3.4" stroke-linecap="round" filter="url(#glowLine)" />

            ${linhaMedia}

            <!-- Linha Guia Crosshair Interativa -->
            <line id="pluv-crosshair-line" x1="${ultPt._cx.toFixed(1)}" y1="${padT}" x2="${ultPt._cx.toFixed(1)}" y2="${padT + plotH}"
              stroke="#64748b" stroke-width="1.3" stroke-dasharray="4,4" style="opacity:0; pointer-events:none; transition:opacity 0.15s;" />

            <!-- Colunas Diárias Interativas -->
            ${colunasSvg}

            <!-- Marcadores Chave da Curva Acumulada -->
            ${pontosChaveSvg}

            <!-- Ponto Ativo no Hover -->
            <circle id="pluv-active-dot-acum" cx="${ultPt._cx.toFixed(1)}" cy="${ultPt._cyAcum.toFixed(1)}" r="6.5"
              fill="#10b981" stroke="#ffffff" stroke-width="3" filter="url(#softShadow)" style="opacity:0; pointer-events:none;" />

            <!-- Datas Eixo X -->
            ${labelsX.join('')}
          </svg>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-top:0.75rem; font-size:0.77rem; color:#475569;">
          <div style="display:flex; gap:0.9rem; flex-wrap:wrap; align-items:center;">
            <span style="display:inline-flex; align-items:center; gap:0.35rem;"><span style="width:11px; height:11px; border-radius:3px; background:#38bdf8; display:inline-block;"></span> Leve (&lt; 10 mm)</span>
            <span style="display:inline-flex; align-items:center; gap:0.35rem;"><span style="width:11px; height:11px; border-radius:3px; background:#0284c7; display:inline-block;"></span> Chuva Útil (10–49 mm)</span>
            <span style="display:inline-flex; align-items:center; gap:0.35rem;"><span style="width:11px; height:11px; border-radius:3px; background:#ef4444; display:inline-block;"></span> Extrema (&ge; 50 mm)</span>
            <span style="display:inline-flex; align-items:center; gap:0.35rem;"><span style="width:16px; height:3.5px; border-radius:2px; background:#059669; display:inline-block;"></span> Curva Acumulada (${resumo.acumuladoMm.toFixed(1)} mm)</span>
          </div>
          <span style="color:#64748b; font-weight:600;">💡 Passe o cursor para telemetria ao vivo ou clique para abrir o laudo</span>
        </div>
      `;
    }

    // ========================================================================
    // MODO 2: GRÁFICO DE LINHA MODERNO (Curva Suavizada + Média Móvel 7d + Zonas SIPA)
    // ========================================================================
    if (modo === 'linha') {
      if (serie.length === 0) {
        return `<p style="padding:1rem; color:var(--slate-500);">Nenhum registro para o filtro selecionado.</p>`;
      }

      const W = 1000;
      const H = 380;
      const padL = 56;
      const padR = 46;
      const padT = 40;
      const padB = 46;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const maxDiaRaw = Math.max(30, ...serie.map((d) => d.mm));
      const scaleMax = Math.ceil((maxDiaRaw * 1.15) / 25) * 25;
      const n = serie.length;
      const stepX = plotW / Math.max(1, n - 1);
      const xPos = (i) => (n === 1 ? padL + plotW / 2 : padL + i * stepX);
      const yVal = (val) => padT + plotH - (Math.min(val, scaleMax) / scaleMax) * plotH;

      const ticks = [0, 0.25, 0.5, 0.75, 1];
      const gridLines = ticks
        .map((t) => {
          const y = padT + plotH * (1 - t);
          const v = Math.round(scaleMax * t);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}"
              stroke="${t === 0 ? '#cbd5e1' : '#f1f5f9'}" stroke-width="${t === 0 ? '1.8' : '1.2'}" />
            <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="700" fill="#0284c7">${v} mm</text>
          `;
        })
        .join('');

      const y5 = yVal(5);
      const y50 = scaleMax >= 50 ? yVal(50) : padT;

      const ptsDia = serie.map((d, i) => {
        const cx = xPos(i);
        const cy = yVal(d.mm);
        d._cx = cx;
        d._cyDia = cy;
        d._cyAcum = yVal(d.mediaMovel7);
        return { x: cx, y: cy };
      });
      const ptsMM7 = serie.map((d, i) => ({ x: xPos(i), y: yVal(d.mediaMovel7) }));

      const curvaDia = this.gerarCurvaSuaveSVG(ptsDia, padT + plotH);
      const curvaMM7 = this.gerarCurvaSuaveSVG(ptsMM7, null);

      const zonasFundo = `
        <!-- Zona Ideal de Infiltração (5 a 50 mm) -->
        <rect x="${padL}" y="${y50.toFixed(1)}" width="${plotW}" height="${Math.max(0, y5 - y50).toFixed(1)}"
          fill="#dcfce7" opacity="0.28" />
        <line x1="${padL}" y1="${y5.toFixed(1)}" x2="${W - padR}" y2="${y5.toFixed(1)}"
          stroke="#10b981" stroke-width="1.3" stroke-dasharray="5,4" />
        <text x="${W - padR - 8}" y="${(y5 - 5).toFixed(1)}" text-anchor="end" font-size="10" font-weight="800" fill="#059669">
          🌱 Limiar Chuva Útil (5 mm)
        </text>
        ${
          scaleMax >= 50
            ? `
          <line x1="${padL}" y1="${y50.toFixed(1)}" x2="${W - padR}" y2="${y50.toFixed(1)}"
            stroke="#ef4444" stroke-width="1.3" stroke-dasharray="6,4" />
          <text x="${W - padR - 8}" y="${(y50 - 5).toFixed(1)}" text-anchor="end" font-size="10" font-weight="800" fill="#dc2626">
            ⚠️ Limiar de Escoamento / Erosão (50 mm)
          </text>
        `
            : ''
        }
      `;

      const faixasHover = serie
        .map((d, i) => {
          const cx = xPos(i);
          const wFaixa = Math.max(8, plotW / Math.max(1, n));
          const isPico = resumo.maiorChuva && d.id === resumo.maiorChuva.id && d.mm > 0;
          return `
            <g style="cursor:pointer;"
              onmouseenter="AmadeusViews.destacarPontoPluv(${i})"
              ontouchstart="AmadeusViews.destacarPontoPluv(${i})"
              onclick="AmadeusViews.inspecionarDiaChuva('${d.id}')">
              <rect x="${(cx - wFaixa / 2).toFixed(1)}" y="${padT}" width="${wFaixa.toFixed(1)}" height="${plotH}" fill="transparent" />
              ${
                d.mm > 0
                  ? `<circle cx="${cx.toFixed(1)}" cy="${d._cyDia.toFixed(1)}" r="${isPico ? '6' : '3.8'}"
                      fill="${d.mm >= 50 ? '#ef4444' : '#ffffff'}" stroke="${d.mm >= 50 ? '#b91c1c' : '#0284c7'}" stroke-width="2.4" />`
                  : ''
              }
              ${
                isPico
                  ? `
                  <rect x="${(cx - 58).toFixed(1)}" y="${Math.max(4, d._cyDia - 26).toFixed(1)}" width="116" height="18" rx="9"
                    fill="#fef2f2" stroke="#fca5a5" stroke-width="1" />
                  <text x="${cx.toFixed(1)}" y="${Math.max(16, d._cyDia - 14).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">
                    ⚡ Pico: ${d.mm.toFixed(1)} mm (${d.data.slice(8, 10)}/${d.data.slice(5, 7)})
                  </text>
                `
                  : ''
              }
            </g>
          `;
        })
        .join('');

      const qtdLabels = Math.min(n, 8);
      const labelsX = [];
      for (let k = 0; k < qtdLabels; k++) {
        const idx = qtdLabels === 1 ? 0 : Math.round((k * (n - 1)) / (qtdLabels - 1));
        const d = serie[idx];
        const cx = xPos(idx);
        labelsX.push(
          `<text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">${d.data.slice(8, 10)}/${d.data.slice(5, 7)}</text>`
        );
      }

      const ultPt = serie[n - 1];

      return `
        ${hudHtml}
        <div style="width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; border-radius:14px; border:1px solid #e2e8f0; background:#ffffff; padding:0.5rem;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; min-width:560px; height:auto; display:block; user-select:none;">
            <defs>
              <linearGradient id="lineBlueModern" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0284c7" stop-opacity="0.30" />
                <stop offset="100%" stop-color="#0284c7" stop-opacity="0.0" />
              </linearGradient>
            </defs>

            <text x="${padL}" y="22" text-anchor="start" font-size="11" font-weight="800" letter-spacing="0.06em" fill="#0284c7">
              📈 CURVA DE PRECIPITAÇÃO DIÁRIA (mm) &amp; TENDÊNCIA DE UMIDADE (MÉDIA MÓVEL 7 LEITURAS)
            </text>

            ${gridLines}
            ${zonasFundo}

            <!-- Área e Curva Suave da Precipitação Diária -->
            <path d="${curvaDia.area}" fill="url(#lineBlueModern)" />
            <path d="${curvaDia.path}" fill="none" stroke="#0284c7" stroke-width="2.8" stroke-linecap="round" />

            <!-- Curva Suave da Média Móvel de 7 Leituras (Roxa/Esmeralda) -->
            <path d="${curvaMM7.path}" fill="none" stroke="#7c3aed" stroke-width="3.2" stroke-dasharray="7,4" stroke-linecap="round" />

            <!-- Crosshair -->
            <line id="pluv-crosshair-line" x1="${ultPt._cx.toFixed(1)}" y1="${padT}" x2="${ultPt._cx.toFixed(1)}" y2="${padT + plotH}"
              stroke="#64748b" stroke-width="1.3" stroke-dasharray="4,4" style="opacity:0; pointer-events:none;" />

            ${faixasHover}

            <circle id="pluv-active-dot-dia" cx="${ultPt._cx.toFixed(1)}" cy="${ultPt._cyDia.toFixed(1)}" r="6.5"
              fill="#0284c7" stroke="#ffffff" stroke-width="3" style="opacity:0; pointer-events:none;" />
            <circle id="pluv-active-dot-acum" cx="${ultPt._cx.toFixed(1)}" cy="${ultPt._cyAcum.toFixed(1)}" r="5.5"
              fill="#7c3aed" stroke="#ffffff" stroke-width="2.5" style="opacity:0; pointer-events:none;" />

            ${labelsX.join('')}
          </svg>
        </div>

        <div style="display:flex; gap:1rem; flex-wrap:wrap; margin-top:0.75rem; font-size:0.77rem; color:#475569;">
          <span style="display:inline-flex; align-items:center; gap:0.35rem;"><span style="width:16px; height:3px; background:#0284c7; display:inline-block;"></span> <strong>Curva Azul:</strong> Precipitação diária (mm)</span>
          <span style="display:inline-flex; align-items:center; gap:0.35rem;"><span style="width:16px; height:3px; border-top:3px dashed #7c3aed; display:inline-block;"></span> <strong>Curva Roxa:</strong> Média Móvel (7 leituras — tendência hídrica)</span>
          <span style="display:inline-flex; align-items:center; gap:0.35rem;"><span style="width:12px; height:12px; border-radius:3px; background:#dcfce7; border:1px solid #10b981; display:inline-block;"></span> <strong>Faixa Verde (5–50 mm):</strong> Zona ideal de infiltração sem erosão</span>
        </div>
      `;
    }

    // ========================================================================
    // MODO 3: MENSAL EXECUTIVO (SVG: Colunas Arredondadas + Curva de Dias Chuvosos)
    // ========================================================================
    if (modo === 'mensal') {
      const sm = resumo.serieMensal || [];
      if (sm.length === 0) {
        return `<p style="padding:1rem; color:var(--slate-500);">Nenhum registro para o filtro selecionado.</p>`;
      }

      const W = 960;
      const H = 340;
      const padL = 56;
      const padR = 56;
      const padT = 38;
      const padB = 46;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const maxMm = Math.ceil((Math.max(40, ...sm.map((m) => m.totalMm)) * 1.18) / 20) * 20;
      const maxDias = Math.max(5, ...sm.map((m) => m.diasChuvosos)) + 2;
      const n = sm.length;
      const stepX = plotW / Math.max(1, n);
      const barW = Math.min(58, stepX * 0.55);

      const xPos = (i) => padL + i * stepX + stepX / 2;
      const yMm = (v) => padT + plotH - (v / maxMm) * plotH;
      const yDias = (v) => padT + plotH - (v / maxDias) * plotH;

      const ptsDias = sm.map((m, i) => ({ x: xPos(i), y: yDias(m.diasChuvosos) }));
      const curvaDias = this.gerarCurvaSuaveSVG(ptsDias, null);

      const ticks = [0, 0.25, 0.5, 0.75, 1];
      const gridSvg = ticks
        .map((t) => {
          const y = padT + plotH * (1 - t);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${t === 0 ? '#cbd5e1' : '#f1f5f9'}" stroke-width="1.3" />
            <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="700" fill="#0284c7">${Math.round(maxMm * t)}</text>
            <text x="${W - padR + 10}" y="${(y + 4).toFixed(1)}" text-anchor="start" font-size="11" font-weight="700" fill="#d97706">${Math.round(maxDias * t)}d</text>
          `;
        })
        .join('');

      const barrasMensais = sm
        .map((m, i) => {
          const cx = xPos(i);
          const hBar = Math.max(4, (m.totalMm / maxMm) * plotH);
          const by = padT + plotH - hBar;
          return `
            <g style="cursor:pointer;" onclick="AmadeusViews.inspecionarMesChuva('${m.anoMes}')">
              <rect x="${(cx - barW / 2).toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${hBar.toFixed(1)}"
                rx="8" fill="url(#barOceanGrad)" />
              <text x="${cx.toFixed(1)}" y="${(by - 8).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">
                ${m.totalMm.toFixed(1)} mm
              </text>
              <text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">
                ${m.anoMes}
              </text>
            </g>
          `;
        })
        .join('');

      const pontosDias = sm
        .map((m, i) => {
          const cx = xPos(i);
          const cy = yDias(m.diasChuvosos);
          return `
            <g style="pointer-events:none;">
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="#ffffff" stroke="#d97706" stroke-width="3" />
              <rect x="${(cx - 18).toFixed(1)}" y="${(cy + 8).toFixed(1)}" width="36" height="15" rx="6" fill="#fffbeb" stroke="#fcd34d" />
              <text x="${cx.toFixed(1)}" y="${(cy + 19).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">${m.diasChuvosos}d</text>
            </g>
          `;
        })
        .join('');

      return `
        <div style="width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; border-radius:14px; border:1px solid #e2e8f0; background:#ffffff; padding:0.5rem;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; min-width:540px; height:auto; display:block;">
            <defs>
              <linearGradient id="barOceanGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0ea5e9" />
                <stop offset="100%" stop-color="#0369a1" />
              </linearGradient>
            </defs>
            <text x="${padL}" y="22" text-anchor="start" font-size="11" font-weight="800" fill="#0284c7">▊ VOLUME MENSAL (mm)</text>
            <text x="${W - padR}" y="22" text-anchor="end" font-size="11" font-weight="800" fill="#d97706">〰️ DIAS CHUVOSOS NO MÊS</text>
            ${gridSvg}
            ${barrasMensais}
            <path d="${curvaDias.path}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" />
            ${pontosDias}
          </svg>
        </div>
      `;
    }

    // ========================================================================
    // MODO 4: COMPARATIVO 2025 × 2026 (SVG Moderno Lado a Lado)
    // ========================================================================
    if (modo === 'comparativo') {
      const mesesNomes = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const todos = core.db.chuvas;
      const comp = mesesNomes.map((nome, idx) => {
        const mesNum = String(idx + 1).padStart(2, '0');
        const r25 = todos.filter((c) => c.data.startsWith(`2025-${mesNum}`));
        const r26 = todos.filter((c) => c.data.startsWith(`2026-${mesNum}`));
        return {
          mesNum,
          nome,
          mm25: r25.reduce((s, x) => s + Number(x.mm), 0),
          cnt25: r25.length,
          mm26: r26.reduce((s, x) => s + Number(x.mm), 0),
          cnt26: r26.length
        };
      });
      const maxComp = Math.ceil((Math.max(40, ...comp.map((c) => Math.max(c.mm25, c.mm26))) * 1.15) / 25) * 25;

      const W = 960;
      const H = 330;
      const padL = 52;
      const padR = 32;
      const padT = 36;
      const padB = 44;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const stepX = plotW / 12;

      return `
        <div style="display:flex; gap:1.25rem; font-size:0.8rem; margin-bottom:0.6rem; flex-wrap:wrap;">
          <span style="display:inline-flex; align-items:center; gap:0.4rem;"><span style="width:12px; height:12px; border-radius:3px; background:#0284c7; display:inline-block;"></span> <strong>2025 (Maio–Dez: 635,5 mm)</strong></span>
          <span style="display:inline-flex; align-items:center; gap:0.4rem;"><span style="width:12px; height:12px; border-radius:3px; background:#10b981; display:inline-block;"></span> <strong>2026 (Jan–Ago: 705,0 mm)</strong></span>
        </div>
        <div style="width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; border-radius:14px; border:1px solid #e2e8f0; background:#ffffff; padding:0.5rem;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; min-width:560px; height:auto; display:block;">
            ${[0, 0.25, 0.5, 0.75, 1]
              .map((t) => {
                const y = padT + plotH * (1 - t);
                return `
                  <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${t === 0 ? '#cbd5e1' : '#f1f5f9'}" stroke-width="1.2" />
                  <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="700" fill="#64748b">${Math.round(maxComp * t)}</text>
                `;
              })
              .join('')}
            ${comp
              .map((c, i) => {
                const cx = padL + i * stepX + stepX / 2;
                const h25 = (c.mm25 / maxComp) * plotH;
                const h26 = (c.mm26 / maxComp) * plotH;
                const y25 = padT + plotH - h25;
                const y26 = padT + plotH - h26;
                return `
                  <g style="cursor:pointer;" onclick="AmadeusViews.mostrarComparativoMesModal('${c.mesNum}', '${c.nome}', ${c.mm25}, ${c.cnt25}, ${c.mm26}, ${c.cnt26})">
                    <rect x="${(cx - 20).toFixed(1)}" y="${y25.toFixed(1)}" width="18" height="${Math.max(2, h25).toFixed(1)}" rx="4" fill="#0284c7" />
                    <rect x="${(cx + 2).toFixed(1)}" y="${y26.toFixed(1)}" width="18" height="${Math.max(2, h26).toFixed(1)}" rx="4" fill="#10b981" />
                    ${c.mm25 > 0 ? `<text x="${(cx - 11).toFixed(1)}" y="${(y25 - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0369a1">${c.mm25.toFixed(0)}</text>` : ''}
                    ${c.mm26 > 0 ? `<text x="${(cx + 11).toFixed(1)}" y="${(y26 - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#059669">${c.mm26.toFixed(0)}</text>` : ''}
                    <text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">${c.nome}</text>
                  </g>
                `;
              })
              .join('')}
          </svg>
        </div>
      `;
    }

    const grupos = {};
    for (const r of core.db.chuvas) {
      const chave = `${r.pluviometro} · ${r.local}`;
      if (!grupos[chave]) grupos[chave] = { chave, totalMm: 0, leituras: 0 };
      grupos[chave].totalMm += Number(r.mm) || 0;
      grupos[chave].leituras += 1;
    }
    const listaGrupos = Object.values(grupos);
    const maxG = Math.max(10, ...listaGrupos.map((g) => g.totalMm));

    return `
      <div class="chart-bars-wrap">
        ${listaGrupos
          .map((g) => {
            const hPct = Math.max(8, Math.round((g.totalMm / maxG) * 100));
            return `
              <div class="chart-bar-col" onclick="AmadeusCore.toast('${g.chave}: ${g.totalMm.toFixed(1)} mm em ${g.leituras} leituras')">
                <div class="chart-bar-val">${g.totalMm.toFixed(1)} mm (${g.leituras} leituras)</div>
                <div class="chart-bar-fill green-bar" style="height:${hPct}%; max-width:90px;"></div>
                <div class="chart-bar-label" style="transform:none;">${g.chave}</div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  },

  setPluvFilter(campo, valor) {
    window.AmadeusCore.pluvFilters[campo] = valor;
    this.renderMainContent();
  },

  limparFiltrosPluv() {
    window.AmadeusCore.pluvFilters = {
      ano: '2026',
      mes: 'todos',
      pluviometro: 'todos',
      ultimos7Dias: false,
      somenteChuvosos: false,
      busca: '',
      modoGrafico: 'combo'
    };
    this.renderMainContent();
  },

  toggleChartFullscreen(chartId) {
    const core = window.AmadeusCore;
    core.chartFullscreenId = core.chartFullscreenId === chartId ? null : chartId;
    this.renderMainContent();
  },

  inspecionarDiaChuva(id) {
    const core = window.AmadeusCore;
    const r = core.db.chuvas.find((x) => x.id === id);
    if (!r) return;
    this.abrirModalGenerico(
      `🌧️ Detalhes da Leitura Pluviométrica — ${core.formatDateBR(r.data)}`,
      `
        <div class="kpi-grid">
          <div class="kpi-card blue">
            <div class="kpi-label">Precipitação Registrada</div>
            <div class="kpi-value">${Number(r.mm).toFixed(1)} mm</div>
            <div class="kpi-sub">${Number(r.mm) > 0 ? 'Dia com chuva' : 'Dia seco medido (0 mm)'}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Horário da Coleta</div>
            <div class="kpi-value">${r.horario}</div>
            <div class="kpi-sub">${r.pluviometro}</div>
          </div>
        </div>
        <p><strong>Local:</strong> ${r.local}</p>
        <p><strong>Responsável no Sistema:</strong> ${r.responsavel}</p>
        <p><strong>Observação / Rastreabilidade:</strong> ${r.observacao || 'Sem observações adicionais.'}</p>
        ${
          core.isAdmin()
            ? `
          <div style="margin-top:1rem; display:flex; justify-content:flex-end; gap:0.5rem;">
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalChuva('${r.id}')">✏️ Editar Leitura</button>
            <button class="btn btn-sm btn-danger" onclick="AmadeusViews.fecharModal(); AmadeusViews.excluirRegistroChuva('${r.id}')">🗑️ Excluir Leitura</button>
          </div>
        `
            : ''
        }
      `
    );
  },

  inspecionarMesChuva(anoMes) {
    const core = window.AmadeusCore;
    const regs = core.db.chuvas.filter((r) => r.data.startsWith(anoMes));
    const total = regs.reduce((s, r) => s + Number(r.mm), 0);
    const chuvosos = regs.filter((r) => Number(r.mm) > 0).length;

    this.abrirModalGenerico(
      `📅 Detalhamento Mensal — ${anoMes}`,
      `
        <p style="margin-bottom:0.75rem;">
          <strong>Acumulado no mês:</strong> ${total.toFixed(1)} mm &nbsp;|&nbsp;
          <strong>Leituras:</strong> ${regs.length} dias &nbsp;|&nbsp;
          <strong>Dias com chuva:</strong> ${chuvosos}
        </p>
        <div class="table-responsive" style="max-height:320px; overflow-y:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Data</th><th>mm</th><th>Horário</th><th>Responsável</th><th>Observação</th></tr>
            </thead>
            <tbody>
              ${regs
                .map(
                  (r) => `
                <tr>
                  <td>${core.formatDateBR(r.data)}</td>
                  <td><strong>${Number(r.mm).toFixed(1)} mm</strong></td>
                  <td>${r.horario}</td>
                  <td>${r.responsavel}</td>
                  <td>${r.observacao || ''}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `
    );
  },

  mostrarComparativoMesModal(mesNum, nomeMes, mm25, cnt25, mm26, cnt26) {
    const diff = mm26 - mm25;
    this.abrirModalGenerico(
      `📊 Comparação Temporal — Mês de ${nomeMes} (2025 × 2026)`,
      `
        <div class="kpi-grid">
          <div class="kpi-card blue">
            <div class="kpi-label">${nomeMes} / 2025</div>
            <div class="kpi-value">${cnt25 ? mm25.toFixed(1) + ' mm' : 'Sem registro'}</div>
            <div class="kpi-sub">${cnt25 ? cnt25 + ' leituras registradas' : 'Período de lacuna (Jan–Abr/2025)'}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${nomeMes} / 2026</div>
            <div class="kpi-value">${cnt26 ? mm26.toFixed(1) + ' mm' : 'Sem registro'}</div>
            <div class="kpi-sub">${cnt26 ? cnt26 + ' leituras registradas' : 'Mês sem medições importadas'}</div>
          </div>
        </div>
        <p><strong>Diferença Absoluta (2026 − 2025):</strong> ${cnt25 && cnt26 ? (diff >= 0 ? '+' : '') + diff.toFixed(1) + ' mm' : 'Comparação parcial devido à disponibilidade de leituras no mês.'}</p>
      `
    );
  },

  abrirModalChuva(chuvaId = null) {
    const core = window.AmadeusCore;
    if (chuvaId && !core.requireAdmin('editar um registro pluviométrico já lançado')) return;
    if (!chuvaId && !core.requireCreate('registrar uma nova leitura de chuva')) return;
    const existente = chuvaId ? core.db.chuvas.find((c) => c.id === chuvaId) : null;
    const item = existente || {
      data: new Date().toISOString().slice(0, 10),
      mm: 0,
      horario: new Date().toTimeString().slice(0, 5),
      pluviometro: 'Pluviômetro 1',
      local: 'Área experimental IF Baiano',
      responsavel: core.currentUser.nome,
      observacao: ''
    };

    this.abrirModalGenerico(
      existente ? '✏️ Editar Leitura Pluviométrica (Admin)' : '➕ Registrar Precipitação Diária (mm)',
      `
        <form onsubmit="AmadeusViews.salvarChuva(event, '${existente ? existente.id : ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Data da Medição *</label>
              <input type="date" id="ch-data" class="form-control" value="${item.data}" required />
            </div>
            <div class="form-group">
              <label>Precipitação (mm) * (Use 0 para dia sem chuva)</label>
              <input type="number" step="0.1" min="0" id="ch-mm" class="form-control" value="${item.mm}" required />
            </div>
            <div class="form-group">
              <label>Horário da Leitura *</label>
              <input type="time" id="ch-hora" class="form-control" value="${item.horario || '08:00'}" required />
            </div>
            <div class="form-group">
              <label>Pluviômetro *</label>
              <input type="text" id="ch-pluv" class="form-control" value="${item.pluviometro}" required />
            </div>
            <div class="form-group">
              <label>Local *</label>
              <input type="text" id="ch-local" class="form-control" value="${item.local}" required />
            </div>
            <div class="form-group">
              <label>Responsável *</label>
              <input type="text" id="ch-resp" class="form-control" value="${item.responsavel}" required />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Observação</label>
            <input type="text" id="ch-obs" class="form-control" value="${item.observacao || ''}" placeholder="Ex.: Coleta matinal, chuva intensa à noite..." />
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Leitura Pluviométrica</button>
          </div>
        </form>
      `
    );
  },

  salvarChuva(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (idExistente && !core.requireAdmin('editar um registro pluviométrico')) return;
    if (!idExistente && !core.requireCreate('registrar leitura de chuva')) return;

    const dados = {
      id: idExistente || 'pluv-' + Date.now(),
      data: document.getElementById('ch-data').value,
      mm: parseFloat(document.getElementById('ch-mm').value) || 0,
      horario: document.getElementById('ch-hora').value,
      pluviometro: document.getElementById('ch-pluv').value.trim(),
      local: document.getElementById('ch-local').value.trim(),
      responsavel: document.getElementById('ch-resp').value.trim(),
      observacao: document.getElementById('ch-obs').value.trim(),
      origem: idExistente ? 'Editado por Admin' : 'Cadastro Direto AMADEUS'
    };

    if (idExistente) {
      const idx = core.db.chuvas.findIndex((c) => c.id === idExistente);
      if (idx !== -1) core.db.chuvas[idx] = dados;
    } else {
      core.db.chuvas.push(dados);
    }

    core.saveDatabase(`Salvou chuva: ${dados.data} (${dados.mm} mm)`);
    this.fecharModal();
    core.toast(`Leitura de ${dados.mm} mm (${core.formatDateBR(dados.data)}) salva com sucesso!`);
    this.renderApp();
  },

  excluirRegistroChuva(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir uma leitura pluviométrica já lançada')) return;
    const idx = core.db.chuvas.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const item = core.db.chuvas[idx];
    core.registrarExclusao('Pluviometria', item, `Chuva ${item.data} (${item.mm} mm)`);
    core.db.chuvas.splice(idx, 1);
    core.saveDatabase();
    core.toast('Registro pluviométrico excluído e arquivado no Histórico de Exclusões.');
    this.renderApp();
  },

  importarArquivoCSVChuva(file) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('importar lotes CSV')) return;
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const novos = window.AMADEUS_SEED.parseAmadeusCSV(e.target.result, 'imp-' + Date.now());
      if (!novos.length) {
        core.toast('Nenhum registro válido encontrado no CSV.', 'erro');
        return;
      }
      let adicionados = 0;
      for (const n of novos) {
        const existe = core.db.chuvas.some(
          (c) => c.data === n.data && c.pluviometro === n.pluviometro && Number(c.mm) === Number(n.mm)
        );
        if (!existe) {
          core.db.chuvas.push(n);
          adicionados++;
        }
      }
      core.saveDatabase(`Importação CSV (${adicionados} novos)`);
      core.toast(`Importação concluída: ${adicionados} novos registros adicionados (${novos.length} lidos).`);
      this.renderApp();
    };
    reader.readAsText(file);
  },

  // ==========================================================================
  // 3. GESTÃO DE ATIVIDADES RURAIS (Seção 2)
  // ==========================================================================
  viewAtividades() {
    const core = window.AmadeusCore;
    const isAdmin = core.isAdmin();
    const canCreate = core.canCreate();
    const f = core.atvFilters;
    let lista = [...core.db.atividades].sort((a, b) => b.data.localeCompare(a.data));

    if (f.categoria !== 'todas') {
      lista = lista.filter((a) => a.categoria === f.categoria);
    }
    if (f.busca.trim()) {
      const q = f.busca.toLowerCase();
      lista = lista.filter(
        (a) =>
          a.titulo.toLowerCase().includes(q) ||
          (a.descricao || '').toLowerCase().includes(q) ||
          (a.local || '').toLowerCase().includes(q) ||
          (a.responsaveisNomes || []).join(' ').toLowerCase().includes(q)
      );
    }

    const totalHoras = lista.reduce((s, a) => s + (Number(a.horasTrabalhadas) || 0), 0);
    const totalAnexos = lista.reduce((s, a) => s + ((a.anexos && a.anexos.length) || 0), 0);
    const mapaPart = {};
    lista.forEach((a) => {
      const h = Number(a.horasTrabalhadas) || 0;
      (a.responsaveisNomes || []).forEach((n) => {
        if (!mapaPart[n]) mapaPart[n] = 0;
        mapaPart[n] += h;
      });
    });
    const rankingPart = Object.entries(mapaPart).sort((a, b) => b[1] - a[1]);

    return `
      <div class="page-header-clean">
        <div class="page-header-info">
          <div class="page-header-title">
            🚜 Gestão de Atividades Rurais
            <span class="page-header-badge">Diário de Campo</span>
          </div>
          <div class="page-header-sub">Registro consolidado de serviços agrícolas, pecuários, pesquisas e horas de trabalho</div>
        </div>
        <div class="page-header-actions">
          <button class="btn btn-secondary" onclick="AmadeusCore.exportarRelatorioAtividadesConsolidadoPDF()">
            📄 Emitir Relatório PDF
          </button>
          ${
            canCreate
              ? `<button class="btn btn-primary" onclick="AmadeusViews.abrirModalAtividade()">➕ Nova Atividade</button>`
              : `<span class="status-pill">👁️ Leitura</span>`
          }
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Atividades</div>
          <div class="kpi-value">${lista.length}</div>
          <div class="kpi-sub">Registros consolidados</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Horas Registradas</div>
          <div class="kpi-value">${String(Number(totalHoras.toFixed(1))).replace('.', ',')} h</div>
          <div class="kpi-sub">Soma das atividades</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Participantes</div>
          <div class="kpi-value">${rankingPart.length}</div>
          <div class="kpi-sub">Membros envolvidos</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Anexos</div>
          <div class="kpi-value">${totalAnexos}</div>
          <div class="kpi-sub">Documentos e fotos</div>
        </div>
      </div>

      <div class="card">
        <div class="clean-toolbar" style="margin-bottom:0.75rem;">
          <div style="flex:1; min-width:240px;">
            <input type="text" class="form-control" placeholder="🔍 Buscar por atividade, local, descrição ou participante..."
              value="${f.busca}" oninput="AmadeusCore.atvFilters.busca=this.value; AmadeusViews.renderMainContent();" />
          </div>
          <div style="min-width:200px;">
            <select class="form-control" onchange="AmadeusCore.atvFilters.categoria=this.value; AmadeusViews.renderMainContent();">
              <option value="todas" ${f.categoria === 'todas' ? 'selected' : ''}>Todas as Categorias</option>
              <option value="Agricultura" ${f.categoria === 'Agricultura' ? 'selected' : ''}>Agricultura</option>
              <option value="Pecuária" ${f.categoria === 'Pecuária' ? 'selected' : ''}>Pecuária</option>
              <option value="Manutenção" ${f.categoria === 'Manutenção' ? 'selected' : ''}>Manutenção & Infraestrutura</option>
              <option value="Pesquisa" ${f.categoria === 'Pesquisa' ? 'selected' : ''}>Pesquisa & Experimentação</option>
            </select>
          </div>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Atividade</th>
                <th>Localização</th>
                <th>Participantes</th>
                <th>Horas</th>
                <th>Registrado Por</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${lista
                .map(
                  (a) => `
                <tr>
                  <td style="white-space:nowrap;">
                    <strong>${core.formatDateBR(a.data)}</strong><br/>
                    <span style="font-size:0.74rem; color:var(--slate-500);">${a.categoria}</span>
                  </td>
                  <td>
                    <strong>${a.titulo}</strong>
                    <div style="font-size:0.8rem; color:var(--slate-600); max-width:410px;">${a.descricao}</div>
                  </td>
                  <td style="font-size:0.82rem;">📍 ${a.local}</td>
                  <td style="font-size:0.82rem;">👥 ${(a.responsaveisNomes || []).join(', ')}</td>
                  <td style="white-space:nowrap;"><strong>${String(a.horasTrabalhadas).replace('.', ',')} h</strong></td>
                  <td style="font-size:0.82rem;">${a.registradoPor || 'Guilherme Dias Pereira'}</td>
                  <td>
                    ${
                      isAdmin
                        ? `
                      <div style="display:flex; gap:0.25rem;">
                        <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalAtividade('${a.id}')">✏️</button>
                        <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirAtividade('${a.id}')">🗑️</button>
                      </div>
                    `
                        : `<span style="font-size:0.75rem; color:var(--slate-500);">🔒 Admin</span>`
                    }
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">⏱️ Carga Horária por Participante (${rankingPart.length} participantes)</div>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Participante</th>
                <th>Total no Período</th>
              </tr>
            </thead>
            <tbody>
              ${rankingPart
                .map(
                  ([nome, horas]) => `
                <tr>
                  <td><strong>${nome}</strong></td>
                  <td><strong style="color:var(--green-800);">${String(Number(horas.toFixed(1))).replace('.', ',')} h</strong></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  abrirModalAtividade(atvId = null, prefill = null) {
    const core = window.AmadeusCore;
    if (atvId && !core.requireAdmin('editar uma atividade já lançada')) return;
    if (!atvId && !core.requireCreate('cadastrar uma nova atividade rural')) return;
    const existente = atvId ? core.db.atividades.find((a) => a.id === atvId) : null;
    const item = existente || prefill || {
      titulo: '',
      categoria: 'Agricultura',
      data: new Date().toISOString().slice(0, 10),
      horaInicio: '07:30',
      horaFim: '11:30',
      horasTrabalhadas: 4,
      local: 'Área experimental IF Baiano',
      status: 'Concluída',
      responsaveisIds: [core.db.pessoas[0].id],
      descricao: ''
    };

    this.abrirModalGenerico(
      existente ? '✏️ Editar Atividade Rural (Admin)' : '➕ Cadastrar Nova Atividade Rural',
      `
        <form onsubmit="AmadeusViews.salvarAtividade(event, '${existente ? existente.id : ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Título da Atividade / Serviço *</label>
              <input type="text" id="atv-titulo" class="form-control" value="${item.titulo}" required />
            </div>
            <div class="form-group">
              <label>Setor / Categoria *</label>
              <select id="atv-cat" class="form-control">
                <option value="Agricultura" ${item.categoria === 'Agricultura' ? 'selected' : ''}>Agricultura</option>
                <option value="Pecuária" ${item.categoria === 'Pecuária' ? 'selected' : ''}>Pecuária</option>
                <option value="Manutenção" ${item.categoria === 'Manutenção' ? 'selected' : ''}>Manutenção</option>
                <option value="Pesquisa" ${item.categoria === 'Pesquisa' ? 'selected' : ''}>Pesquisa</option>
              </select>
            </div>
            <div class="form-group">
              <label>Data *</label>
              <input type="date" id="atv-data" class="form-control" value="${item.data}" required />
            </div>
            <div class="form-group">
              <label>Carga Horária (horas) *</label>
              <input type="number" step="0.5" min="0.5" id="atv-horas" class="form-control" value="${item.horasTrabalhadas || 4}" required />
            </div>
            <div class="form-group">
              <label>Hora Início</label>
              <input type="time" id="atv-ini" class="form-control" value="${item.horaInicio || '07:30'}" />
            </div>
            <div class="form-group">
              <label>Hora Término</label>
              <input type="time" id="atv-fim" class="form-control" value="${item.horaFim || '11:30'}" />
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0.85rem;">
            <label>Localização (Setor / Talhão / Coordenadas GPS)</label>
            <div style="display:flex; gap:0.5rem;">
              <input type="text" id="atv-local" class="form-control" style="flex:1;" value="${item.local || ''}" required />
              <button type="button" class="btn btn-secondary" onclick="AmadeusViews.capturarGPS('atv-local')">📍 Capturar GPS</button>
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0.85rem;">
            <label>Associar Pessoas / Trabalhadores (Soma horas automaticamente no perfil de cada pessoa)</label>
            <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap:0.35rem; background:var(--slate-50); padding:0.65rem; border-radius:var(--radius-sm); border:1px solid var(--slate-200);">
              ${core.db.pessoas
                .map(
                  (p) => `
                <label style="font-size:0.8rem; display:flex; align-items:center; gap:0.35rem; font-weight:500;">
                  <input type="checkbox" name="atv-pessoas" value="${p.id}" ${(item.responsaveisIds || []).includes(p.id) ? 'checked' : ''} />
                  ${p.nome}
                </label>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0.85rem;">
            <label>Descrição Detalhada do Serviço Executado *</label>
            <textarea id="atv-desc" class="form-control" rows="3" required>${item.descricao || ''}</textarea>
          </div>

          <div class="form-group" style="margin-bottom:1rem;">
            <label>Anexar Fotografias ou Documentos</label>
            <input type="file" id="atv-anexo" class="form-control" multiple accept="image/*,.pdf,.doc,.docx" />
          </div>

          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Atividade</button>
          </div>
        </form>
      `
    );
  },

  capturarGPS(inputId) {
    const el = document.getElementById(inputId);
    if (!navigator.geolocation) {
      window.AmadeusCore.toast('Geolocalização não disponível neste navegador.', 'aviso');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        if (el) el.value = `${el.value ? el.value + ' · ' : ''}GPS (${coords})`;
        window.AmadeusCore.toast(`Localização capturada: ${coords}`);
      },
      () => {
        if (el && !el.value.includes('GPS')) {
          el.value = `${el.value} · GPS (-14.22510, -41.45620)`;
        }
        window.AmadeusCore.toast('Coordenada de referência da Área Experimental inserida.');
      }
    );
  },

  async salvarAtividade(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (idExistente && !core.requireAdmin('editar uma atividade já lançada')) return;
    if (!idExistente && !core.requireCreate('cadastrar atividade rural')) return;

    const checks = Array.from(document.querySelectorAll('input[name="atv-pessoas"]:checked')).map((c) => c.value);
    const nomes = core.db.pessoas.filter((p) => checks.includes(p.id)).map((p) => p.nome);
    const fileInput = document.getElementById('atv-anexo');
    const anexosLidos = [];

    if (fileInput && fileInput.files.length > 0) {
      for (const f of fileInput.files) {
        anexosLidos.push({ nome: f.name, tipo: f.type, tamanho: f.size });
      }
    }

    const dados = {
      id: idExistente || 'atv-' + Date.now(),
      titulo: document.getElementById('atv-titulo').value.trim(),
      categoria: document.getElementById('atv-cat').value,
      data: document.getElementById('atv-data').value,
      horasTrabalhadas: parseFloat(document.getElementById('atv-horas').value) || 1,
      horaInicio: document.getElementById('atv-ini').value,
      horaFim: document.getElementById('atv-fim').value,
      local: document.getElementById('atv-local').value.trim(),
      responsaveisIds: checks,
      responsaveisNomes: nomes,
      descricao: document.getElementById('atv-desc').value.trim(),
      status: 'Concluída',
      anexos: anexosLidos
    };

    if (idExistente) {
      const idx = core.db.atividades.findIndex((a) => a.id === idExistente);
      if (idx !== -1) {
        dados.anexos = [...(core.db.atividades[idx].anexos || []), ...anexosLidos];
        core.db.atividades[idx] = dados;
      }
    } else {
      core.db.atividades.unshift(dados);
    }

    core.saveDatabase(`Salvou atividade: ${dados.titulo}`);
    this.fecharModal();
    core.toast('Atividade rural salva e vinculada à carga horária da equipe!');
    this.renderApp();
  },

  excluirAtividade(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir uma atividade rural já lançada')) return;
    const idx = core.db.atividades.findIndex((a) => a.id === id);
    if (idx === -1) return;
    const item = core.db.atividades[idx];
    core.registrarExclusao('Atividades', item, item.titulo);
    core.db.atividades.splice(idx, 1);
    core.saveDatabase();
    core.toast('Atividade excluída e arquivada no Histórico de Exclusões.');
    this.renderApp();
  },

  // ==========================================================================
  // 4. AGENDAMENTO, CARTÕES AMARELOS/VERDES, NOTIFICAÇÕES E CALCULADORA (Seção 3)
  // ==========================================================================
  viewAgendamento() {
    const core = window.AmadeusCore;
    const isAdmin = core.isAdmin();
    const canCreate = core.canCreate();
    const lista = [...core.db.agendamentos].sort((a, b) => `${a.data} ${a.horario}`.localeCompare(`${b.data} ${b.horario}`));

    return `
      <div class="page-header-clean">
        <div class="page-header-info">
          <div class="page-header-title">
            📅 Agendamento de Atividades &amp; Lembretes
            <span class="page-header-badge">Cronograma Inteligente</span>
          </div>
          <div class="page-header-sub">Gestão visual por cartões, notificações automáticas 2h antes e calculadora integrada</div>
        </div>
        <div class="page-header-actions">
          <button class="btn btn-secondary" onclick="AmadeusCore.solicitarPermissaoNotificacao()">🔔 Ativar Notificações</button>
          <button class="btn btn-amber" onclick="AmadeusViews.testarDisparoLembrete2h()">⚡ Testar Lembrete 2h</button>
        </div>
      </div>

      <div class="agendamento-layout-grid">
        <div class="card">

          ${
            canCreate
              ? `
          <!-- Formulário Rápido de Agendamento -->
          <form onsubmit="AmadeusViews.salvarAgendamento(event)" style="background:var(--slate-50); padding:1rem; border-radius:var(--radius-md); border:1px solid var(--slate-200); margin-bottom:1.25rem;">
            <div class="form-grid">
              <div class="form-group">
                <label>Tarefa Futura / Atividade *</label>
                <input type="text" id="ag-titulo" class="form-control" placeholder="Ex.: Vacinação do lote, Adubação de cobertura..." required />
              </div>
              <div class="form-group">
                <label>Data *</label>
                <input type="date" id="ag-data" class="form-control" value="${new Date().toISOString().slice(0, 10)}" required />
              </div>
              <div class="form-group">
                <label>Horário *</label>
                <input type="time" id="ag-hora" class="form-control" value="09:00" required />
              </div>
              <div class="form-group">
                <label>Responsável *</label>
                <select id="ag-resp" class="form-control">
                  ${core.db.pessoas.map((p) => `<option value="${p.nome}">${p.nome}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Local / Setor *</label>
                <input type="text" id="ag-local" class="form-control" value="Área experimental IF Baiano" required />
              </div>
              <div class="form-group">
                <label>Cor do Cartão *</label>
                <select id="ag-cor" class="form-control">
                  <option value="amarelo">🟡 Cartão Amarelo (Programada / Atenção)</option>
                  <option value="verde">🟢 Cartão Verde (Confirmada / Em Dia)</option>
                </select>
              </div>
            </div>
            <div style="display:flex; gap:0.5rem; align-items:center; justify-content:space-between; flex-wrap:wrap;">
              <input type="text" id="ag-obs" class="form-control" style="flex:1;" placeholder="Observações e insumos necessários..." />
              <button type="submit" class="btn btn-primary">🔔 Agendar e Enviar Notificação</button>
            </div>
          </form>
          `
              : `
          <div class="alert-banner alert-info" style="margin-bottom:1rem;">
            <div>👁️</div>
            <div><strong>Modo Leitor:</strong> Você pode consultar os agendamentos e utilizar a calculadora ao lado. O cadastro de novos agendamentos é exclusivo para Colaboradores e Administradores.</div>
          </div>
          `
          }

          <!-- Exibição dos Cartões Coloridos (Amarelo e Verde) -->
          <div class="schedule-cards-grid">
            ${lista
              .map(
                (ag) => `
              <div class="schedule-card card-${ag.corCartao}">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem;">
                  <span style="font-size:0.78rem; font-weight:800;">
                    📅 ${core.formatDateBR(ag.data)} às ${ag.horario}
                  </span>
                  <span class="role-badge" style="background:rgba(255,255,255,0.7);">
                    ${ag.corCartao === 'verde' ? '🟢 Verde · ' + ag.status : '🟡 Amarelo · ' + ag.status}
                  </span>
                </div>
                <div style="font-size:1.02rem; font-weight:800; margin-bottom:0.35rem;">${ag.titulo}</div>
                <div style="font-size:0.82rem; margin-bottom:0.35rem;">
                  📍 <strong>Local:</strong> ${ag.local}<br/>
                  👤 <strong>Responsável:</strong> ${ag.responsavel}
                </div>
                <div style="font-size:0.78rem; opacity:0.9; margin-bottom:0.65rem;">
                  ${ag.observacoes || 'Sem observações.'}
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; border-top:1px solid rgba(0,0,0,0.1); padding-top:0.5rem;">
                  <span style="font-size:0.7rem;">
                    🔔 Cadastro: OK · ⏰ 2h: ${ag.lembrete2hEnviado ? 'Enviado' : 'Ativo'}
                  </span>
                  <div style="display:flex; gap:0.25rem;">
                    ${
                      isAdmin
                        ? `
                      <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.alternarCorCartao('${ag.id}')" title="Alternar entre Amarelo e Verde">🎨</button>
                      <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalEditarAgendamento('${ag.id}')" title="Editar agendamento (Admin)">✏️</button>
                      <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirAgendamento('${ag.id}')" title="Excluir agendamento (Admin)">🗑️</button>
                    `
                        : `<span style="font-size:0.7rem;">🔒 Admin</span>`
                    }
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <!-- Calculadora Rural Integrada na Área de Agendamento (Requisito Seção 3) -->
        <div class="calc-box">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
            <strong style="font-size:0.92rem;">🧮 Calculadora de Agendamento</strong>
            <span style="font-size:0.72rem; color:var(--green-400);">Insumos / Área / Ração</span>
          </div>
          <div class="calc-display" id="calc-screen">${core.calcExpression}</div>
          <div class="calc-keys">
            <button class="calc-key op" onclick="AmadeusViews.calcInput('C')">C</button>
            <button class="calc-key op" onclick="AmadeusViews.calcInput('(')">(</button>
            <button class="calc-key op" onclick="AmadeusViews.calcInput(')')">)</button>
            <button class="calc-key op" onclick="AmadeusViews.calcInput('/')">÷</button>

            <button class="calc-key" onclick="AmadeusViews.calcInput('7')">7</button>
            <button class="calc-key" onclick="AmadeusViews.calcInput('8')">8</button>
            <button class="calc-key" onclick="AmadeusViews.calcInput('9')">9</button>
            <button class="calc-key op" onclick="AmadeusViews.calcInput('*')">×</button>

            <button class="calc-key" onclick="AmadeusViews.calcInput('4')">4</button>
            <button class="calc-key" onclick="AmadeusViews.calcInput('5')">5</button>
            <button class="calc-key" onclick="AmadeusViews.calcInput('6')">6</button>
            <button class="calc-key op" onclick="AmadeusViews.calcInput('-')">−</button>

            <button class="calc-key" onclick="AmadeusViews.calcInput('1')">1</button>
            <button class="calc-key" onclick="AmadeusViews.calcInput('2')">2</button>
            <button class="calc-key" onclick="AmadeusViews.calcInput('3')">3</button>
            <button class="calc-key op" onclick="AmadeusViews.calcInput('+')">+</button>

            <button class="calc-key" onclick="AmadeusViews.calcInput('0')">0</button>
            <button class="calc-key" onclick="AmadeusViews.calcInput('.')">.</button>
            <button class="calc-key eq" onclick="AmadeusViews.calcInput('=')">=</button>
          </div>
          <div style="margin-top:0.75rem; font-size:0.75rem; color:var(--slate-300);">
            <strong>Histórico de cálculos:</strong>
            <div id="calc-history" style="max-height:90px; overflow-y:auto; margin-top:0.25rem;">
              ${core.calcHistory.length ? core.calcHistory.map((h) => `<div>• ${h}</div>`).join('') : '<div>Nenhum cálculo recente.</div>'}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  abrirModalEditarAgendamento(agId) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('editar um agendamento já lançado')) return;
    const ag = core.db.agendamentos.find((x) => x.id === agId);
    if (!ag) return;

    this.abrirModalGenerico(
      '✏️ Editar Agendamento (Admin)',
      `
        <form onsubmit="AmadeusViews.salvarEdicaoAgendamento(event, '${ag.id}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Título da Tarefa *</label>
              <input type="text" id="ed-ag-titulo" class="form-control" value="${ag.titulo}" required />
            </div>
            <div class="form-group">
              <label>Data *</label>
              <input type="date" id="ed-ag-data" class="form-control" value="${ag.data}" required />
            </div>
            <div class="form-group">
              <label>Horário *</label>
              <input type="time" id="ed-ag-hora" class="form-control" value="${ag.horario}" required />
            </div>
            <div class="form-group">
              <label>Responsável *</label>
              <input type="text" id="ed-ag-resp" class="form-control" value="${ag.responsavel}" required />
            </div>
            <div class="form-group">
              <label>Local *</label>
              <input type="text" id="ed-ag-local" class="form-control" value="${ag.local}" required />
            </div>
            <div class="form-group">
              <label>Cor do Cartão *</label>
              <select id="ed-ag-cor" class="form-control">
                <option value="amarelo" ${ag.corCartao === 'amarelo' ? 'selected' : ''}>🟡 Cartão Amarelo</option>
                <option value="verde" ${ag.corCartao === 'verde' ? 'selected' : ''}>🟢 Cartão Verde</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Observações</label>
            <input type="text" id="ed-ag-obs" class="form-control" value="${ag.observacoes || ''}" />
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Alterações</button>
          </div>
        </form>
      `
    );
  },

  salvarEdicaoAgendamento(e, agId) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.requireAdmin()) return;
    const ag = core.db.agendamentos.find((x) => x.id === agId);
    if (!ag) return;
    ag.titulo = document.getElementById('ed-ag-titulo').value.trim();
    ag.data = document.getElementById('ed-ag-data').value;
    ag.horario = document.getElementById('ed-ag-hora').value;
    ag.responsavel = document.getElementById('ed-ag-resp').value.trim();
    ag.local = document.getElementById('ed-ag-local').value.trim();
    ag.corCartao = document.getElementById('ed-ag-cor').value;
    ag.status = ag.corCartao === 'verde' ? 'Confirmada' : 'Agendada';
    ag.observacoes = document.getElementById('ed-ag-obs').value.trim();
    core.saveDatabase(`Editou agendamento: ${ag.titulo}`);
    this.fecharModal();
    core.toast('Agendamento atualizado com sucesso!');
    this.renderApp();
  },

  calcInput(tecla) {
    const core = window.AmadeusCore;
    if (tecla === 'C') {
      core.calcExpression = '0';
    } else if (tecla === '=') {
      try {
        const limpo = core.calcExpression.replace(/[^0-9+\-*/().]/g, '');
        const resultado = Function(`"use strict"; return (${limpo})`)();
        const formatado = Number.isFinite(resultado) ? Number(resultado.toFixed(4)).toString() : 'Erro';
        core.calcHistory.unshift(`${core.calcExpression} = ${formatado}`);
        core.calcExpression = formatado;
      } catch (_) {
        core.calcExpression = 'Erro';
      }
    } else {
      if (core.calcExpression === '0' || core.calcExpression === 'Erro') {
        core.calcExpression = tecla;
      } else {
        core.calcExpression += tecla;
      }
    }
    const screen = document.getElementById('calc-screen');
    if (screen) screen.textContent = core.calcExpression;
    const hist = document.getElementById('calc-history');
    if (hist) {
      hist.innerHTML = core.calcHistory.map((h) => `<div>• ${h}</div>`).join('');
    }
  },

  salvarAgendamento(e) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.requireCreate('criar um novo agendamento')) return;
    const novo = {
      id: 'agd-' + Date.now(),
      titulo: document.getElementById('ag-titulo').value.trim(),
      data: document.getElementById('ag-data').value,
      horario: document.getElementById('ag-hora').value,
      responsavel: document.getElementById('ag-resp').value,
      local: document.getElementById('ag-local').value.trim(),
      corCartao: document.getElementById('ag-cor').value,
      status: document.getElementById('ag-cor').value === 'verde' ? 'Confirmada' : 'Agendada',
      notificadoCadastro: true,
      lembrete2hEnviado: false,
      observacoes: document.getElementById('ag-obs').value.trim()
    };
    core.db.agendamentos.push(novo);
    core.saveDatabase(`Agendou: ${novo.titulo}`);
    core.dispararNotificacaoSistema(
      'Novo Agendamento Registrado (AMADEUS)',
      `"${novo.titulo}" agendado para ${core.formatDateBR(novo.data)} às ${novo.horario} (${novo.responsavel}). Lembrete automático programado para 2h antes.`
    );
    this.renderApp();
  },

  alternarCorCartao(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('alterar o status de cartões agendados')) return;
    const ag = core.db.agendamentos.find((x) => x.id === id);
    if (!ag) return;
    ag.corCartao = ag.corCartao === 'amarelo' ? 'verde' : 'amarelo';
    ag.status = ag.corCartao === 'verde' ? 'Confirmada / Concluída' : 'Agendada';
    core.saveDatabase();
    this.renderApp();
  },

  testarDisparoLembrete2h() {
    const core = window.AmadeusCore;
    const prox = core.db.agendamentos[0];
    if (!prox) {
      core.toast('Nenhuma atividade agendada para testar.', 'aviso');
      return;
    }
    core.dispararNotificacaoSistema(
      '⏰ Lembrete Programado (2 Horas Antes)',
      `Atenção ${prox.responsavel}: "${prox.titulo}" está programada para ${prox.horario} em ${prox.local}.`
    );
  },

  excluirAgendamento(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir agendamentos já lançados')) return;
    const idx = core.db.agendamentos.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const item = core.db.agendamentos[idx];
    core.registrarExclusao('Agendamentos', item, item.titulo);
    core.db.agendamentos.splice(idx, 1);
    core.saveDatabase();
    core.toast('Agendamento movido para o Histórico de Exclusões.');
    this.renderApp();
  },

  // ==========================================================================
  // 5. CADASTRO E GESTÃO DE PESSOAS + BIOMETRIA (Seção 4)
  // ==========================================================================
  viewPessoas() {
    const core = window.AmadeusCore;
    const isAdmin = core.isAdmin();
    const canCreate = core.canCreate();
    const db = core.db;

    const totalPessoas = db.pessoas.length;
    const totalBioAtivas = db.pessoas.filter((p) => p.biometriaCadastrada).length;
    const totalServicos = db.atividades.length;

    return `
      <div class="page-header-clean">
        <div class="page-header-info">
          <div class="page-header-title">
            👥 Equipe &amp; Ponto Biométrico
            <span class="page-header-badge">Recursos Humanos &amp; Campo</span>
          </div>
          <div class="page-header-sub">Gestão de colaboradores, acompanhamento de horas trabalhadas, serviços e validação biométrica</div>
        </div>
        <div class="page-header-actions">
          ${
            canCreate
              ? `<button class="btn btn-primary" onclick="AmadeusViews.abrirModalPessoa()">➕ Cadastrar Pessoa</button>`
              : `<span class="status-pill">👁️ Somente Leitura</span>`
          }
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Colaboradores Cadastrados</div>
          <div class="kpi-value">${totalPessoas}</div>
          <div class="kpi-sub">Equipe de campo e pesquisa</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Biometrias Ativas</div>
          <div class="kpi-value">${totalBioAtivas}</div>
          <div class="kpi-sub">Ponto biométrico habilitado</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Serviços no Diário</div>
          <div class="kpi-value">${totalServicos}</div>
          <div class="kpi-sub">Atividades rurais registradas</div>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nome / Trabalhador</th>
                <th>Função & Vínculo</th>
                <th>Setor</th>
                <th>Atividades</th>
                <th>Leituras Chuva</th>
                <th>Carga Horária Total</th>
                <th>Status Biométrico</th>
                <th>Ações & Relatórios</th>
              </tr>
            </thead>
            <tbody>
              ${db.pessoas
                .map((p) => {
                  const atvs = db.atividades.filter((a) => (a.responsaveisIds || []).includes(p.id));
                  const hAtv = atvs.reduce((s, a) => s + (Number(a.horasTrabalhadas) || 0), 0);
                  const hTotal = (Number(p.horasBase) || 0) + hAtv;
                  const chuvasCnt = db.chuvas.filter(
                    (c) =>
                      (c.responsavel || '').toLowerCase().includes(p.nome.toLowerCase()) ||
                      (c.observacao || '').toLowerCase().includes(p.nome.toLowerCase())
                  ).length;

                  return `
                    <tr>
                      <td>
                        <strong>${p.nome}</strong>
                        <div style="font-size:0.75rem; color:var(--slate-500);">${p.documento || ''}</div>
                      </td>
                      <td>${p.funcao}<br/><span style="font-size:0.75rem; color:var(--slate-500);">${p.vinculo}</span></td>
                      <td><span class="role-badge role-comum">${p.setor}</span></td>
                      <td>${atvs.length} serviço(s)</td>
                      <td>${chuvasCnt} leitura(s)</td>
                      <td><strong style="color:var(--green-800); font-size:0.95rem;">${hTotal.toFixed(1)} h</strong></td>
                      <td>
                        ${
                          p.biometriaCadastrada
                            ? `<span style="color:var(--green-700); font-weight:700; font-size:0.78rem;">✅ Ativa (${p.biometriaId})</span>`
                            : `<span style="color:var(--amber-600); font-weight:600; font-size:0.78rem;">⚠️ Não capturada</span>`
                        }
                      </td>
                      <td>
                        <div style="display:flex; gap:0.25rem; flex-wrap:wrap;">
                          ${
                            canCreate
                              ? `
                            <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalBiometria('${p.id}')" title="Registrar Ponto Biométrico">
                              🖐️ Biometria
                            </button>
                          `
                              : ''
                          }
                          <button class="btn btn-sm btn-secondary" onclick="AmadeusCore.exportarRelatorioPessoaPDF('${p.id}')" title="Gerar Relatório de Horas em PDF">
                            📄 PDF
                          </button>
                          ${
                            isAdmin
                              ? `
                            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalPessoa('${p.id}')" title="Editar cadastro (Admin)">✏️</button>
                            <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirPessoa('${p.id}')" title="Excluir pessoa (Admin)">🗑️</button>
                          `
                              : ''
                          }
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Log de Registros Biométricos de Agricultura e Pecuária -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">🖐️ Histórico de Registros Biométricos (Agricultura e Pecuária)</div>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Data e Hora</th>
                <th>Trabalhador / Pessoa</th>
                <th>Setor Validado</th>
                <th>Operação</th>
                <th>Local</th>
                <th>Assinatura / Hash Biométrico</th>
                <th>Método</th>
                ${isAdmin ? '<th>Ação</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${db.registrosBiometricos
                .map(
                  (rb) => `
                <tr>
                  <td>${new Date(rb.dataHora).toLocaleString('pt-BR')}</td>
                  <td><strong>${rb.pessoaNome}</strong></td>
                  <td><span class="role-badge role-comum">${rb.setor}</span></td>
                  <td>${rb.tipo}</td>
                  <td>${rb.local}</td>
                  <td><code>${rb.hashAssinatura}</code></td>
                  <td style="font-size:0.78rem;">${rb.metodo}</td>
                  ${
                    isAdmin
                      ? `<td><button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirRegistroBiometrico('${rb.id}')">🗑️</button></td>`
                      : ''
                  }
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  abrirModalBiometria(pessoaId) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('registrar ponto biométrico')) return;
    const p = core.db.pessoas.find((x) => x.id === pessoaId);
    if (!p) return;

    this.abrirModalGenerico(
      `🖐️ Captura e Registro Biométrico — ${p.nome}`,
      `
        <div class="alert-banner alert-info">
          <div>🖐️</div>
          <div>
            <strong>Módulo Biométrico para Agricultura e Pecuária:</strong><br/>
            Valida a identidade do colaborador via autenticador biométrico do dispositivo (WebAuthn / Impressão Digital / PIN) e gera um hash criptográfico SHA-256 auditável vinculado ao registro rural.
          </div>
        </div>
        <form onsubmit="AmadeusViews.confirmarBiometriaModal(event, '${p.id}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Modalidade / Setor *</label>
              <select id="bio-setor" class="form-control">
                <option value="Agricultura">🌱 Agricultura (Campo / Irrigação / Cultivo)</option>
                <option value="Pecuária">🐄 Pecuária (Manejo / Pesagem / Trato Animal)</option>
                <option value="Agricultura e Pecuária">🚜 Agricultura e Pecuária (Integrado)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Tipo de Registro *</label>
              <select id="bio-tipo" class="form-control">
                <option value="Início de Turno / Presença no Campo">Início de Turno / Presença no Campo</option>
                <option value="Conclusão de Manejo / Pesagem">Conclusão de Manejo / Pesagem</option>
                <option value="Coleta Pluviométrica Auditada">Coleta Pluviométrica Auditada</option>
                <option value="Cadastro / Renovação de Digital Biométrica">Cadastro / Renovação de Digital Biométrica</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Local da Captura</label>
            <input type="text" id="bio-local" class="form-control" value="Área experimental IF Baiano" required />
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">🖐️ Validar Biometria Agora</button>
          </div>
        </form>
      `
    );
  },

  confirmarBiometriaModal(e, pessoaId) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.requireCreate('registrar ponto biométrico')) return;
    const p = core.db.pessoas.find((x) => x.id === pessoaId);
    if (!p) return;
    const setor = document.getElementById('bio-setor').value;
    const tipo = document.getElementById('bio-tipo').value;
    const local = document.getElementById('bio-local').value;
    this.fecharModal();
    core.autenticarBiometriaDispositivo(p, setor, tipo, local);
  },

  abrirModalPessoa(pessoaId = null) {
    const core = window.AmadeusCore;
    if (pessoaId && !core.requireAdmin('editar o cadastro de uma pessoa')) return;
    if (!pessoaId && !core.requireCreate('cadastrar uma nova pessoa')) return;
    const existente = pessoaId ? core.db.pessoas.find((p) => p.id === pessoaId) : null;
    const item = existente || {
      nome: '',
      funcao: '',
      setor: 'Agricultura e Pecuária',
      vinculo: 'Colaborador',
      documento: '',
      horasBase: 0
    };

    this.abrirModalGenerico(
      existente ? `✏️ Editar Cadastro — ${item.nome} (Admin)` : '➕ Cadastrar Pessoa / Trabalhador na Propriedade',
      `
        <form onsubmit="AmadeusViews.salvarPessoa(event, '${existente ? existente.id : ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Nome Completo *</label>
              <input type="text" id="pes-nome" class="form-control" value="${item.nome}" required />
            </div>
            <div class="form-group">
              <label>Função / Cargo *</label>
              <input type="text" id="pes-funcao" class="form-control" value="${item.funcao}" placeholder="Ex.: Técnico Agrícola, Bolsista..." required />
            </div>
            <div class="form-group">
              <label>Setor de Atuação *</label>
              <select id="pes-setor" class="form-control">
                <option value="Agricultura e Pecuária" ${item.setor === 'Agricultura e Pecuária' ? 'selected' : ''}>Agricultura e Pecuária</option>
                <option value="Agricultura" ${item.setor === 'Agricultura' ? 'selected' : ''}>Agricultura</option>
                <option value="Pecuária" ${item.setor === 'Pecuária' ? 'selected' : ''}>Pecuária</option>
                <option value="Pesquisa e Ensino" ${item.setor === 'Pesquisa e Ensino' ? 'selected' : ''}>Pesquisa e Ensino</option>
              </select>
            </div>
            <div class="form-group">
              <label>Vínculo *</label>
              <input type="text" id="pes-vinculo" class="form-control" value="${item.vinculo}" required />
            </div>
            <div class="form-group">
              <label>Matrícula / Documento</label>
              <input type="text" id="pes-doc" class="form-control" value="${item.documento || ''}" />
            </div>
            <div class="form-group">
              <label>Carga Horária Base Acumulada (h)</label>
              <input type="number" step="0.5" min="0" id="pes-horas" class="form-control" value="${item.horasBase || 0}" />
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Pessoa</button>
          </div>
        </form>
      `
    );
  },

  salvarPessoa(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (idExistente && !core.requireAdmin('editar pessoa')) return;
    if (!idExistente && !core.requireCreate('cadastrar pessoa')) return;

    if (idExistente) {
      const p = core.db.pessoas.find((x) => x.id === idExistente);
      if (p) {
        p.nome = document.getElementById('pes-nome').value.trim();
        p.funcao = document.getElementById('pes-funcao').value.trim();
        p.setor = document.getElementById('pes-setor').value;
        p.vinculo = document.getElementById('pes-vinculo').value.trim();
        p.documento = document.getElementById('pes-doc').value.trim();
        p.horasBase = parseFloat(document.getElementById('pes-horas').value) || 0;
      }
    } else {
      core.db.pessoas.push({
        id: 'pes-' + Date.now(),
        nome: document.getElementById('pes-nome').value.trim(),
        funcao: document.getElementById('pes-funcao').value.trim(),
        setor: document.getElementById('pes-setor').value,
        vinculo: document.getElementById('pes-vinculo').value.trim(),
        documento: document.getElementById('pes-doc').value.trim(),
        horasBase: parseFloat(document.getElementById('pes-horas').value) || 0,
        biometriaCadastrada: false,
        biometriaId: ''
      });
    }
    core.saveDatabase('Salvou cadastro de pessoa');
    this.fecharModal();
    core.toast('Cadastro de pessoa salvo com sucesso!');
    this.renderApp();
  },

  excluirPessoa(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir uma pessoa cadastrada')) return;
    const idx = core.db.pessoas.findIndex((p) => p.id === id);
    if (idx === -1) return;
    const item = core.db.pessoas[idx];
    core.registrarExclusao('Pessoas', item, item.nome);
    core.db.pessoas.splice(idx, 1);
    core.saveDatabase();
    core.toast('Pessoa removida e enviada ao Histórico de Exclusões.');
    this.renderApp();
  },

  excluirRegistroBiometrico(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir registros biométricos')) return;
    const idx = core.db.registrosBiometricos.findIndex((r) => r.id === id);
    if (idx === -1) return;
    core.db.registrosBiometricos.splice(idx, 1);
    core.saveDatabase();
    core.toast('Registro biométrico excluído pelo Admin.');
    this.renderApp();
  },

  // ==========================================================================
  // 6. CONTROLE DO MÓDULO ANIMAIS: REBANHO & GMD, SANIDADE & PASTAGENS/BEBEDOUROS
  // ==========================================================================
  animaisSubTab: 'rebanho', // 'rebanho' | 'lotes' | 'sanidade' | 'pastagens'

  setAnimaisSubTab(aba) {
    this.animaisSubTab = aba;
    this.renderMainContent();
  },

  viewAnimais() {
    const core = window.AmadeusCore;
    const isAdmin = core.isAdmin();
    const canCreate = core.canCreate();
    const animais = core.db.animais || [];
    const lotesPasto = core.db.lotesPasto || [];
    const checkSanidade = core.db.checkSanidade || [];
    const pastagens = core.db.pastagens || [];
    const sub = this.animaisSubTab || 'rebanho';

    const selecionado = core.animalSelecionadoId ? animais.find((a) => a.id === core.animalSelecionadoId) : null;
    const m = selecionado ? core.calcularMetricasAnimal(selecionado) : null;
    const isFullscreen = core.chartFullscreenId === 'gmd-chart';

    // KPIs Gerais do Módulo de Animais
    const gmds = animais.map((a) => core.calcularMetricasAnimal(a).gmdGlobal);
    const gmdMedio = gmds.length > 0 ? gmds.reduce((s, v) => s + v, 0) / gmds.length : 0;
    const mediaAlturaPasto = pastagens.length > 0 ? pastagens.reduce((s, p) => s + (Number(p.alturaMediaCm) || 0), 0) / pastagens.length : 0;
    const totalAreaPasto = pastagens.reduce((s, p) => s + (Number(p.areaHa) || 0), 0);
    const totalSemLote = animais.filter((a) => !a.lote || a.lote.trim() === '' || a.lote.toLowerCase() === 'sem lote').length;

    return `
      <!-- Cabeçalho Clean do Módulo de Animais -->
      <div class="page-header-clean">
        <div>
          <div class="page-title">
            🐄 Animais — Rebanho, Lotes &amp; Pastagens
            <span class="role-badge role-comum" style="font-size:0.72rem; font-weight:700;">Zootecnia IF Baiano</span>
          </div>
          <div class="page-subtitle">
            Acompanhamento zootécnico integrado · Ganho Médio Diário (GMD), montagem de lotes e rotação de pastagens
          </div>
        </div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
          ${
            canCreate
              ? `
            <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalAnimal()" style="font-size:0.8rem;">
              ➕ Cadastrar Animal
            </button>
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalCriarLotePasto()" style="font-size:0.8rem;">
              🏷️ Novo Lote
            </button>
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalChecklistSanidade()" style="font-size:0.8rem;">
              📋 Checklist Sanidade
            </button>
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalAvaliacaoPastagem()" style="font-size:0.8rem;">
              🌱 Avaliar Pasto
            </button>
          `
              : `<span class="status-pill">👁️ Leitor</span>`
          }
        </div>
      </div>

      <!-- KPIs Zootécnicos e de Manejo do Rebanho (Clean Cards) -->
      <div class="kpi-grid">
        <div class="kpi-card" onclick="AmadeusViews.setAnimaisSubTab('rebanho')" style="cursor:pointer;">
          <div class="kpi-label">Rebanho Monitorado</div>
          <div class="kpi-value">${animais.length} animais</div>
          <div class="kpi-sub">Cadastrados no campus</div>
        </div>
        <div class="kpi-card" onclick="AmadeusViews.setAnimaisSubTab('lotes')" style="cursor:pointer; border-left-color:#f59e0b;">
          <div class="kpi-label">Lotes Formados</div>
          <div class="kpi-value">${lotesPasto.length} lotes</div>
          <div class="kpi-sub">${totalSemLote > 0 ? `⚠️ ${totalSemLote} sem lote atribuído` : 'Todos em lote exclusivo'}</div>
        </div>
        <div class="kpi-card blue" onclick="AmadeusViews.setAnimaisSubTab('rebanho')" style="cursor:pointer;">
          <div class="kpi-label">GMD Médio</div>
          <div class="kpi-value" style="color:${gmdMedio >= 0 ? '#0284c7' : '#d97706'};">${gmdMedio >= 0 ? '+' : ''}${gmdMedio.toFixed(3)} kg/d</div>
          <div class="kpi-sub">Ganho de peso consolidado</div>
        </div>
        <div class="kpi-card amber" onclick="AmadeusViews.setAnimaisSubTab('sanidade')" style="cursor:pointer;">
          <div class="kpi-label">Checklists Sanidade</div>
          <div class="kpi-value" style="color:#d97706;">${checkSanidade.length}</div>
          <div class="kpi-sub">Vistorias sanitárias e bebedouros</div>
        </div>
        <div class="kpi-card" onclick="AmadeusViews.setAnimaisSubTab('pastagens')" style="cursor:pointer; border-left-color:#16a34a;">
          <div class="kpi-label">Piquetes / Pastagens</div>
          <div class="kpi-value" style="color:#166534;">${pastagens.length} piquetes</div>
          <div class="kpi-sub">Altura média: <strong>${mediaAlturaPasto.toFixed(0)} cm</strong> (${totalAreaPasto.toFixed(1)} ha)</div>
        </div>
      </div>

      <!-- Sub-navegação em Segmented Control (Pills Modernas) -->
      <div class="clean-tabs-nav">
        <button class="clean-tab ${sub === 'rebanho' ? 'active' : ''}" onclick="AmadeusViews.setAnimaisSubTab('rebanho')">
          🐄 Rebanho &amp; GMD (${animais.length})
        </button>
        <button class="clean-tab ${sub === 'lotes' ? 'active' : ''}" onclick="AmadeusViews.setAnimaisSubTab('lotes')">
          🏷️ Formação de Lotes (${lotesPasto.length})
        </button>
        <button class="clean-tab ${sub === 'sanidade' ? 'active' : ''}" onclick="AmadeusViews.setAnimaisSubTab('sanidade')">
          📋 Sanidade &amp; Bebedouros (${checkSanidade.length})
        </button>
        <button class="clean-tab ${sub === 'pastagens' ? 'active' : ''}" onclick="AmadeusViews.setAnimaisSubTab('pastagens')">
          🌾 Pastagens &amp; Altura (${pastagens.length})
        </button>
      </div>

      ${
        sub === 'rebanho'
          ? this.renderSubTabRebanhoGMD(animais, selecionado, m, isFullscreen, canCreate, isAdmin)
          : sub === 'lotes'
          ? this.renderSubTabLotesPasto(animais, lotesPasto, pastagens, canCreate, isAdmin)
          : sub === 'sanidade'
          ? this.renderSubTabChecklistSanidade(checkSanidade, canCreate, isAdmin)
          : this.renderSubTabPastagensBebedouros(pastagens, canCreate, isAdmin)
      }
    `;
  },

  abrirModalFormulaGMD() {
    const modal = `
      <div class="modal-overlay" onclick="if(event.target===this) AmadeusViews.fecharModal()">
        <div class="modal-dialog modal-md" style="max-width:540px;">
          <div class="modal-header">
            <div class="modal-title">📐 Metodologia de Cálculo — Ganho Médio Diário (GMD)</div>
            <button class="modal-close" onclick="AmadeusViews.fecharModal()">&times;</button>
          </div>
          <div class="modal-body" style="font-size:0.9rem; color:var(--slate-700); line-height:1.6;">
            <p style="margin-bottom:0.75rem;">
              O <strong>GMD (Ganho Médio Diário)</strong> é o índice zootécnico padrão ouro na pecuária de corte e leite para avaliar a eficiência do ganho de peso corporal ao longo do tempo.
            </p>
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-left:4px solid var(--green-600); padding:0.85rem 1rem; border-radius:8px; margin:0.9rem 0; font-family:monospace; font-size:0.92rem; color:var(--slate-800);">
              <strong>GMD (kg/dia) = (Peso Final − Peso Inicial) ÷ Dias no Intervalo</strong>
            </div>
            <div style="display:flex; flex-direction:column; gap:0.6rem; margin-bottom:1rem; font-size:0.85rem; color:var(--slate-600);">
              <div><strong>• GMD Global:</strong> Calcula o desempenho médio acumulado desde a pesagem de entrada (base inicial) até a data mais recente.</div>
              <div><strong>• GMD do Período:</strong> Avalia o ganho específico entre duas pesagens consecutivas, capturando a resposta zootécnica direta à rotação de pastagem, suplementação ou estacionalidade climática.</div>
            </div>
            <div style="background:#ecfdf5; border:1px solid #a7f3d0; padding:0.75rem 0.9rem; border-radius:8px; font-size:0.82rem; color:#065f46;">
              💡 <em>Norma técnica em conformidade com as diretrizes da Embrapa Gado de Corte & Sociedade Brasileira de Zootecnia (SBZ).</em>
            </div>
          </div>
          <div class="modal-footer" style="display:flex; justify-content:flex-end;">
            <button class="btn btn-primary" onclick="AmadeusViews.fecharModal()">Entendi, Fechar</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('modal-root').innerHTML = modal;
  },

  buscaAnimalTermo: '',
  mostrarListaFiltrada: false,
  gmdChartMode: 'spline', // 'spline' | 'bars'

  aoDigitarBuscaAnimal(valor) {
    this.buscaAnimalTermo = valor;
  },

  executarBuscaAnimal() {
    const input = document.getElementById('gmd-busca-input');
    if (input) {
      this.buscaAnimalTermo = input.value.trim();
    }
    this.mostrarListaFiltrada = true;
    this.renderMainContent();
  },

  toggleFiltrarAnimais() {
    this.mostrarListaFiltrada = !this.mostrarListaFiltrada;
    this.renderMainContent();
  },

  fecharListaFiltrada() {
    this.mostrarListaFiltrada = false;
    this.buscaAnimalTermo = '';
    this.renderMainContent();
  },

  limparBuscaAnimal() {
    this.buscaAnimalTermo = '';
    this.renderMainContent();
  },

  selecionarAnimalParaGrafico(id) {
    window.AmadeusCore.animalSelecionadoId = id;
    this.renderMainContent();
    setTimeout(() => {
      const el = document.getElementById('gmd-telemetry-stage');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  },

  desselecionarAnimalGMD() {
    window.AmadeusCore.animalSelecionadoId = null;
    this.renderMainContent();
  },

  setGmdChartMode(mode) {
    this.gmdChartMode = mode;
    this.renderMainContent();
  },

  inspecionarPontoGMD(idx, data, peso, ganho, gmd, obs) {
    const elData = document.getElementById('hud-gmd-data');
    const elPeso = document.getElementById('hud-gmd-peso');
    const elGanho = document.getElementById('hud-gmd-ganho');
    const elGmd = document.getElementById('hud-gmd-taxa');
    const elObs = document.getElementById('hud-gmd-obs');
    if (elData) elData.innerText = data;
    if (elPeso) elPeso.innerText = peso + ' kg';
    if (elGanho) elGanho.innerText = ganho;
    if (elGmd) elGmd.innerText = gmd;
    if (elObs) elObs.innerText = obs || 'Pesagem regular sem observações';
  },

  renderGraficoZootecnicoAvancado(selecionado, m, isFullscreen) {
    const core = window.AmadeusCore;
    const formatGmd = (v) => (v > 0 ? `+${v.toFixed(3)}` : v.toFixed(3));
    const formatKg = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1));

    const historico = m.historicoDetalhado || [];
    const mode = this.gmdChartMode || 'spline';

    if (historico.length === 0) {
      return `
        <div class="gmd-tech-stage" id="gmd-telemetry-stage">
          <div style="text-align:center; padding:2.5rem 1rem; color:#94a3b8;">
            <div style="font-size:2.2rem; margin-bottom:0.5rem;">⚖️</div>
            <div style="font-size:1.05rem; font-weight:700; color:#fff;">Nenhuma pesagem cadastrada</div>
            <p style="font-size:0.85rem; margin-top:0.35rem; color:#94a3b8;">Registre a primeira pesagem corporal para inicializar a telemetria deste animal.</p>
            <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalPesagem('${selecionado.id}')" style="margin-top:0.9rem;">
              ⚖️ Registrar 1ª Pesagem
            </button>
          </div>
        </div>
      `;
    }

    const lastP = historico[historico.length - 1];

    // Dimensões SVG Responsivas
    const svgW = 860;
    const svgH = 320;
    const padTop = 45;
    const padBottom = 52;
    const padLeft = 65;
    const padRight = 85;
    const plotW = svgW - padLeft - padRight;
    const plotH = svgH - padTop - padBottom;
    const baseY = padTop + plotH;

    // Escala de Pesos (kg)
    const pesos = historico.map((h) => h.peso);
    let minP = Math.floor(Math.min(...pesos) * 0.96);
    let maxP = Math.ceil(Math.max(...pesos) * 1.04);
    if (maxP <= minP) maxP = minP + 20;
    const rangeP = maxP - minP;

    // Mapeamento dos pontos
    const n = historico.length;
    const availW = n > 1 ? plotW - 75 : plotW;
    const pts = historico.map((p, i) => {
      const x = padLeft + (n > 1 ? (i / (n - 1)) * availW : plotW / 2);
      const y = padTop + plotH - ((p.peso - minP) / rangeP) * plotH;
      return {
        x,
        y,
        peso: p.peso,
        data: core.formatDateBR(p.data),
        gmd: i > 0 ? formatGmd(p.gmdPeriodo) + ' kg/d' : 'Base Inicial',
        ganho: i > 0 ? formatKg(p.ganhoPeriodo) + ' kg' : '0.0 kg',
        obs: p.observacao || 'Pesagem regular',
        idx: i
      };
    });

    // Construção de Curva Spline Laser (Catmull-Rom para Bézier Cúbica)
    let splinePath = '';
    let areaPath = '';
    let projSvg = '';

    if (pts.length > 1) {
      splinePath = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i === 0 ? 0 : i - 1];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2] || p2;
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        splinePath += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
      }
      areaPath = `${splinePath} L ${pts[pts.length - 1].x.toFixed(1)},${baseY} L ${pts[0].x.toFixed(1)},${baseY} Z`;

      // Projeção futura (+30 dias com base no GMD)
      const lastPt = pts[pts.length - 1];
      const gmdVal = m.gmdGlobal || 0;
      const projPeso = Math.max(minP, lastPt.peso + (gmdVal * 30));
      const projX = Math.min(svgW - 20, lastPt.x + 72);
      const projY = Math.max(padTop, Math.min(baseY, padTop + plotH - ((projPeso - minP) / rangeP) * plotH));

      projSvg = `
        <line x1="${lastPt.x.toFixed(1)}" y1="${lastPt.y.toFixed(1)}" x2="${projX.toFixed(1)}" y2="${projY.toFixed(1)}"
          stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="5 4" opacity="0.95" filter="url(#gmdCyanGlow)" />
        <circle cx="${projX.toFixed(1)}" cy="${projY.toFixed(1)}" r="4.5" fill="#38bdf8" />
        <rect x="${(projX - 48).toFixed(1)}" y="${(projY - 26).toFixed(1)}" width="96" height="20" rx="5" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2" />
        <text x="${projX.toFixed(1)}" y="${(projY - 13).toFixed(1)}" fill="#38bdf8" font-size="9" font-weight="bold" text-anchor="middle">
          +30d: ${projPeso.toFixed(1)} kg
        </text>
      `;
    }

    // Linhas de Grade Horizontais
    const gridLines = [0, 0.33, 0.66, 1]
      .map((pct) => {
        const val = minP + rangeP * pct;
        const y = padTop + plotH - pct * plotH;
        return `
        <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${svgW - padRight + 70}" y2="${y.toFixed(1)}" stroke="#1e293b" stroke-dasharray="3 3" />
        <text x="${padLeft - 10}" y="${(y + 4).toFixed(1)}" fill="#64748b" font-size="10" font-weight="bold" text-anchor="end">${val.toFixed(0)} kg</text>
      `;
      })
      .join('');

    // Conteúdo Gráfico
    let mainVisual = '';
    if (mode === 'spline') {
      mainVisual = `
        ${areaPath ? `<path d="${areaPath}" fill="url(#gmdAreaGrad)" />` : ''}
        ${splinePath ? `<path d="${splinePath}" fill="none" stroke="url(#gmdLineGrad)" stroke-width="3.5" filter="url(#gmdNeonGlow)" />` : ''}
        ${projSvg}

        ${pts
          .map(
            (p) => `
          <g style="cursor:pointer;"
            onclick="AmadeusViews.inspecionarPontoGMD(${p.idx}, '${p.data}', ${p.peso.toFixed(1)}, '${p.ganho}', '${p.gmd}', '${p.obs}')"
            onmouseover="AmadeusViews.inspecionarPontoGMD(${p.idx}, '${p.data}', ${p.peso.toFixed(1)}, '${p.ganho}', '${p.gmd}', '${p.obs}')">
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10" fill="rgba(16, 185, 129, 0.28)" class="svg-pulse-node" />
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#10b981" stroke="#ffffff" stroke-width="2" />
            <text x="${p.x.toFixed(1)}" y="${(p.y - 12).toFixed(1)}" fill="#34d399" font-size="11" font-weight="bold" text-anchor="middle">
              ${p.peso.toFixed(1)} kg
            </text>
            <text x="${p.x.toFixed(1)}" y="${(baseY + 18).toFixed(1)}" fill="#94a3b8" font-size="10" font-weight="600" text-anchor="middle">
              ${p.data}
            </text>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="22" fill="transparent" />
          </g>
        `
          )
          .join('')}
      `;
    } else {
      const maxGmd = Math.max(0.1, ...historico.map((h) => Math.abs(h.gmdPeriodo)));
      const barW = Math.min(65, plotW / (n * 1.5));
      mainVisual = `
        <line x1="${padLeft}" y1="${(baseY - plotH / 2).toFixed(1)}" x2="${svgW - padRight}" y2="${(baseY - plotH / 2).toFixed(1)}" stroke="#334155" stroke-dasharray="4 4" />
        <text x="${padLeft - 8}" y="${(baseY - plotH / 2 + 4).toFixed(1)}" fill="#64748b" font-size="9" text-anchor="end">0.0 kg/d</text>

        ${historico
          .map((p, idx) => {
            const x = padLeft + (idx + 0.5) * (plotW / n);
            const isBase = idx === 0;
            const gmd = p.gmdPeriodo;
            const gmdH = isBase ? 15 : Math.max(12, Math.round((Math.abs(gmd) / maxGmd) * (plotH / 2.3)));
            const isPos = gmd >= 0;
            const zeroY = baseY - plotH / 2;
            const y = isBase ? zeroY - 15 : isPos ? zeroY - gmdH : zeroY;
            const fillGrad = isBase ? 'rgba(100, 116, 139, 0.5)' : isPos ? 'url(#gmdNeonGreenBar)' : 'url(#gmdNeonRedBar)';
            const gmdTxt = isBase ? 'Base' : formatGmd(gmd);
            return `
              <g style="cursor:pointer;"
                onclick="AmadeusViews.inspecionarPontoGMD(${idx}, '${core.formatDateBR(p.data)}', ${p.peso.toFixed(1)}, '${idx > 0 ? formatKg(p.ganhoPeriodo) + ' kg' : '0.0 kg'}', '${gmdTxt} kg/d', '${p.observacao || ''}')">
                <rect x="${(x - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${gmdH}" rx="5" fill="${fillGrad}" />
                <text x="${x.toFixed(1)}" y="${(isPos ? y - 6 : y + gmdH + 12).toFixed(1)}" fill="${isPos ? '#34d399' : '#f87171'}" font-size="10" font-weight="bold" text-anchor="middle">
                  ${gmdTxt}
                </text>
                <text x="${x.toFixed(1)}" y="${(baseY + 18).toFixed(1)}" fill="#94a3b8" font-size="10" text-anchor="middle">
                  ${core.formatDateBR(p.data)}
                </text>
              </g>
            `;
          })
          .join('')}
      `;
    }

    return `
      <div class="gmd-tech-stage" id="gmd-telemetry-stage">
        <div class="gmd-stage-header">
          <div class="gmd-stage-title-wrap">
            <span class="gmd-live-badge">🟢 Telemetria Vetorial Ativa</span>
            <div>
              <div class="gmd-stage-title">Curva Zootécnica &amp; Telemetria Ponderal — ${selecionado.brinco} (${selecionado.nome})</div>
              <div class="gmd-stage-sub">Acompanhamento contínuo de alta precisão com interpolação spline e projeção de crescimento</div>
            </div>
          </div>
          <div class="gmd-stage-actions">
            <button class="gmd-tech-btn ${mode === 'spline' ? 'active' : ''}" onclick="AmadeusViews.setGmdChartMode('spline')">
              📈 Curva Spline Laser
            </button>
            <button class="gmd-tech-btn ${mode === 'bars' ? 'active' : ''}" onclick="AmadeusViews.setGmdChartMode('bars')">
              📊 Histograma GMD
            </button>
            <button class="gmd-tech-btn" onclick="AmadeusViews.toggleChartFullscreen('gmd-chart')">
              ${isFullscreen ? '🗗 Sair da Tela Cheia' : '⛶ Tela Cheia'}
            </button>
          </div>
        </div>

        <!-- HUD de Telemetria Interativo -->
        <div class="gmd-hud-readout">
          <div class="gmd-hud-item">
            <span class="gmd-hud-label">📅 Pesagem Selecionada</span>
            <span class="gmd-hud-val" id="hud-gmd-data">${core.formatDateBR(lastP.data)}</span>
          </div>
          <div class="gmd-hud-item">
            <span class="gmd-hud-label">⚖️ Peso Registrado</span>
            <span class="gmd-hud-val emerald" id="hud-gmd-peso">${lastP.peso.toFixed(1)} kg</span>
          </div>
          <div class="gmd-hud-item">
            <span class="gmd-hud-label">📈 Ganho no Intervalo</span>
            <span class="gmd-hud-val" id="hud-gmd-ganho">${historico.length > 1 ? formatKg(lastP.ganhoPeriodo) + ' kg' : 'Base Inicial'}</span>
          </div>
          <div class="gmd-hud-item">
            <span class="gmd-hud-label">⚡ GMD no Período</span>
            <span class="gmd-hud-val amber" id="hud-gmd-taxa">${historico.length > 1 ? formatGmd(lastP.gmdPeriodo) + ' kg/d' : 'Base Inicial'}</span>
          </div>
          <div class="gmd-hud-item" style="grid-column: span 2;">
            <span class="gmd-hud-label">📝 Anotação de Manejo</span>
            <span class="gmd-hud-val" id="hud-gmd-obs" style="font-size:0.85rem; color:#cbd5e1; font-weight:500;">${lastP.observacao || 'Pesagem regular sem intercorrências'}</span>
          </div>
        </div>

        <!-- SVG Gráfico Vetorial de Alta Precisão -->
        <div class="gmd-svg-container">
          <svg class="gmd-svg-chart" viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="gmdAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#10b981" stop-opacity="0.45" />
                <stop offset="70%" stop-color="#10b981" stop-opacity="0.08" />
                <stop offset="100%" stop-color="#10b981" stop-opacity="0.00" />
              </linearGradient>

              <linearGradient id="gmdLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#059669" />
                <stop offset="50%" stop-color="#10b981" />
                <stop offset="100%" stop-color="#34d399" />
              </linearGradient>

              <linearGradient id="gmdNeonGreenBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#34d399" />
                <stop offset="100%" stop-color="#059669" />
              </linearGradient>

              <linearGradient id="gmdNeonRedBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f87171" />
                <stop offset="100%" stop-color="#b91c1c" />
              </linearGradient>

              <filter id="gmdNeonGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#10b981" flood-opacity="0.55" />
              </filter>
              <filter id="gmdCyanGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#38bdf8" flood-opacity="0.6" />
              </filter>
            </defs>

            ${gridLines}
            ${mainVisual}
          </svg>
        </div>
      </div>
    `;
  },

  renderSubTabRebanhoGMD(animais, selecionado, m, isFullscreen, canCreate, isAdmin) {
    const core = window.AmadeusCore;
    const formatGmd = (v) => (v > 0 ? `+${v.toFixed(3)}` : v.toFixed(3));
    const formatKg = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1));

    const termo = (this.buscaAnimalTermo || '').toLowerCase().trim();
    const animaisFiltrados = termo
      ? animais.filter((a) => (a.brinco || '').toLowerCase().includes(termo) || (a.nome || '').toLowerCase().includes(termo))
      : animais;

    const getSpeciesIcon = (esp) => {
      const e = (esp || '').toLowerCase();
      if (e.includes('bov')) return '🐄';
      if (e.includes('equ') || e.includes('caval')) return '🐎';
      if (e.includes('capr') || e.includes('bode') || e.includes('cabr')) return '🐐';
      if (e.includes('ovin') || e.includes('carneir') || e.includes('ovelh')) return '🐑';
      if (e.includes('suin') || e.includes('porc')) return '🐖';
      if (e.includes('av') || e.includes('galin')) return '🐔';
      return '🏷️';
    };

    // SE NENHUM ANIMAL FOI SELECIONADO/CLICADO:
    // Exibe apenas a barra de busca e o botao FILTRAR (sem quadrados/fichas poluidas!)
    if (!selecionado) {
      const deveMostrarLista = this.mostrarListaFiltrada || termo.length > 0;
      const animaisOrdenados = [...animaisFiltrados].sort((a, b) =>
        (a.nome || '').localeCompare(b.nome || '', 'pt-BR', { sensitivity: 'base' })
      );

      return `
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap; gap:0.6rem;">
            <div>
              <div class="card-title">🔍 Busca &amp; Análise Individual de Animal</div>
              <div style="font-size:0.82rem; color:var(--slate-600); margin-top:0.2rem;">
                Pesquise por <strong>número de brinco</strong> ou <strong>nome</strong>, ou use o botão <strong>Filtrar</strong> para listar o rebanho em ordem alfabética.
              </div>
            </div>
            <div style="display:flex; gap:0.5rem; align-items:center;">
              <button type="button" class="gmd-formula-badge" onclick="AmadeusViews.abrirModalFormulaGMD()">
                📐 Fórmula Oficial GMD
              </button>
              ${
                canCreate
                  ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalAnimal()">➕ Cadastrar Animal</button>`
                  : ''
              }
            </div>
          </div>

          <!-- Barra de Pesquisa & Botão Filtrar -->
          <div class="gmd-search-stage">
            <div class="gmd-search-bar-wrap">
              <div class="gmd-search-input-box">
                <span class="gmd-search-icon">🔍</span>
                <input
                  type="text"
                  id="gmd-busca-input"
                  class="gmd-search-input"
                  placeholder="Buscar por brinco ou nome..."
                  value="${this.buscaAnimalTermo || ''}"
                  oninput="AmadeusViews.aoDigitarBuscaAnimal(this.value)"
                  onkeydown="if(event.key==='Enter') AmadeusViews.executarBuscaAnimal()"
                />
                ${
                  this.buscaAnimalTermo
                    ? `<button class="gmd-search-clear" onclick="AmadeusViews.limparBuscaAnimal()" title="Limpar busca">✕</button>`
                    : ''
                }
              </div>
              <div class="gmd-search-actions">
                <button type="button" class="btn btn-primary gmd-btn-search" onclick="AmadeusViews.executarBuscaAnimal()">
                  ⚡ Pesquisar
                </button>
                <button type="button" class="btn ${this.mostrarListaFiltrada ? 'btn-amber' : 'btn-secondary'} gmd-btn-filter" onclick="AmadeusViews.toggleFiltrarAnimais()" title="Listar animais em ordem alfabética de nome">
                  ${this.mostrarListaFiltrada ? '✕ Ocultar' : '📑 Filtrar (A-Z)'}
                </button>
              </div>
            </div>

            <!-- Lista em Ordem Alfabética (Um debaixo do outro) OU Mensagem de Orientação -->
            ${
              deveMostrarLista
                ? `
              ${
                animaisOrdenados.length === 0
                  ? `
                <div class="empty-state">
                  <div class="empty-state-icon">🔍</div>
                  <div class="empty-state-title">Nenhum animal encontrado para "${this.buscaAnimalTermo}"</div>
                  <div class="empty-state-sub">Verifique se o brinco ou nome foi digitado corretamente.</div>
                  <button class="btn btn-secondary" onclick="AmadeusViews.limparBuscaAnimal()">Limpar Filtro</button>
                </div>
              `
                  : `
                <div style="font-size:0.78rem; font-weight:700; color:var(--slate-500); text-transform:uppercase; letter-spacing:0.04em; margin-bottom:0.6rem; display:flex; justify-content:space-between; align-items:center;">
                  <span>📋 ${animaisOrdenados.length} ${animaisOrdenados.length === 1 ? 'animal listado' : 'animais listados'} em ordem alfabética (Clique no animal para abrir os dados completos):</span>
                  <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.fecharListaFiltrada()" style="font-size:0.74rem; padding:0.2rem 0.6rem;">Fechar Lista ✕</button>
                </div>

                <div class="gmd-list-view">
                  ${animaisOrdenados
                    .map((a) => {
                      const met = core.calcularMetricasAnimal(a);
                      const gmdVal = met.gmdGlobal;
                      const gmdClass = gmdVal > 0 ? 'pos' : gmdVal < 0 ? 'neg' : 'neu';
                      const gmdSymbol = gmdVal > 0 ? '▲' : gmdVal < 0 ? '▼' : '●';
                      return `
                        <div class="gmd-list-item" onclick="AmadeusViews.selecionarAnimalParaGrafico('${a.id}')" title="Clique para abrir todos os dados e o gráfico de ${a.nome}">
                          <div class="gmd-list-main">
                            <span class="gmd-list-tag">${a.brinco}</span>
                            <span class="gmd-list-name" style="color:var(--green-900); text-decoration:underline; text-underline-offset:3px;">
                              ${a.nome}
                            </span>
                            <span class="gmd-list-sub">
                              ${getSpeciesIcon(a.especie)} ${a.especie} (${a.raca || 'Sem raça def.'}) · Lote: <strong>${a.lote || 'Geral'}</strong>
                            </span>
                          </div>

                          <div class="gmd-list-stats">
                            <div class="gmd-list-weight">
                              ${met.pesoAtual.toFixed(1)} kg
                              <span style="font-size:0.75rem; color:var(--slate-500); font-weight:normal;">(${met.historicoDetalhado.length} pesagens)</span>
                            </div>
                            <div class="gmd-card-gmd ${gmdClass}">
                              ${gmdSymbol} GMD: ${formatGmd(gmdVal)} kg/d
                            </div>
                          </div>

                          <div class="gmd-list-action">
                            <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); AmadeusViews.selecionarAnimalParaGrafico('${a.id}')">
                              📈 Ver Dados &amp; Gráfico →
                            </button>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              `
              }
            `
                : `
              <div class="empty-state-clean" style="border:1.5px dashed var(--slate-300); background:#f8fafc; border-radius:12px; padding:2.2rem 1.5rem; text-align:center;">
                <div style="font-size:2rem; margin-bottom:0.4rem;">🐄</div>
                <div style="font-size:1.05rem; font-weight:700; color:var(--slate-800); margin-bottom:0.3rem;">
                  Pronto para analisar seu rebanho
                </div>
                <div style="font-size:0.86rem; color:var(--slate-600); max-width:520px; margin:0 auto 1.15rem auto; line-height:1.55;">
                  Digite o <strong>brinco</strong> ou <strong>nome</strong> na caixa acima e clique em <strong>Pesquisar</strong>, ou clique no botão <strong>Filtrar (A-Z)</strong> para listar os animais um debaixo do outro em ordem alfabética.
                </div>
                <button class="btn btn-secondary" onclick="AmadeusViews.toggleFiltrarAnimais()" style="padding:0.55rem 1.25rem;">
                  📑 Listar Animais em Ordem Alfabética (Filtrar)
                </button>
              </div>
            `
            }
          </div>
        </div>
      `;
    }

    // SE O ANIMAL FOI SELECIONADO:
    // Renderiza a barra de navegação/troca, o Hero Card, KPIs, o GRÁFICO ULTRA-TECNOLÓGICO e a tabela!
    return `
      <div>
        <!-- Barra de Navegação & Ações do Animal -->
        <div class="gmd-nav-toolbar">
          <div class="gmd-active-chip">
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.desselecionarAnimalGMD()" title="Voltar para a pesquisa de animais">
              🔍 Trocar de Animal / Nova Busca
            </button>
            <span style="color:var(--slate-300);">|</span>
            <span style="font-size:0.85rem; color:var(--slate-600);">Visualizando:</span>
            <span class="gmd-card-tag">${selecionado.brinco}</span>
            <strong style="color:var(--slate-900); font-size:0.95rem;">${selecionado.nome}</strong>
          </div>

          <div style="display:flex; gap:0.45rem; align-items:center; flex-wrap:wrap;">
            ${
              canCreate
                ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalPesagem('${selecionado.id}')" title="Registrar nova pesagem corporal">⚖️ Registrar Pesagem</button>`
                : ''
            }
            <button class="btn btn-sm btn-outline-secondary" onclick="AmadeusCore.exportarFichaAnimalPDF('${selecionado.id}')" title="Exportar Ficha Zootécnica em PDF">📄 Ficha PDF</button>
            ${
              isAdmin
                ? `
              <button class="btn btn-sm btn-outline-secondary" onclick="AmadeusViews.abrirModalAnimal('${selecionado.id}')" title="Editar dados cadastrais">✏️ Editar</button>
              <button class="btn btn-sm btn-outline-danger" onclick="AmadeusViews.excluirAnimal('${selecionado.id}')" title="Excluir animal do rebanho">🗑️ Excluir</button>
            `
                : ''
            }
          </div>
        </div>

        <!-- Hero Card do Animal Selecionado -->
        <div class="gmd-hero-card">
          <div class="gmd-hero-identity">
            <div class="gmd-hero-avatar">
              ${getSpeciesIcon(selecionado.especie)}
            </div>
            <div class="gmd-hero-info">
              <div class="gmd-hero-title" style="display:flex; align-items:center; gap:0.55rem; flex-wrap:wrap;">
                <span class="gmd-hero-tag">${selecionado.brinco}</span>
                <span>${selecionado.nome}</span>
                ${selecionado.categoria ? `<span class="badge" style="background:#0284c7; color:#fff; font-size:0.75rem; padding:0.25rem 0.6rem; border-radius:6px; font-weight:700;">🏷️ ${selecionado.categoria}</span>` : ''}
              </div>
              <div class="gmd-hero-meta">
                <span><strong>Espécie/Raça:</strong> ${selecionado.especie} (${selecionado.raca || 'Sem raça def.'})</span>
                <span>•</span>
                <span><strong>Lote:</strong> ${selecionado.lote || 'Geral'}</span>
                ${selecionado.sexo ? `<span>•</span><span><strong>Sexo:</strong> ${selecionado.sexo}</span>` : ''}
                ${selecionado.piqueteNome ? `<span>•</span><span><strong>Piquete:</strong> ${selecionado.piqueteNome}</span>` : ''}
                ${selecionado.rfid ? `<span>•</span><span><strong>RFID/SISBOV:</strong> <code>${selecionado.rfid}</code></span>` : ''}
              </div>
            </div>
          </div>

          <div class="gmd-hero-status">
            ${
              m.gmdGlobal > 0.05
                ? `<div class="gmd-badge-pill positive">▲ Ganho Satisfatório (${formatGmd(m.gmdGlobal)} kg/d)</div>`
                : m.gmdGlobal < 0
                ? `<div class="gmd-badge-pill negative">▼ Perda de Peso (${formatGmd(m.gmdGlobal)} kg/d)</div>`
                : `<div class="gmd-badge-pill neutral">● Peso Estável (${formatGmd(m.gmdGlobal)} kg/d)</div>`
            }
          </div>
        </div>

        <!-- Painel Zootécnico & Genealogia Completa -->
        <div class="card" style="margin-top:0.75rem; margin-bottom:1rem; padding:0.9rem 1.15rem; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem;">
            <div style="font-weight:700; font-size:0.88rem; color:#1e293b; display:flex; align-items:center; gap:0.4rem;">
              <span>🧬 Ficha Zootécnica &amp; Genealogia</span>
              <span style="font-size:0.75rem; color:#64748b; font-weight:normal;">(Registro Completo)</span>
            </div>
            ${isAdmin ? `<button class="btn btn-xs btn-outline-secondary" onclick="AmadeusViews.abrirModalAnimal('${selecionado.id}')" style="font-size:0.75rem; padding:0.2rem 0.55rem;">✏️ Editar Ficha</button>` : ''}
          </div>
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:0.6rem; font-size:0.82rem; color:#334155;">
            <div><strong>Categoria:</strong> ${selecionado.categoria || '<span style="color:#94a3b8;">Não informada</span>'}</div>
            <div><strong>Pelagem:</strong> ${selecionado.pelagem || '<span style="color:#94a3b8;">Não informada</span>'}</div>
            <div><strong>Nascimento:</strong> ${selecionado.dataNascimento ? AmadeusCore.formatDateBR(selecionado.dataNascimento) : '<span style="color:#94a3b8;">Não informado</span>'}</div>
            <div><strong>Registro Genealógico:</strong> ${selecionado.registro || '<span style="color:#94a3b8;">—</span>'}</div>
            <div><strong>Pai / Touro:</strong> ${selecionado.pai || '<span style="color:#94a3b8;">Não informado</span>'}</div>
            <div><strong>Mãe / Matriz:</strong> ${selecionado.mae || '<span style="color:#94a3b8;">Não informada</span>'}</div>
            <div><strong>Origem:</strong> ${selecionado.origem || '<span style="color:#94a3b8;">Cria Própria</span>'}</div>
            <div><strong>Finalidade:</strong> ${selecionado.finalidade || '<span style="color:#94a3b8;">Corte</span>'}</div>
            ${selecionado.valorCompra ? `<div><strong>Valor Compra:</strong> R$ ${Number(selecionado.valorCompra).toFixed(2)}</div>` : ''}
            <div><strong>Piquete Atual:</strong> ${selecionado.piqueteNome || selecionado.lote || '<span style="color:#94a3b8;">Pasto Geral</span>'}</div>
          </div>
          ${selecionado.observacoes ? `<div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #cbd5e1; font-size:0.8rem; color:#475569;"><strong>Notas Sanitárias &amp; Manejo:</strong> ${selecionado.observacoes}</div>` : ''}
        </div>

        <!-- KPIs Zootécnicos -->
        <div class="kpi-grid">
          <div class="kpi-card blue">
            <div class="kpi-label">Peso Inicial → Atual</div>
            <div class="kpi-value">${m.pesoInicial.toFixed(1)} → ${m.pesoAtual.toFixed(1)} kg</div>
            <div class="kpi-sub">Ganho acumulado: ${formatKg(m.ganhoTotalKg)} kg em ${m.diasTotais} dias</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">GMD Global (Período Total)</div>
            <div class="kpi-value" style="color:${m.gmdGlobal >= 0 ? 'var(--green-800)' : 'var(--red-600)'};">
              ${formatGmd(m.gmdGlobal)} kg/dia
            </div>
            <div class="kpi-sub">(${m.pesoAtual.toFixed(1)} − ${m.pesoInicial.toFixed(1)}) ÷ ${m.diasTotais} dias</div>
          </div>
          <div class="kpi-card amber">
            <div class="kpi-label">GMD Última Pesagem</div>
            <div class="kpi-value" style="color:${m.gmdUltimoPeriodo >= 0 ? 'var(--amber-700)' : 'var(--red-600)'};">
              ${formatGmd(m.gmdUltimoPeriodo)} kg/dia
            </div>
            <div class="kpi-sub">Desempenho no intervalo mais recente</div>
          </div>
        </div>

        <!-- O GRÁFICO DE NÍVEL MÁXIMO DE TECNOLOGIA COM INOVAÇÃO -->
        ${this.renderGraficoZootecnicoAvancado(selecionado, m, isFullscreen)}

        <!-- Tabela de Pesagens do Animal -->
        <div class="card" style="margin-top:1.25rem;">
          <div class="card-header">
            <div class="card-title">📋 Registro Histórico de Pesagens — ${selecionado.brinco} (${selecionado.nome})</div>
            ${
              canCreate
                ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalPesagem('${selecionado.id}')">⚖️ Nova Pesagem</button>`
                : ''
            }
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Ordem</th>
                  <th>Data da Pesagem</th>
                  <th>Peso (kg)</th>
                  <th>Dias entre Pesagens</th>
                  <th>Ganho no Intervalo</th>
                  <th>GMD no Período (kg/dia)</th>
                  <th>GMD Acumulado (kg/dia)</th>
                  <th>Observação de Manejo</th>
                  ${isAdmin ? '<th>Ações (Admin)</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${m.historicoDetalhado
                  .map(
                    (p, idx) => `
                  <tr>
                    <td>${idx + 1}ª pesagem</td>
                    <td><strong>${core.formatDateBR(p.data)}</strong></td>
                    <td><strong>${p.peso.toFixed(1)} kg</strong></td>
                    <td>${idx === 0 ? '—' : p.diasPeriodo + ' dias'}</td>
                    <td>${idx === 0 ? '—' : formatKg(p.ganhoPeriodo) + ' kg'}</td>
                    <td><strong style="color:${p.gmdPeriodo >= 0 ? 'var(--green-800)' : 'var(--red-600)'};">${idx === 0 ? 'Base inicial' : formatGmd(p.gmdPeriodo) + ' kg/dia'}</strong></td>
                    <td>${idx === 0 ? '—' : formatGmd(p.gmdAcumulado) + ' kg/dia'}</td>
                    <td>${p.observacao || '—'}</td>
                    ${
                      isAdmin
                        ? `
                      <td>
                        <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalPesagem('${selecionado.id}', '${p.id}')" title="Editar pesagem">✏️</button>
                        <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirPesagem('${selecionado.id}', '${p.id}')" title="Excluir pesagem">🗑️</button>
                      </td>
                    `
                        : ''
                    }
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderSubTabLotesPasto(animais, lotesPasto, pastagens, canCreate, isAdmin) {
    const core = window.AmadeusCore;
    const nomesLotes = lotesPasto.map((l) => l.nome);

    return `
      <div class="card">
        <div class="card-header" style="flex-wrap:wrap; gap:0.6rem;">
          <div>
            <div class="card-title">🏷️ Formação de Lotes de Animais por Piquete / Pasto</div>
            <div style="font-size:0.8rem; color:var(--slate-600);">
              Organização exclusiva: <strong>cada animal pertence a apenas um lote por vez</strong>. Monte lotes, aloque em pastos específicos e transfira animais individualmente ou em grupo.
            </div>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            ${
              canCreate
                ? `
              <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalCriarLotePasto()">
                ➕ Criar Novo Lote de Pasto
              </button>
            `
                : ''
            }
          </div>
        </div>

        <!-- Painel de Ações Rápidas de Transferência / Remoção em Grupo -->
        <div style="background:var(--slate-50); border:1px solid var(--slate-200); border-radius:10px; padding:0.9rem; margin-bottom:1.25rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.65rem;">
            <div>
              <strong style="font-size:0.88rem; color:var(--slate-800);">⚡ Ação em Grupo com Animais Selecionados:</strong>
              <div style="font-size:0.75rem; color:var(--slate-500);">
                Marque os animais nas tabelas abaixo para transferi-los juntos ou deixá-los sem lote
              </div>
            </div>
            <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
              <select id="lote-destino-grupo" class="form-control" style="max-width:260px; font-size:0.82rem;">
                <option value="">-- Escolher Lote de Destino --</option>
                ${lotesPasto.map((l) => `<option value="${l.nome}">${l.nome} (${l.pastoDestino || 'Sem pasto'})</option>`).join('')}
              </select>
              ${
                canCreate
                  ? `
                <button class="btn btn-sm btn-primary" onclick="AmadeusViews.transferirGrupoAnimaisParaLote()">
                  ➡️ Transferir Selecionados
                </button>
                <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.removerGrupoAnimaisDeLote()" style="color:#b91c1c;">
                  🚫 Deixar Selecionados Sem Lote
                </button>
              `
                  : ''
              }
            </div>
          </div>
        </div>

        <!-- Lista de Lotes Ativos -->
        <div style="display:flex; flex-direction:column; gap:1.2rem;">
          ${
            lotesPasto.length === 0
              ? `
            <div style="text-align:center; padding:2rem; color:var(--slate-500); background:#fff; border-radius:10px; border:1px dashed var(--slate-300);">
              Nenhum lote criado ainda. Clique em "➕ Criar Novo Lote de Pasto" para montar seu primeiro lote!
            </div>
          `
              : lotesPasto
                  .map((lote) => {
                    const animaisDoLote = animais.filter((a) => (a.lote || '').trim().toLowerCase() === lote.nome.trim().toLowerCase());
                    const pesoMedio =
                      animaisDoLote.length > 0
                        ? animaisDoLote.reduce((s, a) => s + (core.calcularMetricasAnimal(a).pesoAtual || 0), 0) / animaisDoLote.length
                        : 0;

                    return `
                    <div class="card" style="margin-bottom:0; border-left:6px solid #1e40af; box-shadow:0 2px 8px rgba(0,0,0,0.04);">
                      <div class="card-header" style="flex-wrap:wrap; gap:0.5rem; border-bottom:1px solid var(--slate-100); padding-bottom:0.75rem;">
                        <div>
                          <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                            <span style="font-size:1.15rem; font-weight:800; color:var(--slate-900);">${lote.nome}</span>
                            <span class="role-badge" style="background:#1e40af; color:#fff; font-size:0.75rem;">${animaisDoLote.length} animal(is)</span>
                            <span class="role-badge" style="background:#0284c7; color:#fff; font-size:0.75rem;">🌾 ${lote.pastoDestino || 'Pasto não atribuído'}</span>
                          </div>
                          <div style="font-size:0.78rem; color:var(--slate-600); margin-top:0.25rem;">
                            🎯 Finalidade: <strong>${lote.finalidade || 'Manejo geral'}</strong> &nbsp;|&nbsp; 
                            ⚖️ Peso Médio do Lote: <strong>${pesoMedio > 0 ? pesoMedio.toFixed(1) + ' kg' : '—'}</strong> &nbsp;|&nbsp;
                            👤 Resp: ${lote.responsavel || 'Equipe de Campo'}
                          </div>
                        </div>
                        <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                          ${
                            canCreate
                              ? `
                            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalAlocarLoteEmPasto('${lote.id}')" title="Trocar pasto/piquete deste lote">
                              🌾 Mudar Pasto
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalAdicionarAnimaisAoLote('${lote.nome}')">
                              ➕ Adicionar Animais
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.desocuparLoteInteiro('${lote.nome}')" title="Deixar todos os animais deste lote sem lote">
                              🚫 Esvaziar Lote
                            </button>
                          `
                              : ''
                          }
                          ${
                            isAdmin
                              ? `
                            <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirLotePasto('${lote.id}')" title="Excluir este lote">
                              🗑️
                            </button>
                          `
                              : ''
                          }
                        </div>
                      </div>

                      <div class="table-responsive">
                        <table class="data-table" style="font-size:0.84rem;">
                          <thead>
                            <tr>
                              <th style="width:36px; text-align:center;">
                                <input type="checkbox" onchange="AmadeusViews.toggleCheckboxLote('${lote.id}', this.checked)" title="Selecionar todos deste lote" />
                              </th>
                              <th>Brinco / Identificador</th>
                              <th>Nome</th>
                              <th>Espécie / Raça</th>
                              <th>Peso Atual</th>
                              <th>GMD Acumulado</th>
                              <th>Status</th>
                              ${canCreate ? '<th style="text-align:right;">Ações de Lote</th>' : ''}
                            </tr>
                          </thead>
                          <tbody>
                            ${
                              animaisDoLote.length === 0
                                ? `<tr><td colspan="8" style="text-align:center; padding:1rem; color:var(--slate-500); font-style:italic;">Nenhum animal alocado neste lote no momento. Clique em "➕ Adicionar Animais" para preencher.</td></tr>`
                                : animaisDoLote
                                    .map((a) => {
                                      const met = core.calcularMetricasAnimal(a);
                                      return `
                                      <tr>
                                        <td style="text-align:center;">
                                          <input type="checkbox" class="chk-animal-item chk-lote-${lote.id}" value="${a.id}" />
                                        </td>
                                        <td><strong>🏷️ ${a.brinco}</strong></td>
                                        <td><strong>${a.nome}</strong></td>
                                        <td>${a.especie} (${a.raca})</td>
                                        <td><strong>${met.pesoAtual.toFixed(1)} kg</strong></td>
                                        <td><strong style="color:var(--green-700);">+${met.gmdGlobal.toFixed(3)} kg/d</strong></td>
                                        <td><span class="role-badge role-comum">Ativo</span></td>
                                        ${
                                          canCreate
                                            ? `
                                          <td style="text-align:right;">
                                            <div style="display:inline-flex; gap:0.25rem;">
                                              <button class="btn btn-sm btn-secondary" style="font-size:0.74rem; padding:0.2rem 0.5rem;"
                                                onclick="AmadeusViews.abrirModalTransferirAnimalIndividual('${a.id}')" title="Transferir para outro lote">
                                                ➡️ Mudar Lote
                                              </button>
                                              <button class="btn btn-sm btn-secondary" style="font-size:0.74rem; padding:0.2rem 0.5rem; color:#b91c1c;"
                                                onclick="AmadeusViews.removerAnimalDeLoteIndividual('${a.id}')" title="Remover do lote (deixar sem lote)">
                                                🚫 Tirar
                                              </button>
                                            </div>
                                          </td>
                                        `
                                            : ''
                                        }
                                      </tr>
                                    `;
                                    })
                                    .join('')
                            }
                          </tbody>
                        </table>
                      </div>
                    </div>
                  `;
                  })
                  .join('')
          }

          <!-- SEÇÃO DE ANIMAIS SEM LOTE ATRIBUÍDO -->
          ${(() => {
            const semLote = animais.filter((a) => !a.lote || a.lote.trim() === '' || a.lote.toLowerCase() === 'sem lote');
            return `
              <div class="card" style="margin-bottom:0; border-left:6px solid #eab308; background:#fffdf5;">
                <div class="card-header" style="flex-wrap:wrap; gap:0.5rem;">
                  <div>
                    <div style="display:flex; align-items:center; gap:0.5rem;">
                      <span style="font-size:1.1rem; font-weight:800; color:#854d0e;">⚠️ Animais Sem Lote Atribuído</span>
                      <span class="role-badge" style="background:#eab308; color:#000; font-weight:800;">${semLote.length} animal(is)</span>
                    </div>
                    <div style="font-size:0.78rem; color:var(--slate-600); margin-top:0.2rem;">
                      Estes animais estão cadastrados no rebanho, mas não fazem parte de nenhum lote de pastejo no momento.
                    </div>
                  </div>
                  ${
                    semLote.length > 0 && canCreate
                      ? `
                    <div style="display:flex; gap:0.35rem; align-items:center;">
                      <button class="btn btn-sm btn-primary" onclick="AmadeusViews.alocarTodosSemLoteEmLote()">
                        🏷️ Alocar Todos em um Lote
                      </button>
                    </div>
                  `
                      : ''
                  }
                </div>

                <div class="table-responsive">
                  <table class="data-table" style="font-size:0.84rem;">
                    <thead>
                      <tr>
                        <th style="width:36px; text-align:center;">
                          <input type="checkbox" onchange="AmadeusViews.toggleCheckboxLote('semlote', this.checked)" title="Selecionar todos sem lote" />
                        </th>
                        <th>Brinco</th>
                        <th>Nome</th>
                        <th>Espécie / Raça</th>
                        <th>Peso Atual</th>
                        <th>GMD Global</th>
                        ${canCreate ? '<th style="text-align:right;">Ação</th>' : ''}
                      </tr>
                    </thead>
                    <tbody>
                      ${
                        semLote.length === 0
                          ? `<tr><td colspan="7" style="text-align:center; padding:1rem; color:var(--green-800); font-weight:700;">✅ Excelente! Todos os animais do rebanho estão organizados em seus respectivos lotes de pastejo.</td></tr>`
                          : semLote
                              .map((a) => {
                                const met = core.calcularMetricasAnimal(a);
                                return `
                                <tr>
                                  <td style="text-align:center;">
                                    <input type="checkbox" class="chk-animal-item chk-lote-semlote" value="${a.id}" />
                                  </td>
                                  <td><strong>🏷️ ${a.brinco}</strong></td>
                                  <td><strong>${a.nome}</strong></td>
                                  <td>${a.especie} (${a.raca})</td>
                                  <td><strong>${met.pesoAtual.toFixed(1)} kg</strong></td>
                                  <td><strong style="color:var(--green-700);">+${met.gmdGlobal.toFixed(3)} kg/d</strong></td>
                                  ${
                                    canCreate
                                      ? `
                                    <td style="text-align:right;">
                                      <button class="btn btn-sm btn-primary" style="font-size:0.75rem; padding:0.2rem 0.55rem;"
                                        onclick="AmadeusViews.abrirModalTransferirAnimalIndividual('${a.id}')">
                                        🏷️ Atribuir a um Lote
                                      </button>
                                    </td>
                                  `
                                      : ''
                                  }
                                </tr>
                              `;
                              })
                              .join('')
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            `;
          })()}
        </div>
      </div>
    `;
  },

  toggleCheckboxLote(loteId, checked) {
    const list = document.querySelectorAll(`.chk-lote-${loteId}`);
    list.forEach((chk) => {
      chk.checked = checked;
    });
  },

  getAnimaisSelecionadosCheckboxes() {
    const chks = document.querySelectorAll('.chk-animal-item:checked');
    const ids = [];
    chks.forEach((c) => ids.push(c.value));
    return ids;
  },

  transferirGrupoAnimaisParaLote() {
    const core = window.AmadeusCore;
    if (!core.requireCreate('transferir animais de lote')) return;
    const destino = document.getElementById('lote-destino-grupo')?.value;
    if (!destino) {
      core.toast('⚠️ Selecione um lote de destino no menu ao lado do botão.', 'aviso');
      return;
    }

    const selecionadosIds = this.getAnimaisSelecionadosCheckboxes();
    if (selecionadosIds.length === 0) {
      core.toast('⚠️ Marque ao menos um animal nas caixinhas para transferir.', 'aviso');
      return;
    }

    let alterados = 0;
    core.db.animais.forEach((a) => {
      if (selecionadosIds.includes(a.id)) {
        a.lote = destino;
        alterados++;
      }
    });

    core.saveDatabase(`Transferiu ${alterados} animal(is) para o ${destino}`);
    core.toast(`✅ ${alterados} animal(is) transferido(s) com sucesso para o ${destino}!`);
    this.renderApp();
  },

  removerGrupoAnimaisDeLote() {
    const core = window.AmadeusCore;
    if (!core.requireCreate('remover animais de lote')) return;
    const selecionadosIds = this.getAnimaisSelecionadosCheckboxes();
    if (selecionadosIds.length === 0) {
      core.toast('⚠️ Marque ao menos um animal nas caixinhas para remover do lote.', 'aviso');
      return;
    }

    if (!confirm(`Deseja retirar ${selecionadosIds.length} animal(is) dos seus lotes atuais e deixá-los sem lote?`)) return;

    let alterados = 0;
    core.db.animais.forEach((a) => {
      if (selecionadosIds.includes(a.id)) {
        a.lote = 'Sem lote';
        alterados++;
      }
    });

    core.saveDatabase(`Removeu ${alterados} animal(is) de lote`);
    core.toast(`🚫 ${alterados} animal(is) retirado(s) do lote e deixado(s) como 'Sem lote'.`);
    this.renderApp();
  },

  desocuparLoteInteiro(loteNome) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('esvaziar lote')) return;
    if (!confirm(`Deseja retirar todos os animais do lote "${loteNome}"? Eles ficarão como "Sem lote".`)) return;

    let alterados = 0;
    core.db.animais.forEach((a) => {
      if ((a.lote || '').trim().toLowerCase() === loteNome.trim().toLowerCase()) {
        a.lote = 'Sem lote';
        alterados++;
      }
    });

    core.saveDatabase(`Esvaziou lote ${loteNome}`);
    core.toast(`Lote "${loteNome}" esvaziado (${alterados} animais retirados).`);
    this.renderApp();
  },

  abrirModalTransferirAnimalIndividual(animalId) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('transferir animal')) return;
    const a = core.db.animais.find((x) => x.id === animalId);
    if (!a) return;
    const lotes = core.db.lotesPasto || [];

    this.abrirModalGenerico(
      `➡️ Mudar Lote — ${a.brinco} (${a.nome})`,
      `
        <form onsubmit="AmadeusViews.salvarTransferenciaAnimalIndividual(event, '${a.id}')">
          <div style="background:var(--slate-50); padding:0.85rem; border-radius:8px; border:1px solid var(--slate-200); margin-bottom:1rem; font-size:0.85rem;">
            <strong>Animal:</strong> ${a.brinco} · ${a.nome} (${a.especie} - ${a.raca})<br/>
            <strong>Lote Atual:</strong> <span class="role-badge role-comum">${a.lote || 'Sem lote'}</span><br/>
            <small style="color:var(--slate-500);">Regra: Ao transferir, o animal sairá automaticamente do lote anterior e passará a pertencer exclusivamente ao novo lote.</small>
          </div>

          <div class="form-group" style="margin-bottom:1.25rem;">
            <label>Selecione o Novo Lote de Destino *</label>
            <select id="transf-novo-lote" class="form-control" required>
              <option value="Sem lote">🚫 Deixar Sem Lote (Desvinculado)</option>
              ${lotes.map((l) => `<option value="${l.nome}" ${a.lote === l.nome ? 'selected' : ''}>🏷️ ${l.nome} (${l.pastoDestino || 'Sem pasto'})</option>`).join('')}
            </select>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Confirmar Transferência</button>
          </div>
        </form>
      `
    );
  },

  salvarTransferenciaAnimalIndividual(e, animalId) {
    e.preventDefault();
    const core = window.AmadeusCore;
    const a = core.db.animais.find((x) => x.id === animalId);
    if (!a) return;
    const novoLote = document.getElementById('transf-novo-lote').value;
    a.lote = novoLote;

    core.saveDatabase(`Transferiu animal ${a.brinco} para ${novoLote}`);
    core.toast(`✅ Animal ${a.brinco} alocado com sucesso no ${novoLote}!`);
    this.fecharModal();
    this.renderApp();
  },

  removerAnimalDeLoteIndividual(animalId) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('remover animal de lote')) return;
    const a = core.db.animais.find((x) => x.id === animalId);
    if (!a) return;
    a.lote = 'Sem lote';
    core.saveDatabase(`Removeu animal ${a.brinco} de lote`);
    core.toast(`Animal ${a.brinco} retirado do lote.`);
    this.renderApp();
  },

  abrirModalAdicionarAnimaisAoLote(loteNome) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('adicionar animais ao lote')) return;
    const animais = core.db.animais || [];
    const outros = animais.filter((a) => (a.lote || '').trim().toLowerCase() !== loteNome.trim().toLowerCase());

    this.abrirModalGenerico(
      `➕ Adicionar Animais ao ${loteNome}`,
      `
        <form onsubmit="AmadeusViews.salvarAdicaoAnimaisAoLote(event, '${loteNome}')">
          <p style="font-size:0.82rem; color:var(--slate-600); margin-bottom:0.75rem;">
            Selecione os animais abaixo para transferi-los para o <strong>${loteNome}</strong>. Se algum animal já estiver em outro lote, ele será transferido automaticamente.
          </p>

          <div style="max-height:280px; overflow-y:auto; border:1px solid var(--slate-200); border-radius:8px; padding:0.5rem; background:#fff; margin-bottom:1rem;">
            ${
              outros.length === 0
                ? `<div style="text-align:center; padding:1rem; color:var(--slate-500);">Todos os animais cadastrados já pertencem a este lote.</div>`
                : outros
                    .map(
                      (a) => `
                  <label style="display:flex; align-items:center; justify-content:space-between; padding:0.35rem 0.5rem; border-bottom:1px solid var(--slate-100); cursor:pointer;">
                    <div>
                      <input type="checkbox" class="chk-adicionar-lote" value="${a.id}" style="margin-right:0.5rem;" />
                      <strong>${a.brinco}</strong> · ${a.nome} (${a.especie})
                    </div>
                    <span class="role-badge role-comum" style="font-size:0.72rem;">${a.lote || 'Sem lote'}</span>
                  </label>
                `
                    )
                    .join('')
            }
          </div>

          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary" ${outros.length === 0 ? 'disabled' : ''}>💾 Incluir Selecionados no Lote</button>
          </div>
        </form>
      `
    );
  },

  salvarAdicaoAnimaisAoLote(e, loteNome) {
    e.preventDefault();
    const core = window.AmadeusCore;
    const chks = document.querySelectorAll('.chk-adicionar-lote:checked');
    const ids = [];
    chks.forEach((c) => ids.push(c.value));

    if (ids.length === 0) {
      core.toast('⚠️ Selecione ao menos um animal.', 'aviso');
      return;
    }

    let count = 0;
    core.db.animais.forEach((a) => {
      if (ids.includes(a.id)) {
        a.lote = loteNome;
        count++;
      }
    });

    core.saveDatabase(`Adicionou ${count} animais ao ${loteNome}`);
    core.toast(`✅ ${count} animal(is) alocado(s) no ${loteNome}!`);
    this.fecharModal();
    this.renderApp();
  },

  alocarTodosSemLoteEmLote() {
    const core = window.AmadeusCore;
    const lotes = core.db.lotesPasto || [];
    if (lotes.length === 0) {
      core.toast('⚠️ Crie primeiro um lote de pasto.', 'aviso');
      return;
    }

    const destino = prompt(`Digite o nome exato do lote para onde deseja mover todos os animais sem lote:\n\nLotes disponíveis: ${lotes.map((l) => l.nome).join(', ')}`, lotes[0].nome);
    if (!destino) return;

    let count = 0;
    core.db.animais.forEach((a) => {
      if (!a.lote || a.lote.trim() === '' || a.lote.toLowerCase() === 'sem lote') {
        a.lote = destino;
        count++;
      }
    });

    core.saveDatabase(`Moveu ${count} animais sem lote para ${destino}`);
    core.toast(`✅ ${count} animal(is) alocado(s) no lote ${destino}!`);
    this.renderApp();
  },

  abrirModalCriarLotePasto(id = null) {
    const core = window.AmadeusCore;
    if (id && !core.requireAdmin('editar lote de pasto')) return;
    if (!id && !core.requireCreate('criar lote de pasto')) return;
    const lista = core.db.lotesPasto || [];
    const pastagens = core.db.pastagens || [];
    const ex = id ? lista.find((x) => x.id === id) : null;
    const hoje = new Date().toISOString().slice(0, 10);
    const respPadrao = core.currentUser?.nome || 'Guilherme Dias Pereira';

    const item = ex || {
      nome: 'Lote 0' + (lista.length + 1),
      finalidade: 'Recria e Terminação em Consórcio',
      pastoDestino: pastagens[0]?.piqueteNome || 'Piquete 01',
      dataFormacao: hoje,
      responsavel: respPadrao,
      observacoes: ''
    };

    this.abrirModalGenerico(
      ex ? '✏️ Editar Lote de Pasto' : '🏷️ Criar Novo Lote de Pasto',
      `
        <form onsubmit="AmadeusViews.salvarLotePasto(event, '${id || ''}')">
          <div class="form-grid">
            <div class="form-group" style="grid-column:1/-1;">
              <label>Nome / Identificação do Lote *</label>
              <input type="text" id="lote-nome" class="form-control" value="${item.nome}" placeholder="Ex: Lote 03 - Garrotes Nelore" required />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Finalidade Zootécnica do Lote</label>
              <input type="text" id="lote-finalidade" class="form-control" value="${item.finalidade}" placeholder="Ex: Pastejo rotacionado, avaliação de GMD, terminação..." />
            </div>
            <div class="form-group">
              <label>Piquete / Pasto de Destino *</label>
              <select id="lote-pasto" class="form-control" required>
                ${pastagens.map((p) => `<option value="${p.piqueteNome}" ${item.pastoDestino === p.piqueteNome ? 'selected' : ''}>🌾 ${p.piqueteNome} (${p.tipoPastagem})</option>`).join('')}
                <option value="Outro Piquete" ${!pastagens.some((p) => p.piqueteNome === item.pastoDestino) ? 'selected' : ''}>Outro Piquete / Confinamento</option>
              </select>
            </div>
            <div class="form-group">
              <label>Data de Formação *</label>
              <input type="date" id="lote-data" class="form-control" value="${item.dataFormacao}" required />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Responsável pelo Lote *</label>
              <input type="text" id="lote-resp" class="form-control" value="${item.responsavel}" required />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Observações Adicionais</label>
            <textarea id="lote-obs" class="form-control" rows="2" placeholder="Critérios de seleção do lote, metas de ganho de peso...">${item.observacoes || ''}</textarea>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Lote</button>
          </div>
        </form>
      `
    );
  },

  salvarLotePasto(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!Array.isArray(core.db.lotesPasto)) core.db.lotesPasto = [];

    const nome = document.getElementById('lote-nome').value.trim();

    if (idExistente) {
      const idx = core.db.lotesPasto.findIndex((x) => x.id === idExistente);
      if (idx !== -1) {
        const antigoNome = core.db.lotesPasto[idx].nome;
        core.db.lotesPasto[idx] = {
          id: idExistente,
          nome,
          finalidade: document.getElementById('lote-finalidade').value.trim(),
          pastoDestino: document.getElementById('lote-pasto').value,
          dataFormacao: document.getElementById('lote-data').value,
          responsavel: document.getElementById('lote-resp').value.trim(),
          observacoes: document.getElementById('lote-obs').value.trim()
        };

        // Se renomeou o lote, atualiza os animais correspondentes
        if (antigoNome !== nome) {
          core.db.animais.forEach((a) => {
            if (a.lote === antigoNome) a.lote = nome;
          });
        }
      }
    } else {
      core.db.lotesPasto.push({
        id: 'lote-' + Date.now(),
        nome,
        finalidade: document.getElementById('lote-finalidade').value.trim(),
        pastoDestino: document.getElementById('lote-pasto').value,
        dataFormacao: document.getElementById('lote-data').value,
        responsavel: document.getElementById('lote-resp').value.trim(),
        observacoes: document.getElementById('lote-obs').value.trim()
      });
    }

    core.saveDatabase(`Salvou lote de pasto: ${nome}`);
    core.toast('🏷️ Lote de pasto salvo com sucesso!');
    this.fecharModal();
    this.renderApp();
  },

  abrirModalAlocarLoteEmPasto(loteId) {
    const core = window.AmadeusCore;
    const l = core.db.lotesPasto.find((x) => x.id === loteId);
    if (!l) return;
    const pastagens = core.db.pastagens || [];

    this.abrirModalGenerico(
      `🌾 Trocar Pasto de Destino — ${l.nome}`,
      `
        <form onsubmit="AmadeusViews.salvarTrocaPastoLote(event, '${loteId}')">
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Selecione o Novo Piquete / Pastagem *</label>
            <select id="troca-pasto-sel" class="form-control" required>
              ${pastagens.map((p) => `<option value="${p.piqueteNome}" ${l.pastoDestino === p.piqueteNome ? 'selected' : ''}>🌾 ${p.piqueteNome} (Forrageira: ${p.tipoPastagem} | Altura: ${p.alturaMediaCm} cm)</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Mudar Pasto do Lote</button>
          </div>
        </form>
      `
    );
  },

  salvarTrocaPastoLote(e, loteId) {
    e.preventDefault();
    const core = window.AmadeusCore;
    const l = core.db.lotesPasto.find((x) => x.id === loteId);
    if (!l) return;
    l.pastoDestino = document.getElementById('troca-pasto-sel').value;
    core.saveDatabase(`Moveu lote ${l.nome} para ${l.pastoDestino}`);
    core.toast(`Lote ${l.nome} alocado no ${l.pastoDestino}!`);
    this.fecharModal();
    this.renderApp();
  },

  excluirLotePasto(loteId) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir lote de pasto')) return;
    const l = core.db.lotesPasto.find((x) => x.id === loteId);
    if (!l) return;
    if (!confirm(`Deseja excluir o lote "${l.nome}"? Os animais pertencentes a ele ficarão como "Sem lote".`)) return;

    core.db.animais.forEach((a) => {
      if ((a.lote || '').trim().toLowerCase() === l.nome.trim().toLowerCase()) {
        a.lote = 'Sem lote';
      }
    });

    core.db.lotesPasto = core.db.lotesPasto.filter((x) => x.id !== loteId);
    core.saveDatabase(`Excluiu lote ${l.nome}`);
    core.toast(`Lote "${l.nome}" excluído.`);
    this.renderApp();
  },

  renderSubTabChecklistSanidade(checkSanidade, canCreate, isAdmin) {
    const core = window.AmadeusCore;
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">🩺 Checklist de Sanidade &amp; Vistoria de Bebedouros / Cochos</div>
            <div style="font-size:0.8rem; color:var(--slate-600);">
              Inspeção visual rotineira da sanidade dos animais, estado de hidratação, qualidade da água dos bebedouros e suplementação mineral
            </div>
          </div>
          ${
            canCreate
              ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalChecklistSanidade()">➕ Novo Checklist Sanitário</button>`
              : ''
          }
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Lote / Animal</th>
                <th>Estado Geral</th>
                <th>Escore Corporal (ECC)</th>
                <th>Vacinação / Vermifugação</th>
                <th>Condição dos Bebedouros</th>
                <th>Cochos &amp; Suplementação</th>
                <th>Responsável</th>
                ${isAdmin ? '<th>Ações</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${
                checkSanidade.length === 0
                  ? `<tr><td colspan="9" style="padding:1.5rem 0; border:none;"><div class="empty-state-clean" style="margin:0.5rem auto; max-width:440px;"><div class="empty-state-icon">🩺</div><div class="empty-state-title">Nenhum checklist sanitário cadastrado</div><div class="empty-state-sub">Acompanhe rotineiramente a saúde dos lotes, qualidade da água e cochos minerais.</div>${canCreate ? `<button class="btn btn-primary btn-sm" onclick="AmadeusViews.abrirModalChecklistSanidade()">➕ Novo Checklist Sanitário</button>` : ''}</div></td></tr>`
                  : checkSanidade
                      .map((c) => {
                        const badgeCor =
                          c.estadoGeral === 'Ótimo'
                            ? '#166534'
                            : c.estadoGeral === 'Bom'
                            ? '#0284c7'
                            : c.estadoGeral === 'Regular'
                            ? '#d97706'
                            : '#dc2626';

                        return `
                        <tr>
                          <td><strong>${core.formatDateBR(c.data)}</strong></td>
                          <td><strong>${c.loteOuAnimal}</strong></td>
                          <td>
                            <span class="role-badge" style="background:${badgeCor}; color:#fff;">
                              ${c.estadoGeral || 'Normal'}
                            </span>
                          </td>
                          <td>${c.escoreCorporal || '—'}</td>
                          <td style="font-size:0.78rem;">${c.vacinacaoVermifugacao || '—'}</td>
                          <td><strong style="color:#0369a1;">💧 ${c.situacaoBebedouros || 'Operacional'}</strong></td>
                          <td style="font-size:0.78rem;">${c.limpezaCocho || '—'}</td>
                          <td>${c.responsavel}</td>
                          ${
                            isAdmin
                              ? `
                            <td>
                              <div style="display:flex; gap:0.25rem;">
                                <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalChecklistSanidade('${c.id}')" title="Editar">✏️</button>
                                <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirChecklistSanidade('${c.id}')" title="Excluir">🗑️</button>
                              </div>
                            </td>
                          `
                              : ''
                          }
                        </tr>
                        ${
                          c.sinaisClinicos || c.observacoes
                            ? `
                          <tr style="background:var(--slate-50); font-size:0.75rem;">
                            <td colspan="${isAdmin ? 9 : 8}" style="padding:0.4rem 0.8rem; color:var(--slate-600);">
                              🔍 <strong>Sinais Clínicos / Obs:</strong> ${c.sinaisClinicos || 'Nenhum sintoma anormal observado.'} &nbsp;·&nbsp; ${c.observacoes || ''}
                            </td>
                          </tr>
                        `
                            : ''
                        }
                      `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderSubTabPastagensBebedouros(pastagens, canCreate, isAdmin) {
    const core = window.AmadeusCore;
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">🌾 Cadastro de Forrageiras, Altura Média do Pasto &amp; Bebedouros</div>
            <div style="font-size:0.8rem; color:var(--slate-600);">
              Controle por piquete com indicação de forrageiras (<em>Brachiaria ruziziensis</em>, <em>B. humidicola</em>, <em>B. brizantha cv. Marandu/Xaraés</em>, etc.), altura de entrada/saída, lotação e manutenção de água
            </div>
          </div>
          ${
            canCreate
              ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalAvaliacaoPastagem()">➕ Cadastrar Piquete / Pastagem</button>`
              : ''
          }
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Piquete / Local</th>
                <th>Área (ha)</th>
                <th>Tipo de Pastagem / Forrageira</th>
                <th>Altura Média (cm)</th>
                <th>Meta Entrada / Saída (cm)</th>
                <th>Condição Geral</th>
                <th>Cobertura Solo (%)</th>
                <th>Status Bebedouro</th>
                <th>Carga / Animais</th>
                <th>Responsável</th>
                ${isAdmin ? '<th>Ações</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${
                pastagens.length === 0
                  ? `<tr><td colspan="11" style="text-align:center; padding:1.8rem; color:var(--slate-500);">Nenhum piquete avaliado ainda. Clique em "➕ Cadastrar Piquete / Pastagem" para iniciar.</td></tr>`
                  : pastagens
                      .map((p) => {
                        const altura = Number(p.alturaMediaCm) || 0;
                        const ent = Number(p.alturaEntradaCm) || 30;
                        const sai = Number(p.alturaSaidaCm) || 15;
                        const statusAltura =
                          altura >= ent
                            ? '🟢 Ponto de Entrada (Ideal p/ pastejo)'
                            : altura <= sai
                            ? '🔴 Ponto de Saída (Retirar animais)'
                            : '🟡 Em Pastejo / Rebrota';

                        return `
                        <tr>
                          <td><strong>${p.piqueteNome}</strong><br/><small style="color:var(--slate-500);">Data: ${core.formatDateBR(p.dataAvaliacao)}</small></td>
                          <td><strong>${Number(p.areaHa || 0).toFixed(2)} ha</strong></td>
                          <td><strong style="color:var(--green-900); font-size:0.9rem;">${p.tipoPastagem}</strong></td>
                          <td>
                            <strong style="font-size:1.05rem; color:#0369a1;">${altura} cm</strong><br/>
                            <small style="font-size:0.72rem; color:var(--slate-600);">${statusAltura}</small>
                          </td>
                          <td style="font-size:0.78rem;">Entrada: <strong>${ent} cm</strong><br/>Saída: <strong>${sai} cm</strong></td>
                          <td><span class="role-badge role-comum">${p.condicaoGeral || 'Boa'}</span></td>
                          <td><strong style="color:var(--green-700);">${Number(p.coberturaSoloPct || 0).toFixed(0)}%</strong></td>
                          <td><span style="font-size:0.8rem; color:#0c4a6e;">💧 ${p.statusBebedouro || 'Operacional'}</span></td>
                          <td><strong>${p.cargaAnimalCabecas || 0} cab.</strong><br/><small style="color:var(--slate-500);">${p.diasOcupacao || 0} dias ocupado</small></td>
                          <td>${p.responsavel}</td>
                          ${
                            isAdmin
                              ? `
                            <td>
                              <div style="display:flex; gap:0.25rem;">
                                <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalAvaliacaoPastagem('${p.id}')" title="Editar">✏️</button>
                                <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirAvaliacaoPastagem('${p.id}')" title="Excluir">🗑️</button>
                              </div>
                            </td>
                          `
                              : ''
                          }
                        </tr>
                        ${
                          p.observacoes
                            ? `
                          <tr style="background:var(--slate-50); font-size:0.75rem;">
                            <td colspan="${isAdmin ? 11 : 10}" style="padding:0.4rem 0.8rem; color:var(--slate-600);">
                              📝 <strong>Observações Técnicas de Manejo:</strong> ${p.observacoes}
                            </td>
                          </tr>
                        `
                            : ''
                        }
                      `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  trocarAbaModalAnimal(abaId) {
    document.querySelectorAll('.modal-tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.modal-tab-pane').forEach((p) => p.classList.remove('active'));
    const btn = document.getElementById('tab-btn-' + abaId);
    const pane = document.getElementById('tab-pane-' + abaId);
    if (btn) btn.classList.add('active');
    if (pane) pane.classList.add('active');
  },

  abrirModalAnimal(animalId = null) {
    const core = window.AmadeusCore;
    if (animalId && !core.requireAdmin('editar os dados de um animal já cadastrado')) return;
    if (!animalId && !core.requireCreate('cadastrar um novo animal')) return;
    const existente = animalId ? core.db.animais.find((a) => a.id === animalId) : null;
    const hoje = new Date().toISOString().slice(0, 10);
    const item = existente || {
      brinco: '',
      nome: '',
      sexo: 'Macho',
      categoria: 'Garrote',
      especie: 'Bovino',
      raca: '',
      pelagem: '',
      rfid: '',
      dataNascimento: '',
      registro: '',
      pai: '',
      mae: '',
      origem: 'Cria Própria / Nascido na Fazenda',
      finalidade: 'Corte / Carne',
      valorCompra: '',
      dataEntrada: hoje,
      piqueteId: '',
      piqueteNome: '',
      lote: 'Lote Experimental 01',
      status: 'Ativo',
      observacoes: ''
    };

    const pastagens = core.db.pastagens || [];

    this.abrirModalGenerico(
      existente ? `✏️ Editar Ficha Zootécnica — ${item.brinco} (${item.nome})` : '➕ Cadastrar Animal no Rebanho (Ficha Zootécnica)',
      `
        <!-- Navegação por Abas Limpas e Profissionais -->
        <div class="modal-tabs">
          <button type="button" class="modal-tab-btn active" id="tab-btn-essencial" onclick="AmadeusViews.trocarAbaModalAnimal('essencial')">
            📌 1. Identificação Essencial <span style="background:#fee2e2; color:#b91c1c; font-size:0.68rem; font-weight:700; padding:0.15rem 0.4rem; border-radius:4px; margin-left:4px;">Obrigatório *</span>
          </button>
          <button type="button" class="modal-tab-btn" id="tab-btn-genealogia" onclick="AmadeusViews.trocarAbaModalAnimal('genealogia')">
            🧬 2. Genealogia &amp; Origem <span style="color:#64748b; font-size:0.72rem; margin-left:4px;">(Opcional)</span>
          </button>
          <button type="button" class="modal-tab-btn" id="tab-btn-manejo" onclick="AmadeusViews.trocarAbaModalAnimal('manejo')">
            🌾 3. Manejo, Pasto &amp; Pesagem <span style="color:#64748b; font-size:0.72rem; margin-left:4px;">(Opcional)</span>
          </button>
        </div>

        <form id="form-cadastro-animal" onsubmit="AmadeusViews.salvarAnimal(event, '${existente ? existente.id : ''}')">
          
          <!-- ABA 1: IDENTIFICAÇÃO ESSENCIAL (ÚNICA COM CAMPOS OBRIGATÓRIOS) -->
          <div class="modal-tab-pane active" id="tab-pane-essencial">
            <div class="alert-banner" style="background:#eff6ff; border:1px solid #bfdbfe; color:#1e40af; margin-bottom:1.15rem; padding:0.7rem 0.95rem; font-size:0.83rem; border-radius:8px; display:flex; align-items:center; gap:0.5rem;">
              <span style="font-size:1.1rem;">ℹ️</span>
              <div>
                <strong>Atenção:</strong> Apenas <strong>Número/Brinco, Nome, Sexo e Categoria</strong> são obrigatórios. Todas as demais informações zootécnicas são opcionais e você só preenche o que souber.
              </div>
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label>Número / Brinco de Identificação *</label>
                <input type="text" id="ani-brinco" class="form-control" value="${item.brinco || ''}" placeholder="Ex.: BR-105, 042, EXP-05" required autofocus />
                <small style="color:#64748b; font-size:0.75rem;">Identificação física visível no animal</small>
              </div>

              <div class="form-group">
                <label>Nome do Animal *</label>
                <input type="text" id="ani-nome" class="form-control" value="${item.nome || ''}" placeholder="Ex.: Boreal, Estrela, Campeão" required />
                <small style="color:#64748b; font-size:0.75rem;">Nome individual do animal</small>
              </div>

              <div class="form-group">
                <label>Sexo do Animal *</label>
                <select id="ani-sexo" class="form-control" required>
                  <option value="">Selecione o sexo...</option>
                  <option value="Macho" ${item.sexo === 'Macho' ? 'selected' : ''}>Macho</option>
                  <option value="Fêmea" ${item.sexo === 'Fêmea' ? 'selected' : ''}>Fêmea</option>
                </select>
                <small style="color:#64748b; font-size:0.75rem;">Fundamental para o cálculo de índices zootécnicos</small>
              </div>

              <div class="form-group">
                <label>Categoria Zootécnica *</label>
                <select id="ani-categoria" class="form-control" required>
                  <option value="">Selecione a categoria...</option>
                  <option value="Bezerro(a)" ${item.categoria === 'Bezerro(a)' ? 'selected' : ''}>Bezerro(a) (Fase de cria &lt; 8 meses)</option>
                  <option value="Desmama" ${item.categoria === 'Desmama' ? 'selected' : ''}>Desmama / Recria Inicial (8 a 12 meses)</option>
                  <option value="Garrote" ${item.categoria === 'Garrote' ? 'selected' : ''}>Garrote (Macho em recria 12 a 24 meses)</option>
                  <option value="Novilha" ${item.categoria === 'Novilha' ? 'selected' : ''}>Novilha (Fêmea em recria 12 a 24 meses)</option>
                  <option value="Boi Gordo" ${item.categoria === 'Boi Gordo' ? 'selected' : ''}>Boi Gordo / Terminação (&gt; 24 meses)</option>
                  <option value="Vaca / Matriz" ${item.categoria === 'Vaca / Matriz' ? 'selected' : ''}>Vaca / Matriz (Em reprodução / lactação)</option>
                  <option value="Touro / Reprodutor" ${item.categoria === 'Touro / Reprodutor' ? 'selected' : ''}>Touro / Reprodutor</option>
                  <option value="Descarte" ${item.categoria === 'Descarte' ? 'selected' : ''}>Descarte / Refugo comercial</option>
                  <option value="Outra" ${item.categoria === 'Outra' ? 'selected' : ''}>Outra Categoria</option>
                </select>
                <small style="color:#64748b; font-size:0.75rem;">Essencial para agrupamento de lotes e metas de GMD</small>
              </div>

              <div class="form-group">
                <label>Espécie <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <select id="ani-esp" class="form-control">
                  <option value="Bovino" ${item.especie === 'Bovino' || !item.especie ? 'selected' : ''}>Bovino</option>
                  <option value="Ovino" ${item.especie === 'Ovino' ? 'selected' : ''}>Ovino</option>
                  <option value="Caprino" ${item.especie === 'Caprino' ? 'selected' : ''}>Caprino</option>
                  <option value="Suíno" ${item.especie === 'Suíno' ? 'selected' : ''}>Suíno</option>
                  <option value="Equino" ${item.especie === 'Equino' ? 'selected' : ''}>Equino</option>
                </select>
              </div>

              <div class="form-group">
                <label>Raça / Composição Genética <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="text" id="ani-raca" list="lista-racas" class="form-control" value="${item.raca || ''}" placeholder="Ex.: Nelore, Angus, Senepol, Girolando, Cruzamento..." />
                <datalist id="lista-racas">
                  <option value="Nelore" />
                  <option value="Nelore Mocho" />
                  <option value="Angus" />
                  <option value="Senepol" />
                  <option value="Girolando" />
                  <option value="Guzerá" />
                  <option value="Brahman" />
                  <option value="Brangus" />
                  <option value="Tabapuã" />
                  <option value="Holandês" />
                  <option value="Cruzamento Industrial" />
                  <option value="Mestiço" />
                </datalist>
              </div>

              <div class="form-group">
                <label>Pelagem / Características Visuais <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="text" id="ani-pelagem" class="form-control" value="${item.pelagem || ''}" placeholder="Ex.: Branca, Vermelha, Mocho, Pintada..." />
              </div>

              <div class="form-group">
                <label>Brinco Eletrônico / Chip RFID / SISBOV <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="text" id="ani-rfid" class="form-control" value="${item.rfid || ''}" placeholder="Ex.: 982.000123456789 ou SISBOV" />
              </div>
            </div>

            <div style="margin-top:1.25rem; display:flex; justify-content:space-between; align-items:center; padding-top:0.85rem; border-top:1px solid #e2e8f0; flex-wrap:wrap; gap:0.5rem;">
              <span style="font-size:0.8rem; color:#64748b;">💡 Você já pode salvar agora ou avançar nas abas para detalhar.</span>
              <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusViews.trocarAbaModalAnimal('genealogia')">
                Próximo: Genealogia &amp; Origem ➔
              </button>
            </div>
          </div>

          <!-- ABA 2: GENEALOGIA & ORIGEM (OPCIONAL) -->
          <div class="modal-tab-pane" id="tab-pane-genealogia">
            <div class="alert-banner" style="background:#f8fafc; border:1px solid #e2e8f0; color:#475569; margin-bottom:1.15rem; padding:0.7rem 0.95rem; font-size:0.83rem; border-radius:8px;">
              🧬 <strong>Genealogia &amp; Aquisição:</strong> Estes campos são complementares. Preencha apenas as informações que possuir.
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label>Data de Nascimento <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="date" id="ani-dtnasc" class="form-control" value="${item.dataNascimento || ''}" />
              </div>

              <div class="form-group">
                <label>Registro Genealógico / RGN / RGD <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="text" id="ani-registro" class="form-control" value="${item.registro || ''}" placeholder="Ex.: ABCZ 123456" />
              </div>

              <div class="form-group">
                <label>Pai / Touro / Sêmen IA <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="text" id="ani-pai" class="form-control" value="${item.pai || ''}" placeholder="Ex.: REM Armador, Brinco 12, etc." />
              </div>

              <div class="form-group">
                <label>Mãe / Matriz <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="text" id="ani-mae" class="form-control" value="${item.mae || ''}" placeholder="Ex.: Matriz 45, Vaca Estrela, etc." />
              </div>

              <div class="form-group">
                <label>Origem do Animal <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <select id="ani-origem" class="form-control">
                  <option value="Cria Própria / Nascido na Fazenda" ${item.origem === 'Cria Própria / Nascido na Fazenda' || !item.origem ? 'selected' : ''}>Cria Própria (Nascido na Fazenda)</option>
                  <option value="Compra de Terceiros / Leilão" ${item.origem === 'Compra de Terceiros / Leilão' ? 'selected' : ''}>Compra de Terceiros / Leilão</option>
                  <option value="Transferência de Outra Unidade" ${item.origem === 'Transferência de Outra Unidade' ? 'selected' : ''}>Transferência de Outra Unidade</option>
                  <option value="Doação / Projeto de Pesquisa" ${item.origem === 'Doação / Projeto de Pesquisa' ? 'selected' : ''}>Doação / Projeto de Pesquisa</option>
                  <option value="Não Informado" ${item.origem === 'Não Informado' ? 'selected' : ''}>Não Informado</option>
                </select>
              </div>

              <div class="form-group">
                <label>Aptidão / Finalidade <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <select id="ani-finalidade" class="form-control">
                  <option value="Corte / Carne" ${item.finalidade === 'Corte / Carne' || !item.finalidade ? 'selected' : ''}>Corte / Produção de Carne</option>
                  <option value="Leite" ${item.finalidade === 'Leite' ? 'selected' : ''}>Leite</option>
                  <option value="Dupla Aptidão" ${item.finalidade === 'Dupla Aptidão' ? 'selected' : ''}>Dupla Aptidão</option>
                  <option value="Reprodução / Genética P.O." ${item.finalidade === 'Reprodução / Genética P.O.' ? 'selected' : ''}>Reprodução / Genética P.O.</option>
                  <option value="Ensino & Pesquisa SIPA" ${item.finalidade === 'Ensino & Pesquisa SIPA' ? 'selected' : ''}>Ensino &amp; Pesquisa SIPA</option>
                  <option value="Outra" ${item.finalidade === 'Outra' ? 'selected' : ''}>Outra</option>
                </select>
              </div>

              <div class="form-group">
                <label>Valor de Compra (R$) <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="number" step="0.01" id="ani-valor" class="form-control" value="${item.valorCompra || ''}" placeholder="Ex.: 3200.00" />
              </div>

              <div class="form-group">
                <label>Data de Entrada no Plantel <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="date" id="ani-dtentrada" class="form-control" value="${item.dataEntrada || hoje}" />
              </div>
            </div>

            <div style="margin-top:1.25rem; display:flex; justify-content:space-between; align-items:center; padding-top:0.85rem; border-top:1px solid #e2e8f0; flex-wrap:wrap; gap:0.5rem;">
              <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusViews.trocarAbaModalAnimal('essencial')">
                ⬅ Voltar: Essencial
              </button>
              <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusViews.trocarAbaModalAnimal('manejo')">
                Próximo: Manejo &amp; Piquete ➔
              </button>
            </div>
          </div>

          <!-- ABA 3: MANEJO, PIQUETE & PESAGEM (OPCIONAL) -->
          <div class="modal-tab-pane" id="tab-pane-manejo">
            <div class="alert-banner" style="background:#f8fafc; border:1px solid #e2e8f0; color:#475569; margin-bottom:1.15rem; padding:0.7rem 0.95rem; font-size:0.83rem; border-radius:8px;">
              🌾 <strong>Manejo &amp; Localização:</strong> Associe o animal aos piquetes cadastrados no AMADEUS e registre o peso inicial se já aferido.
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label>Piquete Atual (Módulo Pastagens) <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <select id="ani-piquete" class="form-control">
                  <option value="">Sem piquete definido (Pasto Geral)</option>
                  ${pastagens.map((p) => `
                    <option value="${p.id}" ${item.piqueteId === p.id ? 'selected' : ''}>
                      ${p.piqueteNome} (${p.tipoPastagem})
                    </option>
                  `).join('')}
                </select>
                <small style="color:#64748b; font-size:0.75rem;">Vincula à taxa de lotação do pasto</small>
              </div>

              <div class="form-group">
                <label>Lote / Grupo de Manejo <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <input type="text" id="ani-lote" class="form-control" value="${item.lote || 'Lote Experimental 01'}" placeholder="Ex.: Lote Recria 01, Confinamento, Geral..." />
              </div>

              <div class="form-group">
                <label>Status do Animal no Rebanho <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <select id="ani-status" class="form-control">
                  <option value="Ativo" ${item.status === 'Ativo' || !item.status ? 'selected' : ''}>🟢 Ativo no Plantel</option>
                  <option value="Em Pastejo / Recria" ${item.status === 'Em Pastejo / Recria' ? 'selected' : ''}>🌱 Em Pastejo / Recria</option>
                  <option value="Em Engorda / Terminação" ${item.status === 'Em Engorda / Terminação' ? 'selected' : ''}>🥩 Em Engorda / Terminação</option>
                  <option value="Em Reprodução" ${item.status === 'Em Reprodução' ? 'selected' : ''}>🧬 Em Reprodução</option>
                  <option value="Quarentena / Tratamento" ${item.status === 'Quarentena / Tratamento' ? 'selected' : ''}>⚠️ Quarentena / Tratamento</option>
                  <option value="Vendido" ${item.status === 'Vendido' ? 'selected' : ''}>💰 Vendido</option>
                  <option value="Abatido" ${item.status === 'Abatido' ? 'selected' : ''}>🏭 Abatido</option>
                  <option value="Óbito" ${item.status === 'Óbito' ? 'selected' : ''}>❌ Óbito</option>
                </select>
              </div>

              ${
                !existente
                  ? `
                <div class="form-group">
                  <label>Data da 1ª Pesagem Inicial <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                  <input type="date" id="ani-dtpeso" class="form-control" value="${hoje}" />
                </div>
                <div class="form-group">
                  <label>Peso Inicial (kg) <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                  <input type="number" step="0.1" min="1" id="ani-peso" class="form-control" placeholder="Ex.: 250 (deixe em branco se pesar depois)" />
                  <small style="color:#64748b; font-size:0.75rem;">Se preenchido, gera o peso base de entrada</small>
                </div>
              `
                  : ''
              }

              <div class="form-group" style="grid-column: 1 / -1;">
                <label>Observações Zootécnicas &amp; Sanitárias <span style="color:#64748b; font-weight:normal;">(Opcional)</span></label>
                <textarea id="ani-obs" class="form-control" rows="2" placeholder="Vacinas aplicadas, histórico de vermifugação, características zootécnicas, marcas a fogo...">${item.observacoes || ''}</textarea>
              </div>
            </div>

            <div style="margin-top:1.25rem; display:flex; justify-content:flex-start; align-items:center; padding-top:0.85rem; border-top:1px solid #e2e8f0;">
              <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusViews.trocarAbaModalAnimal('genealogia')">
                ⬅ Voltar: Genealogia
              </button>
            </div>
          </div>

          <!-- BOTÕES DE AÇÃO FIXOS (DISPONÍVEIS DE QUALQUER ABA) -->
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:1.5rem; padding-top:1rem; border-top:2px solid #e2e8f0; flex-wrap:wrap; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">
              ✕ Cancelar
            </button>
            <div style="display:flex; gap:0.5rem; align-items:center;">
              <button type="submit" class="btn btn-primary" style="padding:0.6rem 1.4rem; font-weight:700;">
                💾 Salvar Animal no Rebanho
              </button>
            </div>
          </div>
        </form>
      `,
      'modal-card-lg'
    );
  },

  salvarAnimal(e, idExistente) {
    if (e) e.preventDefault();
    const core = window.AmadeusCore;
    if (idExistente && !core.requireAdmin('editar animal')) return;
    if (!idExistente && !core.requireCreate('cadastrar animal')) return;

    const brinco = document.getElementById('ani-brinco')?.value.trim();
    const nome = document.getElementById('ani-nome')?.value.trim();
    const sexo = document.getElementById('ani-sexo')?.value;
    const categoria = document.getElementById('ani-categoria')?.value;

    if (!brinco || !nome || !sexo || !categoria) {
      this.trocarAbaModalAnimal('essencial');
      if (!brinco) document.getElementById('ani-brinco')?.focus();
      else if (!nome) document.getElementById('ani-nome')?.focus();
      else if (!sexo) document.getElementById('ani-sexo')?.focus();
      else if (!categoria) document.getElementById('ani-categoria')?.focus();
      core.toast('Preencha os 4 campos obrigatórios: Brinco, Nome, Sexo e Categoria.', 'warning');
      return;
    }

    const especie = document.getElementById('ani-esp')?.value || 'Bovino';
    const raca = document.getElementById('ani-raca')?.value.trim() || '';
    const pelagem = document.getElementById('ani-pelagem')?.value.trim() || '';
    const rfid = document.getElementById('ani-rfid')?.value.trim() || '';

    const dataNascimento = document.getElementById('ani-dtnasc')?.value || '';
    const registro = document.getElementById('ani-registro')?.value.trim() || '';
    const pai = document.getElementById('ani-pai')?.value.trim() || '';
    const mae = document.getElementById('ani-mae')?.value.trim() || '';
    const origem = document.getElementById('ani-origem')?.value || 'Cria Própria / Nascido na Fazenda';
    const finalidade = document.getElementById('ani-finalidade')?.value || 'Corte / Carne';
    const valorCompra = parseFloat(document.getElementById('ani-valor')?.value) || 0;
    const dataEntrada = document.getElementById('ani-dtentrada')?.value || '';

    const piqueteEl = document.getElementById('ani-piquete');
    const piqueteId = piqueteEl?.value || '';
    const piqueteNome = piqueteId && piqueteEl?.selectedIndex >= 0 ? piqueteEl.options[piqueteEl.selectedIndex].text.split('(')[0].trim() : '';
    const lote = document.getElementById('ani-lote')?.value.trim() || 'Geral';
    const status = document.getElementById('ani-status')?.value || 'Ativo';
    const observacoes = document.getElementById('ani-obs')?.value.trim() || '';

    if (idExistente) {
      const a = core.db.animais.find((x) => x.id === idExistente);
      if (a) {
        a.brinco = brinco;
        a.nome = nome;
        a.sexo = sexo;
        a.categoria = categoria;
        a.especie = especie;
        a.raca = raca;
        a.pelagem = pelagem;
        a.rfid = rfid;
        if (dataNascimento) a.dataNascimento = dataNascimento;
        a.registro = registro;
        a.pai = pai;
        a.mae = mae;
        a.origem = origem;
        a.finalidade = finalidade;
        a.valorCompra = valorCompra;
        a.dataEntrada = dataEntrada || a.dataEntrada || '';
        a.piqueteId = piqueteId;
        a.piqueteNome = piqueteNome;
        a.lote = lote;
        a.status = status;
        a.observacoes = observacoes;
      }
    } else {
      const id = 'ani-' + Date.now();
      const novoAnimal = {
        id,
        brinco,
        nome,
        sexo,
        categoria,
        especie,
        raca,
        pelagem,
        rfid,
        dataNascimento: dataNascimento || new Date().toISOString().slice(0, 10),
        registro,
        pai,
        mae,
        origem,
        finalidade,
        valorCompra,
        dataEntrada: dataEntrada || new Date().toISOString().slice(0, 10),
        piqueteId,
        piqueteNome,
        lote,
        status,
        observacoes,
        pesagens: []
      };

      const pesoVal = parseFloat(document.getElementById('ani-peso')?.value);
      const dtPesoVal = document.getElementById('ani-dtpeso')?.value || new Date().toISOString().slice(0, 10);
      if (pesoVal > 0) {
        novoAnimal.pesagens.push({
          id: 'p-' + Date.now(),
          data: dtPesoVal,
          peso: pesoVal,
          observacao: 'Pesagem inicial de entrada'
        });
      }

      core.db.animais.push(novoAnimal);
      core.animalSelecionadoId = id;
    }

    core.saveDatabase('Salvou animal');
    this.fecharModal();
    core.toast(idExistente ? 'Dados do animal atualizados com sucesso!' : 'Novo animal cadastrado no rebanho!');
    this.renderApp();
  },

  excluirAnimal(animalId) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir um animal do rebanho')) return;
    const idx = core.db.animais.findIndex((a) => a.id === animalId);
    if (idx === -1) return;
    const item = core.db.animais[idx];
    core.registrarExclusao('Animais', item, `${item.brinco} (${item.nome})`);
    core.db.animais.splice(idx, 1);
    core.animalSelecionadoId = core.db.animais[0]?.id || null;
    core.saveDatabase();
    core.toast('Animal excluído e enviado ao Histórico de Exclusões.');
    this.renderApp();
  },

  abrirModalPesagem(animalId, pesagemId = null) {
    const core = window.AmadeusCore;
    if (pesagemId && !core.requireAdmin('editar uma pesagem já lançada')) return;
    if (!pesagemId && !core.requireCreate('registrar uma nova pesagem')) return;
    const animal = core.db.animais.find((a) => a.id === animalId);
    if (!animal) return;
    const existente = pesagemId ? animal.pesagens.find((p) => p.id === pesagemId) : null;
    const item = existente || {
      data: new Date().toISOString().slice(0, 10),
      peso: '',
      observacao: ''
    };

    this.abrirModalGenerico(
      existente
        ? `✏️ Editar Pesagem — ${animal.brinco} (${animal.nome})`
        : `⚖️ Registrar Nova Pesagem — ${animal.brinco} (${animal.nome})`,
      `
        <form onsubmit="AmadeusViews.salvarPesagem(event, '${animal.id}', '${existente ? existente.id : ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Data da Pesagem *</label>
              <input type="date" id="pesag-data" class="form-control" value="${item.data}" required />
            </div>
            <div class="form-group">
              <label>Peso Medido (kg) *</label>
              <input type="number" step="0.1" min="1" id="pesag-peso" class="form-control" value="${item.peso}" required />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Observação Nutricional / Sanitária</label>
            <input type="text" id="pesag-obs" class="form-control" value="${item.observacao || ''}" placeholder="Ex.: Suplementação mineral, vermifugação..." />
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">⚖️ Salvar Pesagem e Recalcular GMD</button>
          </div>
        </form>
      `
    );
  },

  salvarPesagem(e, animalId, pesagemId) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (pesagemId && !core.requireAdmin('editar pesagem')) return;
    if (!pesagemId && !core.requireCreate('registrar pesagem')) return;
    const animal = core.db.animais.find((a) => a.id === animalId);
    if (!animal) return;

    if (pesagemId) {
      const p = animal.pesagens.find((x) => x.id === pesagemId);
      if (p) {
        p.data = document.getElementById('pesag-data').value;
        p.peso = parseFloat(document.getElementById('pesag-peso').value) || 0;
        p.observacao = document.getElementById('pesag-obs').value.trim();
      }
    } else {
      animal.pesagens.push({
        id: 'p-' + Date.now(),
        data: document.getElementById('pesag-data').value,
        peso: parseFloat(document.getElementById('pesag-peso').value) || 0,
        observacao: document.getElementById('pesag-obs').value.trim()
      });
    }
    core.saveDatabase(`Pesagem animal ${animal.brinco}`);
    this.fecharModal();
    const m = core.calcularMetricasAnimal(animal);
    core.toast(`Pesagem salva! GMD Global atualizado: +${m.gmdGlobal.toFixed(3)} kg/dia.`);
    this.renderApp();
  },

  excluirPesagem(animalId, pesagemId) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir uma pesagem já lançada')) return;
    const animal = core.db.animais.find((a) => a.id === animalId);
    if (!animal) return;
    animal.pesagens = animal.pesagens.filter((p) => p.id !== pesagemId);
    core.saveDatabase();
    core.toast('Pesagem excluída e GMD recalculado.');
    this.renderApp();
  },

  // --------------------------------------------------------------------------
  // Modais de Sanidade e Bebedouros
  // --------------------------------------------------------------------------
  abrirModalChecklistSanidade(id = null) {
    const core = window.AmadeusCore;
    if (id && !core.requireAdmin('editar checklist sanitário')) return;
    if (!id && !core.requireCreate('cadastrar checklist sanitário')) return;
    const lista = core.db.checkSanidade || [];
    const ex = id ? lista.find((x) => x.id === id) : null;
    const hoje = new Date().toISOString().slice(0, 10);
    const respPadrao = core.currentUser?.nome || 'Guilherme Dias Pereira';

    const item = ex || {
      data: hoje,
      loteOuAnimal: 'Lote Experimental 01 (Bovinos)',
      estadoGeral: 'Ótimo',
      escoreCorporal: '3.5 / 5.0 (Adequado)',
      vacinacaoVermifugacao: 'Em dia',
      sinaisClinicos: 'Nenhum sinal de febre, tristeza ou claudicação',
      situacaoBebedouros: 'Bebedouros limpos, água fresca e boia regulada',
      limpezaCocho: 'Cocho limpo com sal mineral reposto',
      responsavel: respPadrao,
      observacoes: ''
    };

    this.abrirModalGenerico(
      ex ? '✏️ Editar Checklist de Sanidade' : '📋 Novo Checklist de Sanidade & Bebedouros',
      `
        <form onsubmit="AmadeusViews.salvarChecklistSanidade(event, '${id || ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Data da Vistoria *</label>
              <input type="date" id="san-data" class="form-control" value="${item.data}" required />
            </div>
            <div class="form-group">
              <label>Lote ou Animal Avaliado *</label>
              <input type="text" id="san-lote" class="form-control" value="${item.loteOuAnimal}" placeholder="Ex: Lote Bovino 01, Brinco 105..." required />
            </div>
            <div class="form-group">
              <label>Estado Geral de Saúde *</label>
              <select id="san-estado" class="form-control" required>
                <option value="Ótimo" ${item.estadoGeral === 'Ótimo' ? 'selected' : ''}>🟢 Ótimo (Ativo, vigoroso e alimentando bem)</option>
                <option value="Bom" ${item.estadoGeral === 'Bom' ? 'selected' : ''}>🔵 Bom (Comportamento normal)</option>
                <option value="Regular" ${item.estadoGeral === 'Regular' ? 'selected' : ''}>🟡 Regular (Necessita observação)</option>
                <option value="Alerta" ${item.estadoGeral === 'Alerta' ? 'selected' : ''}>🔴 Alerta / Enfermidade (Isolar animal)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Escore de Condição Corporal (ECC) *</label>
              <select id="san-ecc" class="form-control" required>
                <option value="1.0 - 2.0 (Muito Magro)" ${item.escoreCorporal.includes('Muito Magro') ? 'selected' : ''}>1.0 - 2.0 (Muito Magro / Desnutrido)</option>
                <option value="2.5 - 3.0 (Moderado)" ${item.escoreCorporal.includes('Moderado') ? 'selected' : ''}>2.5 - 3.0 (Moderado)</option>
                <option value="3.5 / 5.0 (Adequado)" ${item.escoreCorporal.includes('Adequado') ? 'selected' : ''}>3.5 / 5.0 (Adequado / Ideal p/ Pastejo)</option>
                <option value="4.0 - 5.0 (Gordo)" ${item.escoreCorporal.includes('Gordo') ? 'selected' : ''}>4.0 - 5.0 (Gordo / Acabamento)</option>
              </select>
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Status Vacinação &amp; Vermifugação</label>
              <input type="text" id="san-vac" class="form-control" value="${item.vacinacaoVermifugacao}" placeholder="Ex: Aftosa aplicada, vermífugo aos 90 dias..." />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Sinais Clínicos / Inspeção Visual</label>
              <input type="text" id="san-sinais" class="form-control" value="${item.sinaisClinicos}" placeholder="Ex: Olhos brilhantes, sem corrimento nasal, cascos íntegros..." />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Condição dos Bebedouros (Água &amp; Vazão) *</label>
              <input type="text" id="san-bebedouro" class="form-control" value="${item.situacaoBebedouros}" placeholder="Ex: Limpos, água limpa e fresca, vazão contínua..." required />
            </div>
            <div class="form-group">
              <label>Limpeza de Cochos &amp; Mineralização</label>
              <input type="text" id="san-cocho" class="form-control" value="${item.limpezaCocho}" placeholder="Ex: Cocho limpo, sal proteinado reposto..." />
            </div>
            <div class="form-group">
              <label>Responsável Técnico / Aluno *</label>
              <input type="text" id="san-resp" class="form-control" value="${item.responsavel}" required />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Observações Adicionais</label>
            <textarea id="san-obs" class="form-control" rows="2" placeholder="Observações de conduta, tempo de ruminação ou encaminhamentos...">${item.observacoes || ''}</textarea>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Checklist Sanitário</button>
          </div>
        </form>
      `
    );
  },

  salvarChecklistSanidade(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!Array.isArray(core.db.checkSanidade)) core.db.checkSanidade = [];

    const novo = {
      id: idExistente || 'san-' + Date.now(),
      data: document.getElementById('san-data').value,
      loteOuAnimal: document.getElementById('san-lote').value.trim(),
      estadoGeral: document.getElementById('san-estado').value,
      escoreCorporal: document.getElementById('san-ecc').value,
      vacinacaoVermifugacao: document.getElementById('san-vac').value.trim(),
      sinaisClinicos: document.getElementById('san-sinais').value.trim(),
      situacaoBebedouros: document.getElementById('san-bebedouro').value.trim(),
      limpezaCocho: document.getElementById('san-cocho').value.trim(),
      responsavel: document.getElementById('san-resp').value.trim(),
      observacoes: document.getElementById('san-obs').value.trim()
    };

    if (idExistente) {
      const idx = core.db.checkSanidade.findIndex((x) => x.id === idExistente);
      if (idx !== -1) core.db.checkSanidade[idx] = novo;
    } else {
      core.db.checkSanidade.unshift(novo);
    }

    core.saveDatabase(`Salvou checklist de sanidade: ${novo.loteOuAnimal}`);
    core.toast('🩺 Checklist sanitário registrado com sucesso!');
    this.fecharModal();
    this.renderApp();
  },

  excluirChecklistSanidade(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir checklist sanitário')) return;
    if (!confirm('Deseja excluir este registro de checklist sanitário?')) return;
    core.db.checkSanidade = (core.db.checkSanidade || []).filter((x) => x.id !== id);
    core.saveDatabase('Excluiu checklist sanitário');
    core.toast('Checklist sanitário excluído.');
    this.renderApp();
  },

  // --------------------------------------------------------------------------
  // Modais de Cadastro de Pastagens, Altura & Bebedouros
  // --------------------------------------------------------------------------
  abrirModalAvaliacaoPastagem(id = null) {
    const core = window.AmadeusCore;
    if (id && !core.requireAdmin('editar avaliação de pastagem')) return;
    if (!id && !core.requireCreate('cadastrar avaliação de pastagem')) return;
    const lista = core.db.pastagens || [];
    const ex = id ? lista.find((x) => x.id === id) : null;
    const hoje = new Date().toISOString().slice(0, 10);
    const respPadrao = core.currentUser?.nome || 'Guilherme Dias Pereira';

    const item = ex || {
      piqueteNome: 'Piquete 01 — ILP Campus IF Baiano',
      areaHa: 1.5,
      tipoPastagem: 'Brachiaria ruziziensis',
      dataAvaliacao: hoje,
      alturaMediaCm: 30,
      alturaEntradaCm: 30,
      alturaSaidaCm: 15,
      condicaoGeral: 'Excelente',
      coberturaSoloPct: 90,
      statusBebedouro: 'Operacional (Água limpa e fresca)',
      cargaAnimalCabecas: 4,
      diasOcupacao: 10,
      responsavel: respPadrao,
      observacoes: ''
    };

    this.abrirModalGenerico(
      ex ? '✏️ Editar Avaliação de Pastagem' : '🌾 Cadastrar Forrageira, Altura do Pasto & Bebedouro',
      `
        <form onsubmit="AmadeusViews.salvarAvaliacaoPastagem(event, '${id || ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Identificação do Piquete *</label>
              <input type="text" id="past-piquete" class="form-control" value="${item.piqueteNome}" placeholder="Ex: Piquete 01, Piquete ILP..." required />
            </div>
            <div class="form-group">
              <label>Área do Piquete (ha) *</label>
              <input type="number" step="0.05" id="past-area" class="form-control" value="${item.areaHa}" required />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Tipo de Pastagem / Espécie Forrageira *</label>
              <select id="past-tipo-select" class="form-control" onchange="if(this.value!=='outro'){document.getElementById('past-tipo').value=this.value;}">
                <option value="Brachiaria ruziziensis" ${item.tipoPastagem.includes('ruziziensis') ? 'selected' : ''}>Brachiaria ruziziensis (Ideal p/ SPD e consórcio com Milho)</option>
                <option value="Brachiaria humidicola (Quicuio-da-Amazônia)" ${item.tipoPastagem.includes('humidicola') ? 'selected' : ''}>Brachiaria humidicola (Quicuio-da-Amazônia / Áreas úmidas)</option>
                <option value="Brachiaria brizantha cv. Xaraés (Toledo)" ${item.tipoPastagem.includes('Xaraés') || item.tipoPastagem.includes('xaraes') ? 'selected' : ''}>Brachiaria brizantha cv. Xaraés / Toledo (Rápida rebrota)</option>
                <option value="Brachiaria brizantha cv. Marandu" ${item.tipoPastagem.includes('Marandu') ? 'selected' : ''}>Brachiaria brizantha cv. Marandu (Braquiarão)</option>
                <option value="Panicum maximum cv. Mombaça" ${item.tipoPastagem.includes('Mombaça') ? 'selected' : ''}>Panicum maximum cv. Mombaça</option>
                <option value="Panicum maximum cv. BRS Zuri" ${item.tipoPastagem.includes('Zuri') ? 'selected' : ''}>Panicum maximum cv. BRS Zuri</option>
                <option value="Panicum maximum cv. BRS Tamani" ${item.tipoPastagem.includes('Tamani') ? 'selected' : ''}>Panicum maximum cv. BRS Tamani</option>
                <option value="Andropogon gayanus" ${item.tipoPastagem.includes('Andropogon') ? 'selected' : ''}>Andropogon gayanus</option>
                <option value="Capim Elefante BRS Capiaçu" ${item.tipoPastagem.includes('Capiaçu') ? 'selected' : ''}>Capim Elefante BRS Capiaçu (Capineira)</option>
                <option value="outro">Outra espécie forrageira (digitar abaixo)</option>
              </select>
              <input type="text" id="past-tipo" class="form-control" style="margin-top:0.35rem;" value="${item.tipoPastagem}" placeholder="Nome da espécie / consórcio forrageiro" required />
            </div>
            <div class="form-group">
              <label>Data da Medição *</label>
              <input type="date" id="past-data" class="form-control" value="${item.dataAvaliacao}" required />
            </div>
            <div class="form-group">
              <label>Altura Média Atual do Pasto (cm) *</label>
              <input type="number" step="1" id="past-alt" class="form-control" value="${item.alturaMediaCm}" required />
            </div>
            <div class="form-group">
              <label>Altura Alvo de Entrada (cm) *</label>
              <input type="number" step="1" id="past-alt-ent" class="form-control" value="${item.alturaEntradaCm}" required />
            </div>
            <div class="form-group">
              <label>Altura Alvo de Saída / Resíduo (cm) *</label>
              <input type="number" step="1" id="past-alt-sai" class="form-control" value="${item.alturaSaidaCm}" required />
            </div>
            <div class="form-group">
              <label>Condição Geral do Pasto *</label>
              <select id="past-cond" class="form-control" required>
                <option value="Excelente" ${item.condicaoGeral === 'Excelente' ? 'selected' : ''}>🟢 Excelente (Densa, sem invasoras)</option>
                <option value="Boa" ${item.condicaoGeral === 'Boa' ? 'selected' : ''}>🔵 Boa (Boa cobertura vegetal)</option>
                <option value="Regular" ${item.condicaoGeral === 'Regular' ? 'selected' : ''}>🟡 Regular (Presença de invasoras/falhas)</option>
                <option value="Degradada / Rapada" ${item.condicaoGeral.includes('Rapada') ? 'selected' : ''}>🔴 Degradada / Superpastejada</option>
              </select>
            </div>
            <div class="form-group">
              <label>Taxa de Cobertura do Solo (%)</label>
              <input type="number" step="1" max="100" id="past-cob" class="form-control" value="${item.coberturaSoloPct}" />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Condição &amp; Status do Bebedouro *</label>
              <select id="past-bebedouro-sel" class="form-control" onchange="document.getElementById('past-bebedouro').value=this.value;">
                <option value="Operacional (Água limpa, fresca e abundante)">🟢 Operacional (Água limpa, fresca e abundante)</option>
                <option value="Operacional (Boia regulada, necessita limpeza leve)">🟡 Operacional (Boia regulada, necessita limpeza leve)</option>
                <option value="Vazamento / Boia com defeito">🟠 Manutenção necessária (Vazamento ou boia emperrada)</option>
                <option value="Seco / Sem abastecimento">🔴 Alerta (Seco / Sem abastecimento de água)</option>
              </select>
              <input type="text" id="past-bebedouro" class="form-control" style="margin-top:0.35rem;" value="${item.statusBebedouro}" placeholder="Status e observações do bebedouro" required />
            </div>
            <div class="form-group">
              <label>Número de Cabeças / Carga</label>
              <input type="number" step="1" id="past-carga" class="form-control" value="${item.cargaAnimalCabecas}" />
            </div>
            <div class="form-group">
              <label>Dias de Ocupação Atual</label>
              <input type="number" step="1" id="past-dias" class="form-control" value="${item.diasOcupacao}" />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Responsável pela Avaliação *</label>
              <input type="text" id="past-resp" class="form-control" value="${item.responsavel}" required />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Observações Técnicas de Manejo e Pastejo</label>
            <textarea id="past-obs" class="form-control" rows="2" placeholder="Rebrota, uniformidade de pastejo, presença de fezes, adubação de pastagem...">${item.observacoes || ''}</textarea>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Piquete &amp; Pastagem</button>
          </div>
        </form>
      `
    );
  },

  salvarAvaliacaoPastagem(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!Array.isArray(core.db.pastagens)) core.db.pastagens = [];

    const novo = {
      id: idExistente || 'past-' + Date.now(),
      piqueteNome: document.getElementById('past-piquete').value.trim(),
      areaHa: parseFloat(document.getElementById('past-area').value) || 0,
      tipoPastagem: document.getElementById('past-tipo').value.trim(),
      dataAvaliacao: document.getElementById('past-data').value,
      alturaMediaCm: parseFloat(document.getElementById('past-alt').value) || 0,
      alturaEntradaCm: parseFloat(document.getElementById('past-alt-ent').value) || 30,
      alturaSaidaCm: parseFloat(document.getElementById('past-alt-sai').value) || 15,
      condicaoGeral: document.getElementById('past-cond').value,
      coberturaSoloPct: parseFloat(document.getElementById('past-cob').value) || 0,
      statusBebedouro: document.getElementById('past-bebedouro').value.trim(),
      cargaAnimalCabecas: parseInt(document.getElementById('past-carga').value, 10) || 0,
      diasOcupacao: parseInt(document.getElementById('past-dias').value, 10) || 0,
      responsavel: document.getElementById('past-resp').value.trim(),
      observacoes: document.getElementById('past-obs').value.trim()
    };

    if (idExistente) {
      const idx = core.db.pastagens.findIndex((x) => x.id === idExistente);
      if (idx !== -1) core.db.pastagens[idx] = novo;
    } else {
      core.db.pastagens.unshift(novo);
    }

    core.saveDatabase(`Salvou avaliação de pastagem: ${novo.piqueteNome} (${novo.tipoPastagem})`);
    core.toast('🌾 Avaliação de pastagem e forrageira salva com sucesso!');
    this.fecharModal();
    this.renderApp();
  },

  excluirAvaliacaoPastagem(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir avaliação de pastagem')) return;
    if (!confirm('Deseja excluir este registro de pastagem?')) return;
    core.db.pastagens = (core.db.pastagens || []).filter((x) => x.id !== id);
    core.saveDatabase('Excluiu avaliação de pastagem');
    core.toast('Avaliação de pastagem removida.');
    this.renderApp();
  },

  // ==========================================================================
  // 7. MÓDULO DE ANOTAÇÕES COM ISOLAMENTO DE PRIVACIDADE (Seção 7)
  // ==========================================================================
  viewAnotacoes() {
    const core = window.AmadeusCore;
    const isAdmin = core.isAdmin();
    const canCreate = core.canCreate();
    const rascunho = core.getNoteDraft() || {
      titulo: '',
      categoria: 'Campo',
      conteudo: '',
      localizacao: 'Área experimental IF Baiano',
      privada: true,
      fixada: false
    };
    let notas = core.getVisibleNotesForCurrentUser();
    const q = core.noteFilters.busca.toLowerCase().trim();
    if (q) {
      notas = notas.filter(
        (n) =>
          n.titulo.toLowerCase().includes(q) ||
          (n.conteudoVisivel || '').toLowerCase().includes(q) ||
          (n.categoria || '').toLowerCase().includes(q)
      );
    }

    return `
      <div class="page-header-clean">
        <div class="page-header-info">
          <div class="page-header-title">
            📝 Bloco de Anotações Técnicas
            <span class="page-header-badge">Isolamento Privado</span>
          </div>
          <div class="page-header-sub">Notas privadas por autor com salvamento contínuo no aparelho · Somente o que você marcar como compartilhada é visível</div>
        </div>
        <div class="page-header-actions">
          <span class="status-pill" style="font-size:0.78rem;">🔒 ${notas.length} nota(s) visíveis</span>
        </div>
      </div>

      ${
        canCreate
          ? `
      <div class="card">
        <div class="card-header">
          <div class="card-title">📝 Criar Nova Anotação (Rascunho Automático Ativo)</div>
          <span id="draft-save-indicator" style="font-size:0.76rem; color:var(--green-700); font-weight:600;">
            ${rascunho.salvoEm ? `Rascunho recuperado automaticamente (${rascunho.salvoEm})` : 'Salvamento automático no dispositivo ativado'}
          </span>
        </div>

        <form onsubmit="AmadeusViews.salvarAnotacao(event)">
          <div class="form-grid">
            <div class="form-group">
              <label>Título da Anotação *</label>
              <input type="text" id="not-titulo" class="form-control" value="${rascunho.titulo || ''}"
                oninput="AmadeusViews.atualizarRascunhoNota()" placeholder="Ex.: Observação de praga no talhão, lembrete rápido..." required />
            </div>
            <div class="form-group">
              <label>Categoria</label>
              <select id="not-cat" class="form-control" onchange="AmadeusViews.atualizarRascunhoNota()">
                <option value="Campo" ${rascunho.categoria === 'Campo' ? 'selected' : ''}>Campo</option>
                <option value="Pesquisa" ${rascunho.categoria === 'Pesquisa' ? 'selected' : ''}>Pesquisa</option>
                <option value="Pecuária" ${rascunho.categoria === 'Pecuária' ? 'selected' : ''}>Pecuária</option>
                <option value="Agricultura" ${rascunho.categoria === 'Agricultura' ? 'selected' : ''}>Agricultura</option>
                <option value="Urgente" ${rascunho.categoria === 'Urgente' ? 'selected' : ''}>Urgente</option>
              </select>
            </div>
            <div class="form-group">
              <label>Localização</label>
              <div style="display:flex; gap:0.4rem;">
                <input type="text" id="not-local" class="form-control" value="${rascunho.localizacao || ''}"
                  oninput="AmadeusViews.atualizarRascunhoNota()" />
                <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusViews.capturarGPS('not-local')">📍</button>
              </div>
            </div>
            <div class="form-group">
              <label>Privacidade / Compartilhamento</label>
              <select id="not-priv" class="form-control" onchange="AmadeusViews.atualizarRascunhoNota()">
                <option value="privada" ${rascunho.privada !== false ? 'selected' : ''}>🔒 Privada (Padrão · Somente Eu)</option>
                <option value="compartilhada" ${rascunho.privada === false ? 'selected' : ''}>🌐 Compartilhada Opcionalmente com Equipe</option>
              </select>
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0.75rem;">
            <label>Conteúdo da Nota *</label>
            <textarea id="not-conteudo" class="form-control" rows="3"
              oninput="AmadeusViews.atualizarRascunhoNota()" placeholder="Digite sua anotação (salva automaticamente enquanto você digita no celular)..." required>${rascunho.conteudo || ''}</textarea>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <label style="font-size:0.84rem; display:flex; align-items:center; gap:0.4rem;">
              <input type="checkbox" id="not-fixada" ${rascunho.fixada ? 'checked' : ''} onchange="AmadeusViews.atualizarRascunhoNota()" />
              📌 Fixar esta nota no topo como importante
            </label>
            <div style="display:flex; gap:0.5rem;">
              <button type="button" class="btn btn-secondary" onclick="AmadeusCore.clearNoteDraft(); AmadeusViews.renderMainContent();">Limpar Rascunho</button>
              <button type="submit" class="btn btn-primary">💾 Salvar Anotação</button>
            </div>
          </div>
        </form>
      </div>
      `
          : ''
      }

      <div class="card">
        <div class="card-header">
          <div class="card-title">🗂️ Suas Anotações e Notas Compartilhadas (${notas.length})</div>
          <input type="text" class="form-control" style="max-width:280px;" placeholder="Pesquisar anotações..."
            value="${core.noteFilters.busca}" oninput="AmadeusCore.noteFilters.busca=this.value; AmadeusViews.renderMainContent();" />
        </div>

        <div class="schedule-cards-grid">
          ${notas
            .map((n) => {
              const podeGerenciar = isAdmin || (canCreate && n.autorId === core.currentUser.id);
              return `
                <div class="card" style="margin-bottom:0; border-left:5px solid ${n.fixada ? '#f59e0b' : '#166534'};">
                  <div style="display:flex; justify-content:space-between; font-size:0.75rem; margin-bottom:0.35rem;">
                    <span>
                      ${n.fixada ? '📌 <strong>FIXADA</strong> · ' : ''}
                      <span class="role-badge role-comum">${n.categoria}</span>
                    </span>
                    <span>${n.privada ? '🔒 Privada (' + n.autorNome + ')' : '🌐 Compartilhada (' + n.autorNome + ')'}</span>
                  </div>
                  <div style="font-weight:800; font-size:1rem; margin-bottom:0.35rem;">${n.titulo}</div>
                  <p style="font-size:0.86rem; color:var(--slate-700); margin-bottom:0.65rem; white-space:pre-wrap;">${n.conteudoVisivel}</p>
                  <div style="font-size:0.75rem; color:var(--slate-500); margin-bottom:0.65rem;">
                    📍 ${n.localizacao || 'Sem local'}
                  </div>
                  <div style="display:flex; gap:0.35rem; flex-wrap:wrap; border-top:1px solid var(--slate-200); padding-top:0.55rem;">
                    ${
                      canCreate
                        ? `
                      <button class="btn btn-sm btn-primary" onclick="AmadeusViews.converterNotaEmAtividade('${n.id}')">
                        🚜 Converter em Atividade
                      </button>
                    `
                        : ''
                    }
                    ${
                      podeGerenciar
                        ? `
                      <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalEditarNota('${n.id}')">✏️ Editar</button>
                      <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.alternarFixarNota('${n.id}')">📌</button>
                      <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirNota('${n.id}')">🗑️</button>
                    `
                        : ''
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  },

  abrirModalEditarNota(notaId) {
    const core = window.AmadeusCore;
    const visiveis = core.getVisibleNotesForCurrentUser();
    const n = visiveis.find((x) => x.id === notaId);
    if (!n) return;
    if (n.autorId !== core.currentUser.id && !core.requireAdmin('editar anotação compartilhada')) return;

    this.abrirModalGenerico(
      '✏️ Editar Anotação',
      `
        <form onsubmit="AmadeusViews.salvarEdicaoNota(event, '${n.id}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Título *</label>
              <input type="text" id="ed-not-titulo" class="form-control" value="${n.titulo}" required />
            </div>
            <div class="form-group">
              <label>Categoria</label>
              <input type="text" id="ed-not-cat" class="form-control" value="${n.categoria}" required />
            </div>
            <div class="form-group">
              <label>Localização</label>
              <input type="text" id="ed-not-local" class="form-control" value="${n.localizacao || ''}" />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Conteúdo *</label>
            <textarea id="ed-not-conteudo" class="form-control" rows="4" required>${n.conteudoVisivel}</textarea>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Alterações</button>
          </div>
        </form>
      `
    );
  },

  salvarEdicaoNota(e, notaId) {
    e.preventDefault();
    const core = window.AmadeusCore;
    const n = core.db.anotacoes.find((x) => x.id === notaId);
    if (!n) return;
    const novoTexto = document.getElementById('ed-not-conteudo').value.trim();
    n.titulo = document.getElementById('ed-not-titulo').value.trim();
    n.categoria = document.getElementById('ed-not-cat').value.trim();
    n.localizacao = document.getElementById('ed-not-local').value.trim();
    n.conteudo = n.privada ? core.encodePrivateContent(novoTexto, n.autorId) : novoTexto;
    n.dataAtualizacao = new Date().toISOString();
    core.saveDatabase('Editou anotação');
    this.fecharModal();
    core.toast('Anotação atualizada!');
    this.renderApp();
  },

  atualizarRascunhoNota() {
    window.AmadeusCore.saveNoteDraft({
      titulo: document.getElementById('not-titulo')?.value || '',
      categoria: document.getElementById('not-cat')?.value || 'Campo',
      localizacao: document.getElementById('not-local')?.value || '',
      privada: document.getElementById('not-priv')?.value !== 'compartilhada',
      conteudo: document.getElementById('not-conteudo')?.value || '',
      fixada: Boolean(document.getElementById('not-fixada')?.checked)
    });
  },

  salvarAnotacao(e) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.requireCreate('criar uma anotação')) return;
    const isPrivada = document.getElementById('not-priv').value === 'privada';
    const rawConteudo = document.getElementById('not-conteudo').value.trim();
    const uid = core.currentUser.id;

    const nova = {
      id: 'not-' + Date.now(),
      titulo: document.getElementById('not-titulo').value.trim(),
      categoria: document.getElementById('not-cat').value,
      localizacao: document.getElementById('not-local').value.trim(),
      privada: isPrivada,
      fixada: document.getElementById('not-fixada').checked,
      autorId: uid,
      autorNome: core.currentUser.nome,
      conteudo: isPrivada ? core.encodePrivateContent(rawConteudo, uid) : rawConteudo,
      dataCriacao: new Date().toISOString(),
      dataAtualizacao: new Date().toISOString(),
      anexos: []
    };

    core.db.anotacoes.unshift(nova);
    core.clearNoteDraft();
    core.saveDatabase('Criou anotação');
    core.toast(isPrivada ? 'Anotação privada salva com isolamento criptográfico!' : 'Anotação compartilhada salva!');
    this.renderApp();
  },

  converterNotaEmAtividade(notaId) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('converter nota em atividade')) return;
    const notas = core.getVisibleNotesForCurrentUser();
    const n = notas.find((x) => x.id === notaId);
    if (!n) return;
    core.activeTab = 'atividades';
    this.renderApp();
    this.abrirModalAtividade(null, {
      titulo: n.titulo,
      categoria: n.categoria === 'Pecuária' ? 'Pecuária' : 'Agricultura',
      data: new Date().toISOString().slice(0, 10),
      horasTrabalhadas: 2,
      local: n.localizacao || 'Área experimental IF Baiano',
      responsaveisIds: [core.db.pessoas[0].id],
      descricao: `[Convertida da Anotação] ${n.conteudoVisivel}`
    });
  },

  alternarFixarNota(notaId) {
    const core = window.AmadeusCore;
    const n = core.db.anotacoes.find((x) => x.id === notaId);
    if (!n) return;
    n.fixada = !n.fixada;
    core.saveDatabase();
    this.renderApp();
  },

  excluirNota(notaId) {
    const core = window.AmadeusCore;
    const idx = core.db.anotacoes.findIndex((x) => x.id === notaId);
    if (idx === -1) return;
    const item = core.db.anotacoes[idx];
    if (item.autorId !== core.currentUser.id && !core.requireAdmin('excluir anotação')) return;
    core.registrarExclusao('Anotações', item, item.titulo);
    core.db.anotacoes.splice(idx, 1);
    core.saveDatabase();
    core.toast('Anotação movida para o Histórico de Exclusões.');
    this.renderApp();
  },

  // ==========================================================================
  // 8. PRODUÇÃO RURAL, ESTOQUE E FINANCEIRO (Seção 14)
  // ==========================================================================
  pefSubTab: 'todos',

  setPefSubTab(sub) {
    this.pefSubTab = sub;
    this.renderMainContent();
  },

  viewProducaoEstoqueFinanceiro() {
    const core = window.AmadeusCore;
    const isAdmin = core.isAdmin();
    const canCreate = core.canCreate();
    const pef = core.db.producaoEstoqueFinanceiro;
    const receitas = pef.financeiro.filter((f) => f.tipo === 'Receita').reduce((s, f) => s + Number(f.valor), 0);
    const despesas = pef.financeiro.filter((f) => f.tipo === 'Despesa').reduce((s, f) => s + Number(f.valor), 0);
    const saldo = receitas - despesas;
    const sub = this.pefSubTab || 'todos';

    return `
      <div class="page-header-clean">
        <div class="page-header-info">
          <div class="page-header-title">
            🌾 Produção, Estoque &amp; Balanço Financeiro
            <span class="page-header-badge">Gestão Integrada</span>
          </div>
          <div class="page-header-sub">Monitoramento de safras, inventário de insumos e fluxo de receitas e despesas</div>
        </div>
        <div class="page-header-actions">
          ${
            canCreate
              ? `
            <button class="btn btn-primary" onclick="AmadeusViews.abrirModalProducao()">➕ Produção</button>
            <button class="btn btn-secondary" onclick="AmadeusViews.abrirModalEstoque()">➕ Insumo</button>
            <button class="btn btn-secondary" onclick="AmadeusViews.abrirModalFinanceiro()">➕ Lançamento</button>
          `
              : `<span class="status-pill">👁️ Leitura</span>`
          }
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Receitas Registradas</div>
          <div class="kpi-value">R$ ${receitas.toFixed(2)}</div>
          <div class="kpi-sub">Entradas e repasses</div>
        </div>
        <div class="kpi-card red">
          <div class="kpi-label">Despesas e Custos</div>
          <div class="kpi-value">R$ ${despesas.toFixed(2)}</div>
          <div class="kpi-sub">Insumos e manutenção</div>
        </div>
        <div class="kpi-card blue">
          <div class="kpi-label">Saldo Operacional</div>
          <div class="kpi-value">R$ ${saldo.toFixed(2)}</div>
          <div class="kpi-sub">Balanço consolidado</div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-label">Itens em Estoque</div>
          <div class="kpi-value">${pef.estoque.length} insumos</div>
          <div class="kpi-sub">${pef.producao.length} safras ativas</div>
        </div>
      </div>

      <div class="clean-tabs-nav">
        <button class="clean-tab ${sub === 'todos' ? 'active' : ''}" onclick="AmadeusViews.setPefSubTab('todos')">
          📊 Visão Completa
        </button>
        <button class="clean-tab ${sub === 'producao' ? 'active' : ''}" onclick="AmadeusViews.setPefSubTab('producao')">
          🌾 Produção &amp; Safras (${pef.producao.length})
        </button>
        <button class="clean-tab ${sub === 'estoque' ? 'active' : ''}" onclick="AmadeusViews.setPefSubTab('estoque')">
          📦 Estoque (${pef.estoque.length})
        </button>
        <button class="clean-tab ${sub === 'financeiro' ? 'active' : ''}" onclick="AmadeusViews.setPefSubTab('financeiro')">
          💰 Fluxo Financeiro (${pef.financeiro.length})
        </button>
      </div>

      ${
        sub === 'todos' || sub === 'producao'
          ? `
      <div class="card">
        <div class="card-header">
          <div class="card-title">🌾 Produção Rural e Experimentos de Safra</div>
          ${
            canCreate
              ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalProducao()">➕ Registrar Produção</button>`
              : `<span class="status-pill">👁️ Somente Leitura</span>`
          }
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr><th>Cultura / Produção</th><th>Área</th><th>Safra</th><th>Volume / Estimativa</th><th>Status</th><th>Responsável</th>${isAdmin ? '<th>Ações (Admin)</th>' : ''}</tr>
            </thead>
            <tbody>
              ${pef.producao
                .map(
                  (p) => `
                <tr>
                  <td><strong>${p.cultura}</strong></td>
                  <td>${p.area}</td>
                  <td>${p.safra}</td>
                  <td><strong>${p.quantidade}</strong></td>
                  <td><span class="role-badge role-comum">${p.status}</span></td>
                  <td>${p.responsavel}</td>
                  ${
                    isAdmin
                      ? `
                    <td>
                      <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalProducao('${p.id}')">✏️</button>
                      <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirProducao('${p.id}')">🗑️</button>
                    </td>
                  `
                      : ''
                  }
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
      `
          : ''
      }

      ${
        sub === 'todos' || sub === 'estoque' || sub === 'financeiro'
          ? `
      <div class="${sub === 'todos' ? 'responsive-grid-2' : ''}">
        ${
          sub === 'todos' || sub === 'estoque'
            ? `
        <div class="card">
          <div class="card-header">
            <div class="card-title">📦 Controle de Estoque de Insumos</div>
            ${
              canCreate
                ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalEstoque()">➕ Novo Item</button>`
                : ''
            }
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr><th>Insumo</th><th>Categoria</th><th>Saldo</th><th>Local</th>${isAdmin ? '<th>Ações</th>' : ''}</tr>
              </thead>
              <tbody>
                ${pef.estoque
                  .map(
                    (e) => `
                  <tr>
                    <td><strong>${e.item}</strong></td>
                    <td>${e.categoria}</td>
                    <td><strong>${e.quantidade} ${e.unidade}</strong></td>
                    <td>${e.local}</td>
                    ${
                      isAdmin
                        ? `
                      <td>
                        <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalEstoque('${e.id}')">✏️</button>
                        <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirEstoque('${e.id}')">🗑️</button>
                      </td>
                    `
                        : ''
                    }
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
        `
            : ''
        }

        ${
          sub === 'todos' || sub === 'financeiro'
            ? `
        <div class="card">
          <div class="card-header">
            <div class="card-title">💰 Despesas e Receitas Rurais</div>
            ${
              canCreate
                ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalFinanceiro()">➕ Lançar Valor</button>`
                : ''
            }
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr><th>Data</th><th>Tipo</th><th>Descrição</th><th>Valor</th>${isAdmin ? '<th>Ações</th>' : ''}</tr>
              </thead>
              <tbody>
                ${pef.financeiro
                  .map(
                    (f) => `
                  <tr>
                    <td>${core.formatDateBR(f.data)}</td>
                    <td><span class="role-badge ${f.tipo === 'Receita' ? 'role-comum' : 'role-admin'}">${f.tipo}</span></td>
                    <td>${f.descricao}</td>
                    <td><strong>R$ ${Number(f.valor).toFixed(2)}</strong></td>
                    ${
                      isAdmin
                        ? `
                      <td>
                        <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalFinanceiro('${f.id}')">✏️</button>
                        <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirFinanceiro('${f.id}')">🗑️</button>
                      </td>
                    `
                        : ''
                    }
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
        `
            : ''
        }
      </div>
      `
          : ''
      }
    `;
  },

  abrirModalProducao(id = null) {
    const core = window.AmadeusCore;
    if (id && !core.requireAdmin('editar produção já lançada')) return;
    if (!id && !core.requireCreate('registrar produção rural')) return;
    const ex = id ? core.db.producaoEstoqueFinanceiro.producao.find((x) => x.id === id) : null;
    const item = ex || { cultura: '', area: '', safra: '2026', quantidade: '', status: 'Em andamento' };
    this.abrirModalGenerico(
      ex ? '✏️ Editar Produção Rural (Admin)' : '➕ Registrar Produção Rural / Safra',
      `
        <form onsubmit="AmadeusViews.salvarProducao(event, '${ex ? ex.id : ''}')">
          <div class="form-grid">
            <div class="form-group"><label>Cultura / Produto *</label><input type="text" id="pr-cult" class="form-control" value="${item.cultura}" required /></div>
            <div class="form-group"><label>Área Plantada *</label><input type="text" id="pr-area" class="form-control" value="${item.area}" placeholder="Ex.: 1,5 ha" required /></div>
            <div class="form-group"><label>Safra *</label><input type="text" id="pr-safra" class="form-control" value="${item.safra}" required /></div>
            <div class="form-group"><label>Quantidade / Rendimento *</label><input type="text" id="pr-qtd" class="form-control" value="${item.quantidade}" required /></div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar</button>
          </div>
        </form>
      `
    );
  },

  salvarProducao(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (idExistente && !core.requireAdmin()) return;
    if (!idExistente && !core.requireCreate()) return;
    const lista = core.db.producaoEstoqueFinanceiro.producao;
    if (idExistente) {
      const p = lista.find((x) => x.id === idExistente);
      if (p) {
        p.cultura = document.getElementById('pr-cult').value.trim();
        p.area = document.getElementById('pr-area').value.trim();
        p.safra = document.getElementById('pr-safra').value.trim();
        p.quantidade = document.getElementById('pr-qtd').value.trim();
      }
    } else {
      lista.push({
        id: 'prod-' + Date.now(),
        cultura: document.getElementById('pr-cult').value.trim(),
        area: document.getElementById('pr-area').value.trim(),
        safra: document.getElementById('pr-safra').value.trim(),
        quantidade: document.getElementById('pr-qtd').value.trim(),
        status: 'Em andamento',
        responsavel: core.currentUser.nome
      });
    }
    core.saveDatabase();
    this.fecharModal();
    this.renderApp();
  },

  excluirProducao(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir produção lançada')) return;
    core.db.producaoEstoqueFinanceiro.producao = core.db.producaoEstoqueFinanceiro.producao.filter((x) => x.id !== id);
    core.saveDatabase();
    core.toast('Registro de produção excluído.');
    this.renderApp();
  },

  abrirModalEstoque(id = null) {
    const core = window.AmadeusCore;
    if (id && !core.requireAdmin('editar item de estoque')) return;
    if (!id && !core.requireCreate('adicionar item ao estoque')) return;
    const ex = id ? core.db.producaoEstoqueFinanceiro.estoque.find((x) => x.id === id) : null;
    const item = ex || { item: '', categoria: 'Insumos', quantidade: 1, unidade: 'kg' };
    this.abrirModalGenerico(
      ex ? '✏️ Editar Item de Estoque (Admin)' : '➕ Adicionar Item ao Estoque',
      `
        <form onsubmit="AmadeusViews.salvarEstoque(event, '${ex ? ex.id : ''}')">
          <div class="form-grid">
            <div class="form-group"><label>Item / Insumo *</label><input type="text" id="es-item" class="form-control" value="${item.item}" required /></div>
            <div class="form-group"><label>Categoria *</label><input type="text" id="es-cat" class="form-control" value="${item.categoria}" required /></div>
            <div class="form-group"><label>Quantidade *</label><input type="number" step="0.1" id="es-qtd" class="form-control" value="${item.quantidade}" required /></div>
            <div class="form-group"><label>Unidade *</label><input type="text" id="es-und" class="form-control" value="${item.unidade}" required /></div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar</button>
          </div>
        </form>
      `
    );
  },

  salvarEstoque(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (idExistente && !core.requireAdmin()) return;
    if (!idExistente && !core.requireCreate()) return;
    const lista = core.db.producaoEstoqueFinanceiro.estoque;
    if (idExistente) {
      const it = lista.find((x) => x.id === idExistente);
      if (it) {
        it.item = document.getElementById('es-item').value.trim();
        it.categoria = document.getElementById('es-cat').value.trim();
        it.quantidade = parseFloat(document.getElementById('es-qtd').value) || 0;
        it.unidade = document.getElementById('es-und').value.trim();
      }
    } else {
      lista.push({
        id: 'est-' + Date.now(),
        item: document.getElementById('es-item').value.trim(),
        categoria: document.getElementById('es-cat').value.trim(),
        quantidade: parseFloat(document.getElementById('es-qtd').value) || 0,
        unidade: document.getElementById('es-und').value.trim(),
        estoqueMinimo: 5,
        local: 'Almoxarifado'
      });
    }
    core.saveDatabase();
    this.fecharModal();
    this.renderApp();
  },

  excluirEstoque(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir item de estoque')) return;
    core.db.producaoEstoqueFinanceiro.estoque = core.db.producaoEstoqueFinanceiro.estoque.filter((x) => x.id !== id);
    core.saveDatabase();
    core.toast('Item removido do estoque.');
    this.renderApp();
  },

  abrirModalFinanceiro(id = null) {
    const core = window.AmadeusCore;
    if (id && !core.requireAdmin('editar lançamento financeiro')) return;
    if (!id && !core.requireCreate('registrar lançamento financeiro')) return;
    const ex = id ? core.db.producaoEstoqueFinanceiro.financeiro.find((x) => x.id === id) : null;
    const item = ex || { data: new Date().toISOString().slice(0, 10), tipo: 'Despesa', valor: '', descricao: '' };
    this.abrirModalGenerico(
      ex ? '✏️ Editar Lançamento Financeiro (Admin)' : '➕ Lançar Receita ou Despesa',
      `
        <form onsubmit="AmadeusViews.salvarFinanceiro(event, '${ex ? ex.id : ''}')">
          <div class="form-grid">
            <div class="form-group"><label>Data *</label><input type="date" id="fn-data" class="form-control" value="${item.data}" required /></div>
            <div class="form-group">
              <label>Tipo *</label>
              <select id="fn-tipo" class="form-control">
                <option value="Despesa" ${item.tipo === 'Despesa' ? 'selected' : ''}>Despesa</option>
                <option value="Receita" ${item.tipo === 'Receita' ? 'selected' : ''}>Receita</option>
              </select>
            </div>
            <div class="form-group"><label>Valor (R$) *</label><input type="number" step="0.01" id="fn-valor" class="form-control" value="${item.valor}" required /></div>
            <div class="form-group"><label>Descrição *</label><input type="text" id="fn-desc" class="form-control" value="${item.descricao}" required /></div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar</button>
          </div>
        </form>
      `
    );
  },

  salvarFinanceiro(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (idExistente && !core.requireAdmin()) return;
    if (!idExistente && !core.requireCreate()) return;
    const lista = core.db.producaoEstoqueFinanceiro.financeiro;
    if (idExistente) {
      const fn = lista.find((x) => x.id === idExistente);
      if (fn) {
        fn.data = document.getElementById('fn-data').value;
        fn.tipo = document.getElementById('fn-tipo').value;
        fn.valor = parseFloat(document.getElementById('fn-valor').value) || 0;
        fn.descricao = document.getElementById('fn-desc').value.trim();
      }
    } else {
      lista.unshift({
        id: 'fin-' + Date.now(),
        data: document.getElementById('fn-data').value,
        tipo: document.getElementById('fn-tipo').value,
        categoria: 'Operacional',
        descricao: document.getElementById('fn-desc').value.trim(),
        valor: parseFloat(document.getElementById('fn-valor').value) || 0,
        responsavel: core.currentUser.nome
      });
    }
    core.saveDatabase();
    this.fecharModal();
    this.renderApp();
  },

  excluirFinanceiro(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir lançamento financeiro')) return;
    core.db.producaoEstoqueFinanceiro.financeiro = core.db.producaoEstoqueFinanceiro.financeiro.filter((x) => x.id !== id);
    core.saveDatabase();
    core.toast('Lançamento financeiro excluído.');
    this.renderApp();
  },

  // ==========================================================================
  // 9. CENTRAL DE RELATÓRIOS E EXPORTAÇÕES (Seção 11)
  // ==========================================================================
  viewRelatorios() {
    const core = window.AmadeusCore;
    return `
      <div class="page-header-clean">
        <div class="page-header-info">
          <div class="page-header-title">
            📑 Central de Relatórios &amp; Documentos
            <span class="page-header-badge">Emissão Oficial</span>
          </div>
          <div class="page-header-sub">Relatórios consolidados em PDF com logotipo oficial AMADEUS e planilhas CSV para auditoria e tomada de decisão</div>
        </div>
      </div>

      <div class="schedule-cards-grid">
        <div class="card" style="margin:0;">
          <div class="card-title" style="margin-bottom:0.5rem;">🚜 Relatório de Atividades (Diário de Campo)</div>
          <p style="font-size:0.83rem; color:var(--slate-600); margin-bottom:1rem;">
            Relatório consolidado com todas as ${core.db.atividades.length} atividades, carga horária total (${String(Number(core.db.atividades.reduce((s, a) => s + (Number(a.horasTrabalhadas) || 0), 0).toFixed(1))).replace('.', ',')} h) e tabela de horas por participante.
          </p>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="AmadeusCore.exportarRelatorioAtividadesConsolidadoPDF()">📄 Baixar PDF de Atividades</button>
          </div>
        </div>

        <div class="card" style="margin:0;">
          <div class="card-title" style="margin-bottom:0.5rem;">🌧️ Relatórios Pluviométricos (2025 & 2026)</div>
          <p style="font-size:0.83rem; color:var(--slate-600); margin-bottom:1rem;">
            Inclui síntese mensal, acumulados, dias chuvosos vs. 0 mm, nota técnica da lacuna de início de 2025 e todas as leituras diárias.
          </p>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="AmadeusCore.exportarRelatorioPluviometricoPDF()">📄 Baixar PDF Pluviométrico</button>
            <button class="btn btn-secondary" onclick="AmadeusCore.exportarCSVPluviometria()">📥 Exportar CSV</button>
          </div>
        </div>

        <div class="card" style="margin:0;">
          <div class="card-title" style="margin-bottom:0.5rem;">🐄 Fichas Individuais de Animais em PDF</div>
          <p style="font-size:0.83rem; color:var(--slate-600); margin-bottom:0.75rem;">
            Selecione o animal para emitir sua ficha completa com histórico de pesagens e cálculo de GMD:
          </p>
          <div style="display:flex; flex-direction:column; gap:0.4rem;">
            ${core.db.animais
              .map(
                (a) => `
              <button class="btn btn-secondary" style="justify-content:space-between;" onclick="AmadeusCore.exportarFichaAnimalPDF('${a.id}')">
                <span>🏷️ ${a.brinco} — ${a.nome} (${a.especie})</span>
                <span>📄 Gerar PDF</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="card" style="margin:0;">
          <div class="card-title" style="margin-bottom:0.5rem;">👥 Relatórios de Carga Horária por Trabalhador</div>
          <p style="font-size:0.83rem; color:var(--slate-600); margin-bottom:0.75rem;">
            Emita o demonstrativo individual de horas, atividades executadas e status biométrico:
          </p>
          <div style="display:flex; flex-direction:column; gap:0.4rem; max-height:190px; overflow-y:auto;">
            ${core.db.pessoas
              .map(
                (p) => `
              <button class="btn btn-secondary btn-sm" style="justify-content:space-between;" onclick="AmadeusCore.exportarRelatorioPessoaPDF('${p.id}')">
                <span>👤 ${p.nome}</span>
                <span>📄 PDF Horas</span>
              </button>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // 10. PORTAL INSTITUCIONAL AMADEUS (Seção 10)
  // ==========================================================================
  viewPortalInstitucional() {
    const core = window.AmadeusCore;
    const cfg = core.db.configuracoes;
    const isAdmin = core.isAdmin();
    const pubs = core.db.publicacoesPortal.filter((p) => isAdmin || p.status === 'Publicado');

    return `
      <div class="page-header-clean" style="padding:1.35rem 1.5rem; background:linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%);">
        <div style="display:flex; align-items:center; gap:1.25rem; flex-wrap:wrap;">
          <img src="${cfg.logoUrl || 'assets/logo-amadeus.png'}" alt="Logo AMADEUS" onerror="this.src='assets/logo-amadeus.png'" style="width:72px; height:72px; border-radius:14px; background:#ffffff; padding:4px; object-fit:contain; border:1px solid #e2e8f0; box-shadow:0 2px 8px rgba(0,0,0,0.06);" />
          <div>
            <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.2rem;">
              <span class="page-header-badge">Vitrine Científica &amp; Institucional</span>
            </div>
            <div style="font-size:1.45rem; font-weight:900; color:var(--slate-900);">${cfg.nomeSistema}</div>
            <div style="font-size:0.86rem; color:var(--slate-600); max-width:680px;">${cfg.subtitulo} · IF Baiano</div>
          </div>
        </div>
        ${
          isAdmin
            ? `
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button class="btn btn-secondary" onclick="AmadeusViews.abrirModalEditarPortal()">✏️ Editar Portal</button>
            <button class="btn btn-primary" onclick="AmadeusViews.abrirModalPublicacao()">➕ Nova Publicação</button>
          </div>
        `
            : `<span class="status-pill">👁️ Modo Público</span>`
        }
      </div>

      <div class="card">
        <div class="card-title" style="margin-bottom:0.5rem;">🌿 Apresentação Institucional</div>
        <p style="font-size:0.95rem; color:var(--slate-700);">${cfg.textoSobre}</p>
      </div>

      <div class="pillars-grid">
        <div class="pillar-card">
          <h3 style="color:var(--green-800); margin-bottom:0.4rem;">🔬 Pesquisa</h3>
          <p style="font-size:0.86rem; color:var(--slate-600);">${cfg.textoPesquisa}</p>
        </div>
        <div class="pillar-card">
          <h3 style="color:var(--green-800); margin-bottom:0.4rem;">🎓 Ensino</h3>
          <p style="font-size:0.86rem; color:var(--slate-600);">${cfg.textoEnsino}</p>
        </div>
        <div class="pillar-card">
          <h3 style="color:var(--green-800); margin-bottom:0.4rem;">🤝 Extensão</h3>
          <p style="font-size:0.86rem; color:var(--slate-600);">${cfg.textoExtensao}</p>
        </div>
        <div class="pillar-card">
          <h3 style="color:var(--green-800); margin-bottom:0.4rem;">♻️ Sustentabilidade</h3>
          <p style="font-size:0.86rem; color:var(--slate-600);">${cfg.textoSustentabilidade}</p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">📰 Publicações, Notícias, Eventos e Projetos</div>
        </div>
        <div class="schedule-cards-grid">
          ${pubs
            .map(
              (p) => `
            <div class="card" style="margin:0; border-top:4px solid ${p.status === 'Publicado' ? '#166534' : '#f59e0b'};">
              <div style="display:flex; justify-content:space-between; font-size:0.75rem; margin-bottom:0.4rem;">
                <span class="role-badge role-comum">${p.tipo}</span>
                <span class="role-badge ${p.status === 'Publicado' ? 'role-comum' : 'role-admin'}">${p.status} · ${core.formatDateBR(p.data)}</span>
              </div>
              ${p.imagemUrl ? `<img src="${p.imagemUrl}" alt="${p.titulo}" style="width:100%; height:150px; object-fit:cover; border-radius:8px; margin-bottom:0.6rem;" />` : ''}
              <h3 style="font-size:1.02rem; color:var(--green-900); margin-bottom:0.35rem;">${p.titulo}</h3>
              <p style="font-size:0.84rem; font-weight:600; color:var(--slate-700); margin-bottom:0.4rem;">${p.resumo}</p>
              <p style="font-size:0.82rem; color:var(--slate-600); margin-bottom:0.65rem;">${p.conteudo}</p>
              <div style="font-size:0.75rem; color:var(--slate-500); margin-bottom:0.5rem;">Por: ${p.autor}</div>
              ${
                isAdmin
                  ? `
                <div style="display:flex; gap:0.35rem; border-top:1px solid var(--slate-200); padding-top:0.5rem;">
                  <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalPublicacao('${p.id}')">✏️ Editar</button>
                  <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.alternarStatusPublicacao('${p.id}')">
                    ${p.status === 'Publicado' ? '📝 Rascunho' : '✅ Publicar'}
                  </button>
                  <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirPublicacaoPortal('${p.id}')">🗑️</button>
                </div>
              `
                  : ''
              }
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="card" style="background:var(--green-900); color:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
          <div>
            <h3 style="color:var(--green-400); margin-bottom:0.25rem;">📱 Contatos & Redes Sociais</h3>
            <div style="font-size:0.88rem;">
              📸 <strong>Instagram:</strong> <a href="https://instagram.com/${(cfg.instagram || '').replace('@', '')}" target="_blank" style="color:#86efac;">${cfg.instagram}</a> &nbsp;|&nbsp;
              ✉️ <strong>E-mail:</strong> ${cfg.emailContato} &nbsp;|&nbsp;
              📞 <strong>Telefone:</strong> ${cfg.telefoneContato}
            </div>
          </div>
          <div style="font-size:0.8rem; color:var(--green-200); text-align:right;">
            ${cfg.rodapeTexto}
          </div>
        </div>
      </div>
    `;
  },

  abrirModalEditarPortal() {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('editar o Portal Institucional')) return;
    const cfg = core.db.configuracoes;

    this.abrirModalGenerico(
      '✏️ Editar Identidade Visual, Textos e Rodapé do Portal AMADEUS',
      `
        <form onsubmit="AmadeusViews.salvarConfigPortal(event)">
          <div class="form-grid">
            <div class="form-group"><label>Nome do Sistema *</label><input type="text" id="pt-nome" class="form-control" value="${cfg.nomeSistema}" required /></div>
            <div class="form-group"><label>Subtítulo *</label><input type="text" id="pt-sub" class="form-control" value="${cfg.subtitulo}" required /></div>
            <div class="form-group"><label>Instagram *</label><input type="text" id="pt-insta" class="form-control" value="${cfg.instagram}" /></div>
            <div class="form-group"><label>E-mail de Contato</label><input type="text" id="pt-email" class="form-control" value="${cfg.emailContato}" /></div>
          </div>
          <div class="form-group" style="margin-bottom:0.65rem;"><label>Texto Institucional Principal</label><textarea id="pt-sobre" class="form-control" rows="2">${cfg.textoSobre}</textarea></div>
          <div class="form-grid">
            <div class="form-group"><label>Eixo Pesquisa</label><textarea id="pt-pesq" class="form-control" rows="2">${cfg.textoPesquisa}</textarea></div>
            <div class="form-group"><label>Eixo Ensino</label><textarea id="pt-ens" class="form-control" rows="2">${cfg.textoEnsino}</textarea></div>
            <div class="form-group"><label>Eixo Extensão</label><textarea id="pt-ext" class="form-control" rows="2">${cfg.textoExtensao}</textarea></div>
            <div class="form-group"><label>Eixo Sustentabilidade</label><textarea id="pt-sust" class="form-control" rows="2">${cfg.textoSustentabilidade}</textarea></div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;"><label>Texto do Rodapé</label><input type="text" id="pt-rodape" class="form-control" value="${cfg.rodapeTexto}" /></div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Alterações do Portal</button>
          </div>
        </form>
      `
    );
  },

  salvarConfigPortal(e) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.requireAdmin()) return;
    const cfg = core.db.configuracoes;
    cfg.nomeSistema = document.getElementById('pt-nome').value.trim();
    cfg.subtitulo = document.getElementById('pt-sub').value.trim();
    cfg.instagram = document.getElementById('pt-insta').value.trim();
    cfg.emailContato = document.getElementById('pt-email').value.trim();
    cfg.textoSobre = document.getElementById('pt-sobre').value.trim();
    cfg.textoPesquisa = document.getElementById('pt-pesq').value.trim();
    cfg.textoEnsino = document.getElementById('pt-ens').value.trim();
    cfg.textoExtensao = document.getElementById('pt-ext').value.trim();
    cfg.textoSustentabilidade = document.getElementById('pt-sust').value.trim();
    cfg.rodapeTexto = document.getElementById('pt-rodape').value.trim();
    core.saveDatabase('Atualizou Portal Institucional');
    this.fecharModal();
    core.toast('Portal Institucional atualizado com sucesso!');
    this.renderApp();
  },

  abrirModalPublicacao(pubId = null) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('gerenciar publicações no portal')) return;
    const ex = pubId ? core.db.publicacoesPortal.find((x) => x.id === pubId) : null;
    const item = ex || { titulo: '', tipo: 'Notícia', status: 'Publicado', resumo: '', conteudo: '' };

    this.abrirModalGenerico(
      ex ? '✏️ Editar Publicação do Portal (Admin)' : '➕ Nova Publicação no Portal Institucional',
      `
        <form onsubmit="AmadeusViews.salvarPublicacaoPortal(event, '${ex ? ex.id : ''}')">
          <div class="form-grid">
            <div class="form-group"><label>Título *</label><input type="text" id="pub-titulo" class="form-control" value="${item.titulo}" required /></div>
            <div class="form-group">
              <label>Categoria *</label>
              <select id="pub-tipo" class="form-control">
                <option value="Notícia" ${item.tipo === 'Notícia' ? 'selected' : ''}>Notícia</option>
                <option value="Pesquisa" ${item.tipo === 'Pesquisa' ? 'selected' : ''}>Pesquisa</option>
                <option value="Ensino" ${item.tipo === 'Ensino' ? 'selected' : ''}>Ensino</option>
                <option value="Extensão" ${item.tipo === 'Extensão' ? 'selected' : ''}>Extensão</option>
                <option value="Evento" ${item.tipo === 'Evento' ? 'selected' : ''}>Evento</option>
                <option value="Sustentabilidade" ${item.tipo === 'Sustentabilidade' ? 'selected' : ''}>Sustentabilidade</option>
              </select>
            </div>
            <div class="form-group">
              <label>Status *</label>
              <select id="pub-status" class="form-control">
                <option value="Publicado" ${item.status === 'Publicado' ? 'selected' : ''}>Publicado (Visível no Portal)</option>
                <option value="Rascunho" ${item.status === 'Rascunho' ? 'selected' : ''}>Rascunho (Apenas Admin)</option>
              </select>
            </div>
            <div class="form-group"><label>Imagem (Opcional)</label><input type="file" id="pub-img" class="form-control" accept="image/*" /></div>
          </div>
          <div class="form-group" style="margin-bottom:0.65rem;"><label>Resumo *</label><input type="text" id="pub-resumo" class="form-control" value="${item.resumo}" required /></div>
          <div class="form-group" style="margin-bottom:1rem;"><label>Conteúdo Completo *</label><textarea id="pub-conteudo" class="form-control" rows="3" required>${item.conteudo}</textarea></div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Publicação</button>
          </div>
        </form>
      `
    );
  },

  salvarPublicacaoPortal(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.requireAdmin()) return;
    const fileInput = document.getElementById('pub-img');

    const finalizar = (imgDataUrl) => {
      if (idExistente) {
        const p = core.db.publicacoesPortal.find((x) => x.id === idExistente);
        if (p) {
          p.titulo = document.getElementById('pub-titulo').value.trim();
          p.tipo = document.getElementById('pub-tipo').value;
          p.status = document.getElementById('pub-status').value;
          p.resumo = document.getElementById('pub-resumo').value.trim();
          p.conteudo = document.getElementById('pub-conteudo').value.trim();
          if (imgDataUrl) p.imagemUrl = imgDataUrl;
        }
      } else {
        core.db.publicacoesPortal.unshift({
          id: 'pub-' + Date.now(),
          titulo: document.getElementById('pub-titulo').value.trim(),
          tipo: document.getElementById('pub-tipo').value,
          status: document.getElementById('pub-status').value,
          resumo: document.getElementById('pub-resumo').value.trim(),
          conteudo: document.getElementById('pub-conteudo').value.trim(),
          data: new Date().toISOString().slice(0, 10),
          autor: core.currentUser.nome,
          imagemUrl: imgDataUrl || ''
        });
      }
      core.saveDatabase('Salvou publicação no Portal');
      this.fecharModal();
      core.toast('Publicação salva no Portal Institucional!');
      this.renderApp();
    };

    if (fileInput && fileInput.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => finalizar(ev.target.result);
      reader.readAsDataURL(fileInput.files[0]);
    } else {
      finalizar('');
    }
  },

  alternarStatusPublicacao(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin()) return;
    const p = core.db.publicacoesPortal.find((x) => x.id === id);
    if (!p) return;
    p.status = p.status === 'Publicado' ? 'Rascunho' : 'Publicado';
    core.saveDatabase();
    this.renderApp();
  },

  excluirPublicacaoPortal(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin()) return;
    const idx = core.db.publicacoesPortal.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const item = core.db.publicacoesPortal[idx];
    core.registrarExclusao('Portal', item, item.titulo);
    core.db.publicacoesPortal.splice(idx, 1);
    core.saveDatabase();
    core.toast('Publicação arquivada no Histórico de Exclusões.');
    this.renderApp();
  },

  // ==========================================================================
  // 11. ADMINISTRAÇÃO, AUTORIZAÇÃO DE USUÁRIOS (3 MODOS), FIREBASE E GITHUB
  // ==========================================================================
  viewAdministracao() {
    const core = window.AmadeusCore;
    if (!core.isAdmin()) {
      return `
        <div class="card">
          <div class="alert-banner alert-warning">
            <div>🔒</div>
            <div>
              <strong>Área Administrativa Restrita:</strong>
              Você está conectado como <strong>${core.currentUser.nome} (${core.getRoleLabel(core.currentUser.perfil)})</strong>.
              Somente Administradores podem autorizar novos cadastros, alterar os 3 modos de acesso (<em>Admin</em>, <em>Colaborador</em> e <em>Leitor</em>), editar/excluir registros lançados e configurar Firebase/GitHub.
            </div>
          </div>
        </div>
      `;
    }

    const db = core.db;
    const fb = window.AmadeusCloud ? window.AmadeusCloud.config.firebase : {};
    const gh = window.AmadeusCloud ? window.AmadeusCloud.config.github : {};
    const pendentes = db.usuarios.filter((u) => u.statusAcesso === 'pendente');

    return `
      <div class="page-header-clean">
        <div class="page-header-info">
          <div class="page-header-title">
            ⚙️ Painel de Administração &amp; Nuvem
            <span class="page-header-badge">Controle Master</span>
          </div>
          <div class="page-header-sub">Aprovação de novos acessos, permissões de usuários, integração Firebase e backup versionado no GitHub</div>
        </div>
        <div class="page-header-actions">
          <button class="btn btn-secondary" onclick="AmadeusCloud.pullFromFirebase(false)">
            🔄 Sincronizar Nuvem
          </button>
          <button class="btn btn-primary" onclick="AmadeusViews.abrirModalUsuario()">
            ➕ Novo Usuário
          </button>
        </div>
      </div>

      <!-- Card Prioritário: Aprovação de Solicitações de Acesso (Cadastro via Link) -->
      <div class="card" style="border-top:4px solid ${pendentes.length > 0 ? '#f59e0b' : '#166534'};">
        <div class="card-header">
          <div>
            <div class="card-title">🔔 Solicitações de Acesso Pendentes (${pendentes.length})</div>
            <div style="font-size:0.8rem; color:var(--slate-600);">
              Quando você envia o link do AMADEUS para uma pessoa e ela preenche <strong>"Solicitar Acesso"</strong> na tela de login, o pedido aparece aqui para você autorizar ou recusar e escolher o modo dela (<strong>Admin</strong>, <strong>Colaborador</strong> ou <strong>Leitor</strong>).
            </div>
          </div>
          <button class="btn btn-sm btn-secondary" onclick="AmadeusCloud.pullFromFirebase(false)">
            🔄 Buscar Novas Solicitações na Nuvem
          </button>
        </div>

        ${
          pendentes.length > 0
            ? `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Solicitante</th>
                  <th>Login & E-mail</th>
                  <th>Cargo / Vínculo</th>
                  <th>Data do Pedido</th>
                  <th>Definir Modo de Acesso</th>
                  <th>Decisão do Admin</th>
                </tr>
              </thead>
              <tbody>
                ${pendentes
                  .map(
                    (p) => `
                  <tr style="background:#fffbeb;">
                    <td><strong>${p.nome}</strong></td>
                    <td><code>${p.login}</code><br/><span style="font-size:0.76rem; color:var(--slate-500);">${p.email}</span></td>
                    <td>${p.cargo}</td>
                    <td>${p.dataSolicitacao ? new Date(p.dataSolicitacao).toLocaleString('pt-BR') : 'Recente'}</td>
                    <td>
                      <select id="aprov-modo-${p.id}" class="form-control" style="min-width:170px;">
                        <option value="leitor" ${p.perfil === 'leitor' ? 'selected' : ''}>👁️ Leitor (Só Visualiza/PDF)</option>
                        <option value="colaborador" ${p.perfil === 'colaborador' ? 'selected' : ''}>🛠️ Colaborador (Cadastra)</option>
                        <option value="admin" ${p.perfil === 'admin' ? 'selected' : ''}>👑 Admin (Controle Total)</option>
                      </select>
                    </td>
                    <td>
                      <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                        <button class="btn btn-sm btn-primary" onclick="AmadeusCore.aprovarSolicitacaoUsuario('${p.id}', document.getElementById('aprov-modo-${p.id}').value)">
                          ✅ Autorizar Acesso
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="AmadeusCore.recusarOuBloquearUsuario('${p.id}')">
                          🚫 Recusar / Bloquear
                        </button>
                      </div>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `
            : `
          <div style="background:var(--slate-50); padding:0.9rem 1rem; border-radius:8px; border:1px solid var(--slate-200); font-size:0.85rem; color:var(--slate-600);">
            ✅ Nenhuma solicitação pendente no momento. Todas as contas cadastradas já foram avaliadas.
          </div>
        `
        }
      </div>

      <!-- Controle de Usuários e dos 3 Modos (Admin, Colaborador, Leitor) -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">🔐 Controle de Usuários, Autorizações e 3 Modos de Acesso</div>
            <div style="font-size:0.8rem; color:var(--slate-500);">
              Altere a qualquer momento o modo de cada pessoa entre <strong>👑 Admin</strong>, <strong>🛠️ Colaborador</strong> e <strong>👁️ Leitor</strong>, ou bloqueie/libere o acesso ao sistema.
            </div>
          </div>
          <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalUsuario()">➕ Cadastrar Usuário Diretamente</button>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Login / E-mail</th>
                <th>Cargo</th>
                <th>Modo de Acesso (Definido pelo Admin)</th>
                <th>Status de Autorização</th>
                <th>Ações (Admin)</th>
              </tr>
            </thead>
            <tbody>
              ${db.usuarios
                .map((u) => {
                  const st = u.statusAcesso || (u.ativo === false ? 'bloqueado' : 'aprovado');
                  const badgeSt =
                    st === 'aprovado'
                      ? '<span style="color:var(--green-700); font-weight:700;">✅ Autorizado</span>'
                      : st === 'pendente'
                      ? '<span style="color:var(--amber-600); font-weight:700;">⏳ Pendente</span>'
                      : '<span style="color:#dc2626; font-weight:700;">🚫 Bloqueado</span>';

                  return `
                <tr>
                  <td><strong>${u.nome}</strong></td>
                  <td><code>${u.login}</code><br/><span style="font-size:0.75rem; color:var(--slate-500);">${u.email}</span></td>
                  <td>${u.cargo}</td>
                  <td>
                    <select class="form-control" style="padding:0.3rem 0.5rem; font-size:0.82rem; font-weight:700; min-width:165px;"
                      onchange="AmadeusCore.alterarModoUsuario('${u.id}', this.value)">
                      <option value="admin" ${u.perfil === 'admin' ? 'selected' : ''}>👑 Admin (Total)</option>
                      <option value="colaborador" ${u.perfil === 'colaborador' ? 'selected' : ''}>🛠️ Colaborador (Registra)</option>
                      <option value="leitor" ${u.perfil === 'leitor' ? 'selected' : ''}>👁️ Leitor (Visualiza)</option>
                    </select>
                  </td>
                  <td>${badgeSt}</td>
                  <td>
                    <div style="display:flex; gap:0.3rem; flex-wrap:wrap;">
                      ${
                        st !== 'aprovado'
                          ? `<button class="btn btn-sm btn-primary" onclick="AmadeusCore.aprovarSolicitacaoUsuario('${u.id}', '${u.perfil}')">✅ Autorizar</button>`
                          : `<button class="btn btn-sm btn-amber" onclick="AmadeusCore.recusarOuBloquearUsuario('${u.id}')" title="Bloquear acesso deste usuário">🚫 Bloquear</button>`
                      }
                      <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalUsuario('${u.id}')">✏️ Editar</button>
                      <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirUsuario('${u.id}')">🗑️</button>
                    </div>
                  </td>
                </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Painel Profissional de Integração Firebase & GitHub -->
      <div class="responsive-grid-2" style="margin-bottom:1.25rem;">
        <!-- Card Firebase -->
        <div class="card" style="margin:0; border-top:4px solid #f59e0b;">
          <div class="card-header">
            <div class="card-title">🔥 Integração Firebase (Banco em Nuvem + Auth)</div>
            <span class="role-badge ${fb.enabled ? 'role-comum' : 'role-admin'}">
              ${fb.enabled ? '🟢 Conectado' : '⚪ Aguardando Config'}
            </span>
          </div>
          <p style="font-size:0.82rem; color:var(--slate-600); margin-bottom:0.85rem;">
            Conecte seu projeto do <strong>Firebase Console</strong> para sincronizar todas as chuvas, animais, pesagens, usuários e solicitações de acesso em tempo real na nuvem.
          </p>
          <div style="background:var(--amber-50); border:1px solid #fcd34d; border-radius:8px; padding:0.65rem; margin-bottom:0.85rem;">
            <label style="font-size:0.78rem; font-weight:700; color:#78350f; display:block; margin-bottom:0.3rem;">
              ⚡ Atalho Rápido: Cole aqui o bloco <code>firebaseConfig</code> copiado do Firebase Console:
            </label>
            <div style="display:flex; gap:0.4rem;">
              <textarea id="fb-raw-paste" class="form-control" rows="2" style="font-size:0.76rem; flex:1;" placeholder="Cole aqui o texto const firebaseConfig = { apiKey: '...', projectId: '...' }"></textarea>
              <button type="button" class="btn btn-sm btn-amber" onclick="AmadeusViews.extrairBlocoFirebaseConfig()">
                Preencher Auto
              </button>
            </div>
          </div>
          <form onsubmit="AmadeusViews.salvarFormFirebase(event)">
            <div class="form-grid">
              <div class="form-group">
                <label>Firebase Project ID *</label>
                <input type="text" id="fb-proj" class="form-control" value="${fb.projectId || ''}" placeholder="Ex.: amadeus-80eeb" required />
              </div>
              <div class="form-group">
                <label>Firebase Web API Key</label>
                <input type="text" id="fb-key" class="form-control" value="${fb.apiKey || ''}" placeholder="AIzaSy..." />
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0.85rem;">
              <label>Realtime Database URL *</label>
              <input type="url" id="fb-url" class="form-control" value="${fb.databaseURL || ''}" placeholder="https://amadeus-80eeb-default-rtdb.firebaseio.com" required />
            </div>
            <div style="display:flex; gap:0.45rem; flex-wrap:wrap; justify-content:space-between; align-items:center;">
              <span style="font-size:0.74rem; color:var(--slate-500);">
                ${fb.lastSync ? 'Última sinc.: ' + new Date(fb.lastSync).toLocaleString('pt-BR') : 'Ainda não sincronizado'}
              </span>
              <div style="display:flex; gap:0.4rem;">
                <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusCloud.pullFromFirebase(false)">⬇️ Baixar da Nuvem</button>
                <button type="submit" class="btn btn-sm btn-primary">🔥 Salvar e Sincronizar Firebase</button>
              </div>
            </div>
          </form>
        </div>

        <!-- Card GitHub -->
        <div class="card" style="margin:0; border-top:4px solid #0f172a;">
          <div class="card-header">
            <div class="card-title">🐙 Integração GitHub & GitHub Pages</div>
            <span class="role-badge ${gh.enabled ? 'role-comum' : 'role-admin'}">
              ${gh.enabled ? '🟢 Configurado' : '⚪ Aguardando Config'}
            </span>
          </div>
          <p style="font-size:0.82rem; color:var(--slate-600); margin-bottom:0.85rem;">
            Publique e salve backups versionados diretamente no seu repositório do <strong>GitHub</strong> via API REST.
          </p>
          <form onsubmit="AmadeusViews.salvarFormGitHub(event)">
            <div class="form-grid">
              <div class="form-group">
                <label>Usuário / Organização GitHub *</label>
                <input type="text" id="gh-owner" class="form-control" value="${gh.owner || ''}" placeholder="Ex.: dg4565198-coder" required />
              </div>
              <div class="form-group">
                <label>Nome do Repositório *</label>
                <input type="text" id="gh-repo" class="form-control" value="${gh.repo || 'amadeus'}" required />
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0.85rem;">
              <label>GitHub Personal Access Token (Permissão repo) *</label>
              <input type="password" id="gh-token" class="form-control" value="${gh.token || ''}" placeholder="ghp_..." required />
            </div>
            <div style="display:flex; gap:0.45rem; flex-wrap:wrap; justify-content:space-between; align-items:center;">
              <span style="font-size:0.74rem; color:var(--slate-500);">
                ${gh.lastPush ? 'Último push: ' + new Date(gh.lastPush).toLocaleString('pt-BR') : 'Workflow GitHub Pages pronto na pasta .github'}
              </span>
              <div style="display:flex; gap:0.4rem;">
                <button type="submit" class="btn btn-sm btn-secondary">💾 Salvar Config</button>
                <button type="button" class="btn btn-sm btn-primary" onclick="AmadeusCloud.publicarBackupNoGitHub()">🚀 Enviar Dados ao GitHub</button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">⚙️ Backup Completo (.JSON) e Histórico de Exclusões</div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="AmadeusCore.exportarBackupCompletoJSON()">💾 Criar Backup Completo (.JSON)</button>
            <label class="btn btn-amber" style="margin:0;">
              📂 Restaurar Backup
              <input type="file" accept=".json" style="display:none;" onchange="AmadeusCore.restaurarBackupJSON(this.files[0])" />
            </label>
          </div>
        </div>

        <!-- Histórico de Exclusões (Lixeira Auditável) -->
        <div class="card-header">
          <div class="card-title">🗑️ Histórico de Exclusões e Restauração de Registros</div>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Data / Hora</th>
                <th>Módulo</th>
                <th>Item Excluído</th>
                <th>Excluído Por</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${
                db.historicoExclusoes.length
                  ? db.historicoExclusoes
                      .map(
                        (del) => `
                    <tr>
                      <td>${new Date(del.dataHora).toLocaleString('pt-BR')}</td>
                      <td><span class="role-badge role-comum">${del.modulo}</span></td>
                      <td><strong>${del.titulo}</strong></td>
                      <td>${del.excluidoPor}</td>
                      <td>
                        <button class="btn btn-sm btn-primary" onclick="AmadeusCore.restaurarItemExcluido('${del.id}')">
                          ♻️ Restaurar Registro
                        </button>
                      </td>
                    </tr>`
                      )
                      .join('')
                  : `<tr><td colspan="5" style="text-align:center; color:var(--slate-500);">Nenhuma exclusão registrada até o momento.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  extrairBlocoFirebaseConfig() {
    const raw = (document.getElementById('fb-raw-paste')?.value || '').trim();
    if (!raw) {
      window.AmadeusCore.toast('Cole o código firebaseConfig primeiro.', 'aviso');
      return;
    }
    const extract = (key) => {
      const m = raw.match(new RegExp(key + '\\s*:\\s*["\']([^"\']+)["\']'));
      return m ? m[1].trim() : '';
    };
    const proj = extract('projectId');
    const apiKey = extract('apiKey');
    let dbUrl = extract('databaseURL');
    if (!dbUrl && proj) {
      dbUrl = `https://${proj}-default-rtdb.firebaseio.com`;
    }
    if (proj) document.getElementById('fb-proj').value = proj;
    if (apiKey) document.getElementById('fb-key').value = apiKey;
    if (dbUrl) document.getElementById('fb-url').value = dbUrl;
    window.AmadeusCore.toast('Campos do Firebase extraídos automaticamente! Clique em "Salvar e Sincronizar Firebase".');
  },

  salvarFormFirebase(e) {
    e.preventDefault();
    window.AmadeusCloud.configurarFirebase({
      projectId: document.getElementById('fb-proj').value,
      apiKey: document.getElementById('fb-key').value,
      databaseURL: document.getElementById('fb-url').value
    });
  },

  salvarFormGitHub(e) {
    e.preventDefault();
    window.AmadeusCloud.salvarConfigGitHub({
      owner: document.getElementById('gh-owner').value,
      repo: document.getElementById('gh-repo').value,
      token: document.getElementById('gh-token').value,
      branch: 'main'
    });
  },

  abrirModalUsuario(usrId = null) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin()) return;
    const ex = usrId ? core.db.usuarios.find((u) => u.id === usrId) : null;
    const item = ex || {
      nome: '',
      login: '',
      email: '',
      senhaHash: '123456',
      cargo: 'Colaborador Rural',
      perfil: 'colaborador',
      statusAcesso: 'aprovado'
    };

    this.abrirModalGenerico(
      ex ? `✏️ Editar Usuário — ${item.nome}` : '➕ Cadastrar Usuário do Sistema',
      `
        <form onsubmit="AmadeusViews.salvarUsuario(event, '${ex ? ex.id : ''}')">
          <div class="form-grid">
            <div class="form-group"><label>Nome Completo *</label><input type="text" id="usr-nome" class="form-control" value="${item.nome}" required /></div>
            <div class="form-group"><label>Login *</label><input type="text" id="usr-login" class="form-control" value="${item.login}" required /></div>
            <div class="form-group"><label>E-mail *</label><input type="email" id="usr-email" class="form-control" value="${item.email}" required /></div>
            <div class="form-group"><label>Senha *</label><input type="text" id="usr-senha" class="form-control" value="${item.senhaHash}" required /></div>
            <div class="form-group"><label>Cargo / Setor</label><input type="text" id="usr-cargo" class="form-control" value="${item.cargo}" /></div>
            <div class="form-group">
              <label>Modo de Acesso *</label>
              <select id="usr-perfil" class="form-control">
                <option value="leitor" ${item.perfil === 'leitor' ? 'selected' : ''}>👁️ Leitor (Somente Visualização e PDF)</option>
                <option value="colaborador" ${item.perfil === 'colaborador' ? 'selected' : ''}>🛠️ Colaborador (Visualiza e Cadastra)</option>
                <option value="admin" ${item.perfil === 'admin' ? 'selected' : ''}>👑 Admin (Controle Total)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Status de Autorização *</label>
              <select id="usr-status" class="form-control">
                <option value="aprovado" ${item.statusAcesso === 'aprovado' ? 'selected' : ''}>✅ Autorizado (Pode entrar)</option>
                <option value="pendente" ${item.statusAcesso === 'pendente' ? 'selected' : ''}>⏳ Pendente (Aguardando aprovação)</option>
                <option value="bloqueado" ${item.statusAcesso === 'bloqueado' ? 'selected' : ''}>🚫 Bloqueado (Sem acesso)</option>
              </select>
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Usuário</button>
          </div>
        </form>
      `
    );
  },

  salvarUsuario(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.requireAdmin()) return;
    const modo = document.getElementById('usr-perfil').value;
    const statusAcesso = document.getElementById('usr-status').value;
    const permissoes =
      modo === 'admin'
        ? ['total']
        : modo === 'colaborador'
        ? ['consultar', 'registrar', 'exportar']
        : ['consultar', 'exportar'];

    if (idExistente) {
      const u = core.db.usuarios.find((x) => x.id === idExistente);
      if (u) {
        u.nome = document.getElementById('usr-nome').value.trim();
        u.login = document.getElementById('usr-login').value.trim();
        u.email = document.getElementById('usr-email').value.trim();
        u.senhaHash = document.getElementById('usr-senha').value;
        u.cargo = document.getElementById('usr-cargo').value.trim();
        u.perfil = modo;
        u.statusAcesso = statusAcesso;
        u.ativo = statusAcesso === 'aprovado';
        u.permissoes = permissoes;
      }
    } else {
      core.db.usuarios.push({
        id: 'usr-' + Date.now(),
        nome: document.getElementById('usr-nome').value.trim(),
        login: document.getElementById('usr-login').value.trim(),
        email: document.getElementById('usr-email').value.trim(),
        senhaHash: document.getElementById('usr-senha').value,
        cargo: document.getElementById('usr-cargo').value.trim(),
        perfil: modo,
        statusAcesso,
        ativo: statusAcesso === 'aprovado',
        permissoes
      });
    }
    core.saveDatabase('Salvou usuário');
    this.fecharModal();
    core.toast('Usuário salvo com sucesso!');
    this.renderApp();
  },

  excluirUsuario(userId) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir usuários')) return;
    if (core.db.usuarios.length <= 1) {
      core.toast('Não é possível excluir o único usuário do sistema.', 'aviso');
      return;
    }
    core.db.usuarios = core.db.usuarios.filter((u) => u.id !== userId);
    core.saveDatabase('Excluiu usuário');
    core.toast('Usuário removido.');
    this.renderApp();
  },

  // ==========================================================================
  // MÓDULO SIPA — Sistema de Plantio Direto (SPD) & Integração no Campus
  // ==========================================================================
  sipaSubTab: 'mapa', // 'mapa' | 'plantios' | 'avaliacoes' | 'lavoura' | 'ferramentas'
  sipaLavouraAutenticado: false,
  sipaLavouraSection: 'atributos', // 'atributos' | 'planilha'
  sipaLavouraFiltroGrafico: 'todos', // 'todos' | 'produtividade' | 'bromatologia' | 'biometria' | 'espiga'

  setSipaSubTab(aba) {
    this.sipaSubTab = aba;
    this.renderMainContent();
  },

  viewSipa() {
    const core = window.AmadeusCore;
    const isAdmin = core.isAdmin();
    const canCreate = core.canCreate();
    const sipa = core.db.sipa || { plantios: [], avaliacoes: [], registrosCampo: [] };
    const plantios = sipa.plantios || [];
    const avaliacoes = sipa.avaliacoes || [];
    const sub = this.sipaSubTab || 'mapa';

    const areaTotalHa = plantios.reduce((s, p) => s + (Number(p.areaHa) || 0), 0);
    const mediaPalhada =
      avaliacoes.length > 0
        ? avaliacoes.reduce((s, a) => s + (Number(a.massaSecaTha) || 0), 0) / avaliacoes.length
        : plantios.length > 0
        ? plantios.reduce((s, p) => s + (Number(p.palhadaInicialTha) || 0), 0) / plantios.length
        : 0;
    const mediaCobertura =
      avaliacoes.length > 0
        ? avaliacoes.reduce((s, a) => s + (Number(a.coberturaSoloPct) || 0), 0) / avaliacoes.length
        : 0;

    return `
      <!-- Cabeçalho Clean do Módulo SIPA -->
      <div class="page-header-clean">
        <div>
          <div class="page-title">
            🌱 SIPA — Sistema de Plantio Direto &amp; Manejo Integrado
            <span class="role-badge role-comum" style="font-size:0.72rem; font-weight:700;">Área IF Baiano</span>
          </div>
          <div class="page-subtitle">
            Gleba experimental no campus · Área monitorada: <strong>${areaTotalHa > 0 ? areaTotalHa.toFixed(2) : '1.50'} ha</strong> · Consórcios forrageiros e avaliação de palhada
          </div>
        </div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
          ${
            canCreate
              ? `
            <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalPlantioSipa()" style="font-size:0.8rem;">
              ➕ Novo Plantio
            </button>
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalAvaliacaoSipa()" style="font-size:0.8rem;">
              📋 Nova Avaliação
            </button>
          `
              : `<span class="status-pill">👁️ Leitor</span>`
          }
        </div>
      </div>

      <!-- KPIs do Projeto SIPA & Plantio Direto (Clean Cards) -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Plantios / Glebas SPD</div>
          <div class="kpi-value">${plantios.length}</div>
          <div class="kpi-sub">Área total: <strong>${areaTotalHa.toFixed(2)} ha</strong></div>
        </div>
        <div class="kpi-card blue">
          <div class="kpi-label">Massa Seca / Palhada</div>
          <div class="kpi-value" style="color:#0284c7;">${mediaPalhada.toFixed(1)} t/ha</div>
          <div class="kpi-sub">Referência ideal: &ge; 6,0 t/ha</div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-label">Taxa de Cobertura</div>
          <div class="kpi-value" style="color:#d97706;">${mediaCobertura > 0 ? mediaCobertura.toFixed(0) + '%' : '—'}</div>
          <div class="kpi-sub">${avaliacoes.length} avaliação(ões) de campo</div>
        </div>
        <div class="kpi-card" style="border-left-color:#16a34a;">
          <div class="kpi-label">Chuva na Área (2026)</div>
          <div class="kpi-value" style="color:#166534;">${core.db.chuvas.filter((c) => c.data.startsWith('2026')).reduce((s, r) => s + Number(r.mm), 0).toFixed(0)} mm</div>
          <div class="kpi-sub">Pluviômetro oficial da área</div>
        </div>
      </div>

      <!-- Sub-navegação em Segmented Control (Pills Modernas) -->
      <div class="clean-tabs-nav">
        <button class="clean-tab ${sub === 'mapa' ? 'active' : ''}" onclick="AmadeusViews.setSipaSubTab('mapa')">
          📐 Croqui &amp; Área (1,50 ha)
        </button>
        <button class="clean-tab ${sub === 'plantios' ? 'active' : ''}" onclick="AmadeusViews.setSipaSubTab('plantios')">
          🌾 Plantios (${plantios.length})
        </button>
        <button class="clean-tab ${sub === 'avaliacoes' ? 'active' : ''}" onclick="AmadeusViews.setSipaSubTab('avaliacoes')">
          🍂 Palhada &amp; Solo (${avaliacoes.length})
        </button>
        <button class="clean-tab ${sub === 'lavoura' ? 'active' : ''}" onclick="AmadeusViews.setSipaSubTab('lavoura')"
          style="${sub === 'lavoura' ? '' : 'color:#b45309;'}">
          🌽 Ensaio &amp; Lavoura ${this.isSipaLavouraAutenticado() ? '🔓' : '🔒'}
        </button>
        <button class="clean-tab ${sub === 'ferramentas' ? 'active' : ''}" onclick="AmadeusViews.setSipaSubTab('ferramentas')">
          🧮 Calculadoras
        </button>
      </div>

      ${
        sub === 'mapa'
          ? this.renderSubTabMapaAreaSipa()
          : sub === 'plantios'
          ? `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">🌾 Registros de Plantio Direto (SPD) e Consórcios no Campus</div>
              <div style="font-size:0.8rem; color:var(--slate-500);">
                Controle de semeadura, culturas solteiras ou consorciadas, espaçamento, população de plantas, palhada inicial e adubação
              </div>
            </div>
            ${
              canCreate
                ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalPlantioSipa()">➕ Cadastrar Plantio</button>`
                : ''
            }
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Data Plantio</th>
                  <th>Gleba / Local no Campus</th>
                  <th>Cultura / Consórcio</th>
                  <th>Sistema &amp; Espaçamento</th>
                  <th>População &amp; Palhada</th>
                  <th>Adubação / Manejo</th>
                  <th>Status</th>
                  <th>Responsável</th>
                  ${isAdmin ? '<th>Ações</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${
                  plantios.length === 0
                    ? `<tr><td colspan="9" style="padding:1.5rem 0; border:none;"><div class="empty-state-clean" style="margin:0.5rem auto; max-width:440px;"><div class="empty-state-icon">🌾</div><div class="empty-state-title">Nenhum plantio registrado ainda</div><div class="empty-state-sub">Cadastre as áreas de semeadura direta (SPD) com culturas solteiras ou consorciadas.</div>${canCreate ? `<button class="btn btn-primary btn-sm" onclick="AmadeusViews.abrirModalPlantioSipa()">➕ Cadastrar Primeiro Plantio</button>` : ''}</div></td></tr>`
                    : plantios
                        .map(
                          (p) => `
                  <tr>
                    <td><strong>${core.formatDateBR(p.dataPlantio)}</strong></td>
                    <td><strong>${p.gleba}</strong><br/><span style="font-size:0.74rem; color:var(--slate-500);">Área: ${Number(p.areaHa).toFixed(2)} ha</span></td>
                    <td><strong style="color:var(--green-800);">${p.cultura}</strong></td>
                    <td>${p.sistema || 'Plantio Direto'}<br/><span style="font-size:0.74rem; color:var(--slate-500);">Espaç.: ${p.espacamentoCm} cm</span></td>
                    <td><strong>${Number(p.populacaoHa || 0).toLocaleString('pt-BR')} pl/ha</strong><br/><span style="font-size:0.74rem; color:#0369a1;">Palhada: ${Number(p.palhadaInicialTha || 0).toFixed(1)} t/ha</span></td>
                    <td style="font-size:0.78rem;">${p.adubacaoBase || '—'}<br/><span style="color:var(--slate-500);">${p.observacoes || ''}</span></td>
                    <td><span class="role-badge role-comum">${p.status || 'Ativo'}</span></td>
                    <td>${p.responsavel}</td>
                    ${
                      isAdmin
                        ? `
                      <td>
                        <div style="display:flex; gap:0.25rem;">
                          <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalPlantioSipa('${p.id}')" title="Editar">✏️</button>
                          <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirPlantioSipa('${p.id}')" title="Excluir">🗑️</button>
                        </div>
                      </td>
                    `
                        : ''
                    }
                  </tr>
                `
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `
          : sub === 'avaliacoes'
          ? `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">🍂 Monitoramento de Palhada, Cobertura de Solo e Desenvolvimento Vegetativo</div>
              <div style="font-size:0.8rem; color:var(--slate-500);">
                Acompanhamento técnico de biomassa residual (t/ha), porcentagem de cobertura do solo, altura de dossel e conservação de umidade
              </div>
            </div>
            ${
              canCreate
                ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalAvaliacaoSipa()">➕ Nova Avaliação de Campo</button>`
                : ''
            }
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Gleba / Talhão</th>
                  <th>Tipo de Avaliação</th>
                  <th>Cobertura do Solo (%)</th>
                  <th>Massa Seca (t/ha)</th>
                  <th>Altura de Planta (cm)</th>
                  <th>Umidade do Solo</th>
                  <th>Responsável</th>
                  ${isAdmin ? '<th>Ações</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${
                  avaliacoes.length === 0
                    ? `<tr><td colspan="9" style="padding:1.5rem 0; border:none;"><div class="empty-state-clean" style="margin:0.5rem auto; max-width:440px;"><div class="empty-state-icon">🍂</div><div class="empty-state-title">Nenhuma avaliação técnica registrada</div><div class="empty-state-sub">Monitore a biomassa residual (t/ha), cobertura vegetal do solo e altura do dossel.</div>${canCreate ? `<button class="btn btn-primary btn-sm" onclick="AmadeusViews.abrirModalAvaliacaoSipa()">➕ Nova Avaliação de Campo</button>` : ''}</div></td></tr>`
                    : avaliacoes
                        .map(
                          (a) => `
                  <tr>
                    <td><strong>${core.formatDateBR(a.data)}</strong></td>
                    <td><strong>${a.gleba}</strong></td>
                    <td>${a.tipoAvaliacao}</td>
                    <td><strong style="color:var(--green-700);">${Number(a.coberturaSoloPct || 0).toFixed(0)}%</strong></td>
                    <td><strong style="color:#0284c7;">${Number(a.massaSecaTha || 0).toFixed(2)} t/ha</strong></td>
                    <td>${a.alturaPlantaCm ? a.alturaPlantaCm + ' cm' : '—'}</td>
                    <td>${a.umidadeSoloStatus || '—'}<br/><span style="font-size:0.74rem; color:var(--slate-500);">${a.observacoes || ''}</span></td>
                    <td>${a.responsavel}</td>
                    ${
                      isAdmin
                        ? `
                      <td>
                        <div style="display:flex; gap:0.25rem;">
                          <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalAvaliacaoSipa('${a.id}')" title="Editar">✏️</button>
                          <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirAvaliacaoSipa('${a.id}')" title="Excluir">🗑️</button>
                        </div>
                      </td>
                    `
                        : ''
                    }
                  </tr>
                `
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `
          : sub === 'lavoura'
          ? this.renderSubTabLavouraMilho()
          : `
        <div class="responsive-grid-2">
          <!-- Calculadora 1: Regulagem de Semeadora e População de Plantas no SPD -->
          <div class="card" style="margin-bottom:0;">
            <div class="card-header">
              <div class="card-title">🚜 Calculadora de Semeadura &amp; Estande no Plantio Direto (SPD)</div>
            </div>
            <p style="font-size:0.82rem; color:var(--slate-600); margin-bottom:0.85rem;">
              Calcule o número de sementes por metro linear e a necessidade total de sementes corrigida pelo poder germinativo/pureza para o plantio no campus.
            </p>
            <div class="form-grid">
              <div class="form-group">
                <label>População Desejada (plantas/ha)</label>
                <input type="number" id="spd-pop" class="form-control" value="60000" oninput="AmadeusViews.calcularRegulagemPlantioSPD()" />
              </div>
              <div class="form-group">
                <label>Espaçamento entre Linhas (cm)</label>
                <input type="number" id="spd-esp" class="form-control" value="50" oninput="AmadeusViews.calcularRegulagemPlantioSPD()" />
              </div>
              <div class="form-group">
                <label>Germinação / Sobrevivência no SPD (%)</label>
                <input type="number" id="spd-germ" class="form-control" value="90" oninput="AmadeusViews.calcularRegulagemPlantioSPD()" />
              </div>
              <div class="form-group">
                <label>Área da Gleba no Campus (ha)</label>
                <input type="number" step="0.1" id="spd-area" class="form-control" value="1.5" oninput="AmadeusViews.calcularRegulagemPlantioSPD()" />
              </div>
            </div>
            <div id="spd-calc-res" style="background:var(--green-50); border:1px solid var(--green-200); border-radius:10px; padding:0.9rem; font-size:0.86rem; color:var(--green-900);">
              <strong>Resultado para Regulagem:</strong><br/>
              • Metros lineares por hectare: <strong>20.000 m/ha</strong><br/>
              • Plantas finais por metro: <strong>3,00 plantas/m</strong><br/>
              • Regulagem da semeadora (corrigida p/ 90%): <strong>3,33 sementes/metro linear</strong><br/>
              • Total de sementes para 1,50 ha: <strong>100.000 sementes</strong>
            </div>
          </div>

          <!-- Calculadora 2: Estimativa de Massa Seca de Palhada / Forragem por Quadro Amostral -->
          <div class="card" style="margin-bottom:0;">
            <div class="card-header">
              <div class="card-title">🍂 Calculadora de Massa Seca de Palhada / Forragem (t/ha)</div>
            </div>
            <p style="font-size:0.82rem; color:var(--slate-600); margin-bottom:0.85rem;">
              Converta o peso coletado no quadro amostral de campo (0,25 m², 0,50 m² ou 1,00 m²) diretamente em toneladas de matéria seca por hectare (t MS/ha).
            </p>
            <div class="form-grid">
              <div class="form-group">
                <label>Área do Quadro Amostral (m²)</label>
                <select id="spd-quadro" class="form-control" onchange="AmadeusViews.calcularMassaSecaSPD()">
                  <option value="0.25">0,25 m² (Quadro 0,5 m × 0,5 m)</option>
                  <option value="0.5">0,50 m² (Quadro 1,0 m × 0,5 m)</option>
                  <option value="1" selected>1,00 m² (Quadro 1,0 m × 1,0 m)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Peso Verde Coletado no Quadro (g)</label>
                <input type="number" id="spd-pverde" class="form-control" value="2200" oninput="AmadeusViews.calcularMassaSecaSPD()" />
              </div>
              <div class="form-group">
                <label>Teor de Matéria Seca — MS (%)</label>
                <input type="number" id="spd-ms" class="form-control" value="30" oninput="AmadeusViews.calcularMassaSecaSPD()" />
              </div>
            </div>
            <div id="spd-ms-res" style="background:#f0f9ff; border:1px solid #bae6fd; border-radius:10px; padding:0.9rem; font-size:0.86rem; color:#0c4a6e;">
              <strong>Estimativa de Produção por Hectare:</strong><br/>
              • Massa Verde Estimada: <strong>22,00 t MV/ha</strong> (22.000 kg/ha)<br/>
              • Massa Seca de Palhada / Forragem: <strong>6,60 t MS/ha</strong> (6.600 kg MS/ha)<br/>
              • Status SPD: <strong>✅ Acima do patamar recomendado (&ge; 6,0 t MS/ha) para proteção do solo!</strong>
            </div>
          </div>
        </div>
      `
      }
    `;
  },

  renderSubTabMapaAreaSipa() {
    const core = window.AmadeusCore;
    const canCreate = core.canCreate();
    const isAdmin = core.isAdmin();
    const mapaArea = core.db.sipa?.mapaArea || {
      nomeArea: 'Área Experimental SIPA & Plantio Direto · Campus IF Baiano',
      descricao: 'Gleba destinada ao projeto de Sistema de Plantio Direto (SPD) e consórcios forrageiros (Milho + Brachiaria / Integração Lavoura-Pecuária).',
      lat: -14.2885,
      lng: -39.8142,
      zoom: 17,
      areaHa: 1.5,
      perimetroM: 520,
      linkGoogleMaps: 'https://maps.google.com/?q=-14.2885,-39.8142',
      linkGoogleEarth: 'https://earth.google.com/web/search/-14.2885,-39.8142',
      imagensCroqui: [],
      pontosMarcados: []
    };

    const imagens = mapaArea.imagensCroqui || [];
    const filtro = this._sipaGaleriaFiltro || 'todos';
    const imagensFiltradas =
      filtro === 'todos'
        ? imagens
        : imagens.filter((img) => (img.categoria || '').toLowerCase().includes(filtro.toLowerCase()));

    const pontos = mapaArea.pontosMarcados || [];
    const croquiOficial = imagens.find((img) => img.categoria === 'Croqui Técnico' || img.id === 'croqui-padrao-1') || imagens[0];

    return `
      <!-- Barra Superior de Ações do Módulo de Área / Croqui -->
      <div class="card" style="margin-bottom:1.15rem; padding:1.15rem 1.35rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
          <div style="max-width:620px;">
            <div style="display:flex; align-items:center; gap:0.4rem; margin-bottom:0.25rem;">
              <span class="badge" style="background:#dcfce7; color:#15803d; font-size:0.72rem; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; padding:0.2rem 0.5rem; border-radius:4px;">
                📐 Zoneamento SIPA &amp; Croqui Agronômico
              </span>
              <span style="font-size:0.75rem; color:#64748b;">· Campus IF Baiano</span>
            </div>
            <h2 style="font-size:1.25rem; font-weight:800; color:var(--slate-900); margin:0 0 0.25rem 0; line-height:1.3;">
              ${mapaArea.nomeArea}
            </h2>
            <p style="font-size:0.84rem; color:var(--slate-600); margin:0; line-height:1.45;">
              ${mapaArea.descricao || 'Gleba experimental destinada ao Sistema de Plantio Direto (SPD) e consórcios forrageiros (Milho + Brachiaria / Integração Lavoura-Pecuária).'}
            </p>
          </div>

          <!-- Ações Rápidas -->
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem; flex-wrap:wrap;">
            <div style="display:flex; gap:0.45rem; align-items:center; flex-wrap:wrap;">
              ${
                canCreate
                  ? `
                <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalEditarAreaSipa()" style="font-weight:700;">
                  ✏️ Editar Ficha da Gleba
                </button>
                <button class="btn btn-sm btn-outline-secondary" onclick="AmadeusViews.abrirModalImagemAreaSipa()">
                  📷 + Foto / Croqui
                </button>
              `
                  : ''
              }
              <button class="btn btn-sm btn-outline-secondary" onclick="AmadeusViews.copiarCoordenadasAreaSipa()" title="Copiar ficha técnica para WhatsApp">
                📋 Compartilhar
              </button>
            </div>
            ${
              mapaArea.linkGoogleMaps
                ? `
            <div style="display:flex; gap:0.45rem; align-items:center;">
              <a href="${mapaArea.linkGoogleMaps}" target="_blank" rel="noopener noreferrer" class="btn btn-xs btn-secondary" style="font-size:0.75rem; text-decoration:none;">
                📍 Localização GPS no Maps ↗
              </a>
            </div>
            `
                : ''
            }
          </div>
        </div>
      </div>

      <!-- CROQUI TÉCNICO & ZONEAMENTO AGROECOLÓGICO DA GLEBA (1,50 HA) -->
      <div class="card sipa-croqui-wrapper" style="margin-bottom:1.25rem; padding:0; overflow:hidden;">
        <div class="sipa-croqui-toolbar">
          <div style="display:flex; align-items:center; gap:0.6rem;">
            <span style="font-size:1.35rem;">📐</span>
            <div>
              <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
                <strong style="font-size:0.96rem; color:var(--slate-900);">Croqui Esquemático Técnico Oficial (1,50 ha)</strong>
                <span class="badge" style="background:#dcfce7; color:#15803d; font-size:0.7rem; font-weight:700; padding:0.18rem 0.45rem; border-radius:4px;">Zoneamento SIPA · IF Baiano</span>
              </div>
              <div style="font-size:0.75rem; color:var(--slate-500); margin-top:0.15rem;">
                Gleba SPD 01 (Milho + Braquiária) · Piquete ILP · Linhas de 50 cm · Pluviômetro Oficial · Acesso Interno
              </div>
            </div>
          </div>
          <div style="display:flex; gap:0.45rem; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalZoomCroqui()" title="Ampliar croqui em tela cheia">
              🔍 Ver em Tela Cheia
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary" onclick="AmadeusViews.baixarCroquiOficial()" title="Baixar arquivo do croqui">
              📥 Baixar Croqui
            </button>
            ${
              canCreate
                ? `
              <button type="button" class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalImagemAreaSipa()">
                📷 + Foto / Croqui
              </button>
            `
                : ''
            }
          </div>
        </div>

        <div class="sipa-croqui-canvas" onclick="AmadeusViews.abrirModalZoomCroqui()" style="cursor:pointer; background:#ffffff; padding:1.2rem; text-align:center;" title="Clique para ampliar o croqui em alta resolução">
          <img src="${croquiOficial?.url || ''}" alt="Croqui da Área Experimental SIPA" style="max-width:100%; height:auto; max-height:460px; object-fit:contain; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,0.06); margin:0 auto; display:block;" />
          <div style="font-size:0.75rem; color:var(--slate-500); margin-top:0.6rem;">
            👆 Toque ou clique no croqui para ampliar e ver todos os detalhes das linhas e piquetes
          </div>
        </div>

        <!-- Telemetria Agronômica em Pílulas Modernas -->
        <div class="map-telemetry-bar">
          <div class="map-pill">
            <span class="pill-icon">📐</span>
            <span class="pill-label">Área Experimental:</span>
            <strong class="pill-value">${Number(mapaArea.areaHa || 1.5).toFixed(2)} ha</strong>
            <span class="pill-sub">(${Math.round((mapaArea.areaHa || 1.5) * 10000).toLocaleString('pt-BR')} m²)</span>
          </div>
          <div class="map-pill">
            <span class="pill-icon">📏</span>
            <span class="pill-label">Perímetro da Gleba:</span>
            <strong class="pill-value">~${mapaArea.perimetroM || 520} m</strong>
          </div>
          <div class="map-pill">
            <span class="pill-icon">🌽</span>
            <span class="pill-label">Consórcio SIPA:</span>
            <span class="pill-value" style="color:#15803d; font-weight:700;">Milho Grão + Braquiária</span>
          </div>
          <div class="map-pill">
            <span class="pill-icon">🍂</span>
            <span class="pill-label">Manejo:</span>
            <strong class="pill-value">Plantio Direto na Palhada (SPD)</strong>
          </div>
          <div class="map-pill">
            <span class="pill-icon">🌧️</span>
            <span class="pill-label">Pluviômetro:</span>
            <strong class="pill-value">Oficial no Campus</strong>
          </div>
        </div>
      </div>

      <!-- Ficha Técnica Agronômica em 3 Colunas -->
      <div class="responsive-grid-2" style="grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); margin-bottom:1.25rem;">
        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <div class="card-title">📍 Dimensões &amp; Dados Técnicos</div>
          </div>
          <div style="font-size:0.84rem; line-height:1.6; color:var(--slate-700);">
            • <strong>Campus / Município:</strong> IF Baiano — Setor de Agricultura<br/>
            • <strong>Área Total:</strong> ${Number(mapaArea.areaHa || 1.5).toFixed(2)} hectares (15.000 m²)<br/>
            • <strong>Perímetro da Gleba:</strong> ~${mapaArea.perimetroM || 520} metros lineares<br/>
            • <strong>Latitude Central:</strong> ${mapaArea.lat.toFixed(6)}° S<br/>
            • <strong>Longitude Central:</strong> ${mapaArea.lng.toFixed(6)}° W<br/>
            ${
              mapaArea.linkGoogleMaps
                ? `<div style="margin-top:0.65rem;">
                    <a href="${mapaArea.linkGoogleMaps}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Abrir no Google Maps ↗</a>
                   </div>`
                : ''
            }
          </div>
        </div>
          <div style="font-size:0.84rem; line-height:1.6; color:var(--slate-700);">
            • <strong>Campus / Município:</strong> IF Baiano — Setor de Agricultura<br/>
            • <strong>Latitude:</strong> ${mapaArea.lat.toFixed(6)}° S<br/>
            • <strong>Longitude:</strong> ${mapaArea.lng.toFixed(6)}° W<br/>
            • <strong>Dimensão:</strong> ${Number(mapaArea.areaHa || 1.5).toFixed(2)} hectares (15.000 m²)<br/>
            • <strong>Perímetro da Gleba:</strong> ~${mapaArea.perimetroM || 520} metros lineares<br/>
            <div style="margin-top:0.65rem; display:flex; gap:0.5rem; flex-wrap:wrap;">
              <a href="${mapaArea.linkGoogleMaps}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Google Maps ↗</a>
              <a href="${mapaArea.linkGoogleEarth}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Google Earth 3D ↗</a>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <div class="card-title">🌱 Sistema de Manejo &amp; Solo</div>
          </div>
          <div style="font-size:0.84rem; line-height:1.6; color:var(--slate-700);">
            • <strong>Sistema:</strong> Sistema de Plantio Direto (SPD) na Palhada<br/>
            • <strong>Consórcio Primário:</strong> Milho Grão + Brachiaria ruziziensis<br/>
            • <strong>Manejo Integrado:</strong> Integração Lavoura-Pecuária (ILP)<br/>
            • <strong>Solo:</strong> Latossolo Vermelho-Amarelo (relevo suave-ondulado)<br/>
            • <strong>Objetivo:</strong> Cobertura permanente, ciclagem de nutrientes e retenção de água<br/>
            • <strong>Meta de Palhada:</strong> &ge; 6,0 toneladas de matéria seca por hectare
          </div>
        </div>

        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <div class="card-title">📌 Pontos de Interesse &amp; Equipamentos</div>
          </div>
          <div style="font-size:0.84rem; line-height:1.5;">
            ${
              pontos.length === 0
                ? `<p style="color:var(--slate-500);">Nenhum ponto marcado ainda.</p>`
                : pontos
                    .map(
                      (pt) => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:0.4rem 0; border-bottom:1px solid var(--slate-100);">
                  <div>
                    <strong>${pt.tipo === 'pluviometro' ? '🌧️' : pt.tipo === 'pastejo' ? '🐂' : '🌾'} ${pt.rotulo}</strong><br/>
                    <small style="color:var(--slate-500);">${pt.obs || ''} (${pt.lat.toFixed(5)}, ${pt.lng.toFixed(5)})</small>
                  </div>
                  ${
                    isAdmin
                      ? `
                    <button class="btn btn-sm btn-danger" style="padding:0.15rem 0.4rem; font-size:0.7rem;" onclick="AmadeusViews.excluirPontoMapaSipa('${pt.id}')" title="Excluir ponto">🗑️</button>
                  `
                      : ''
                  }
                </div>
              `
                    )
                    .join('')
            }
          </div>
        </div>
      </div>

      <!-- GALERIA DE CROQUIS E FOTOS DA ÁREA -->
      <div class="card">
        <div class="card-header" style="flex-wrap:wrap; gap:0.6rem;">
          <div>
            <div class="card-title">📸 Imagens, Croquis Técnicos &amp; Fotos da Área Experimental</div>
            <div style="font-size:0.8rem; color:var(--slate-500);">
              Croquis de zoneamento dos talhões, fotos aéreas de drone, evolução da palhada e fotos de campo antes e depois do plantio
            </div>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
            <div style="display:flex; gap:0.25rem; flex-wrap:wrap;">
              <button class="btn btn-sm ${filtro === 'todos' ? 'btn-primary' : 'btn-secondary'}" onclick="AmadeusViews.filtrarGaleriaSipa('todos')">Todas (${imagens.length})</button>
              <button class="btn btn-sm ${filtro === 'croqui' ? 'btn-primary' : 'btn-secondary'}" onclick="AmadeusViews.filtrarGaleriaSipa('croqui')">📐 Croquis</button>
              <button class="btn btn-sm ${filtro === 'campo' || filtro === 'foto' ? 'btn-primary' : 'btn-secondary'}" onclick="AmadeusViews.filtrarGaleriaSipa('campo')">📸 Fotos do Campo</button>
              <button class="btn btn-sm ${filtro === 'drone' ? 'btn-primary' : 'btn-secondary'}" onclick="AmadeusViews.filtrarGaleriaSipa('drone')">🛰️ Fotos de Drone</button>
            </div>
            ${
              canCreate
                ? `
              <button class="btn btn-sm btn-amber" onclick="AmadeusViews.abrirModalImagemAreaSipa()">
                ➕ Adicionar Foto / Croqui
              </button>
            `
                : ''
            }
          </div>
        </div>

        ${
          imagensFiltradas.length === 0
            ? `
          <div style="text-align:center; padding:2.5rem 1rem; color:var(--slate-500); background:var(--slate-50); border-radius:10px; border:1px dashed var(--slate-300);">
            <div style="font-size:2rem; margin-bottom:0.4rem;">📷</div>
            <h4 style="font-size:1rem; font-weight:700; color:var(--slate-700); margin-bottom:0.25rem;">Nenhuma imagem nesta categoria</h4>
            <p style="font-size:0.84rem; max-width:480px; margin:0 auto 1rem auto;">
              Você pode tirar fotos pelo celular durante o dia de campo no campus, carregar croquis desenhados ou fotos de drone para documentar o projeto SIPA.
            </p>
            ${
              canCreate
                ? `<button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalImagemAreaSipa()">📸 Adicionar Primeira Foto / Croqui</button>`
                : ''
            }
          </div>
        `
            : `
          <div class="sipa-gallery-grid">
            ${imagensFiltradas
              .map((img) => {
                const tagCor = img.categoria?.toLowerCase().includes('croqui')
                  ? '#166534'
                  : img.categoria?.toLowerCase().includes('drone')
                  ? '#7c3aed'
                  : img.categoria?.toLowerCase().includes('antes')
                  ? '#d97706'
                  : '#0284c7';

                return `
                <div class="sipa-img-card">
                  <div class="sipa-img-thumb-wrap" onclick="AmadeusViews.abrirModalVisualizarImagem('${img.id}')" title="Clique para ampliar">
                    <img src="${img.url}" alt="${img.titulo}" class="sipa-img-thumb" loading="lazy" />
                    <span class="sipa-img-tag" style="background:${tagCor};">
                      ${img.categoria || 'Registro'}
                    </span>
                  </div>
                  <div class="sipa-img-content">
                    <div style="font-weight:700; font-size:0.92rem; color:var(--slate-900); margin-bottom:0.25rem; line-height:1.3;">
                      ${img.titulo}
                    </div>
                    <div style="font-size:0.75rem; color:var(--slate-500); margin-bottom:0.5rem;">
                      📅 ${core.formatDateBR(img.data)} &nbsp;·&nbsp; 👤 ${img.autor || 'Equipe SIPA'}
                    </div>
                    <p style="font-size:0.8rem; color:var(--slate-600); margin:0 0 0.75rem 0; line-height:1.4; flex:1;">
                      ${img.descricao || 'Sem observações adicionais.'}
                    </p>
                    <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--slate-100); padding-top:0.6rem;">
                      <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalVisualizarImagem('${img.id}')">
                        🔍 Ampliar
                      </button>
                      <div style="display:flex; gap:0.25rem;">
                        <a href="${img.url}" download="${(img.titulo || 'sipa-imagem').replace(/[^a-zA-Z0-9]/g, '_')}.png" class="btn btn-sm btn-secondary" title="Baixar imagem">
                          ⬇️
                        </a>
                        ${
                          isAdmin
                            ? `
                          <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirImagemAreaSipa('${img.id}')" title="Excluir imagem">
                            🗑️
                          </button>
                        `
                            : ''
                        }
                      </div>
                    </div>
                  </div>
                </div>
              `;
              })
              .join('')}
          </div>
        `
        }
      </div>
    `;
  },

  abrirModalZoomCroqui(url = null, titulo = 'Croqui Técnico Esquemático (1,50 ha)') {
    const core = window.AmadeusCore;
    const imagens = core.db.sipa?.mapaArea?.imagensCroqui || [];
    const croquiOficial = imagens.find((img) => img.categoria === 'Croqui Técnico' || img.id === 'croqui-padrao-1') || imagens[0];
    const src = url || croquiOficial?.url;
    if (!src) {
      core.toast('Nenhum croqui disponível para exibição.', 'error');
      return;
    }
    this.abrirModalGenerico(
      `🔍 ${titulo}`,
      `
        <div style="text-align:center;">
          <div style="background:#ffffff; border:1px solid var(--slate-200); border-radius:12px; padding:0.75rem; max-height:75vh; overflow:auto; box-shadow:inset 0 2px 6px rgba(0,0,0,0.03);">
            <img src="${src}" alt="${titulo}" style="max-width:100%; height:auto; display:inline-block; border-radius:6px;" />
          </div>
          <div style="margin-top:0.85rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <span style="font-size:0.8rem; color:var(--slate-600); font-weight:600;">📐 Área Experimental SIPA &amp; Plantio Direto · Campus IF Baiano (1,50 ha)</span>
            <div style="display:flex; gap:0.5rem;">
              <a href="${src}" download="croqui-sipa-amadeus.png" class="btn btn-sm btn-secondary">📥 Baixar Imagem</a>
              <button type="button" class="btn btn-sm btn-primary" onclick="AmadeusViews.fecharModal()">Fechar</button>
            </div>
          </div>
        </div>
      `
    );
  },

  baixarCroquiOficial() {
    const core = window.AmadeusCore;
    const imagens = core.db.sipa?.mapaArea?.imagensCroqui || [];
    const croquiOficial = imagens.find((img) => img.categoria === 'Croqui Técnico' || img.id === 'croqui-padrao-1') || imagens[0];
    if (!croquiOficial?.url) {
      core.toast('Croqui não encontrado para download.', 'error');
      return;
    }
    const a = document.createElement('a');
    a.href = croquiOficial.url;
    a.download = `croqui-sipa-1.5ha-amadeus.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    core.toast('📥 Download do croqui iniciado com sucesso!');
  },

  copiarCoordenadasAreaSipa() {
    const core = window.AmadeusCore;
    const m = core.db.sipa?.mapaArea || { lat: -14.2885, lng: -39.8142 };
    const texto = `🌱 *AMADEUS — Área Experimental SIPA & Plantio Direto (Campus IF Baiano)*\n` +
      `📍 Coordenadas: ${m.lat.toFixed(6)}, ${m.lng.toFixed(6)}\n` +
      `📐 Dimensão: ${m.areaHa || 1.5} ha | Perímetro: ${m.perimetroM || 520} m\n` +
      `🌍 Google Maps: ${m.linkGoogleMaps || `https://maps.google.com/?q=${m.lat},${m.lng}`}\n` +
      `🛰️ Google Earth: ${m.linkGoogleEarth || `https://earth.google.com/web/search/${m.lat},${m.lng}`}\n` +
      `🌾 Sistema: Plantio Direto na Palhada (Milho + Brachiaria / ILP)`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(() => {
        core.toast('📋 Coordenadas e links copiados para a área de transferência!');
      }).catch(() => {
        prompt('Copie as coordenadas e links abaixo:', texto);
      });
    } else {
      prompt('Copie as coordenadas e links abaixo:', texto);
    }
  },

  filtrarGaleriaSipa(filtro) {
    this._sipaGaleriaFiltro = filtro;
    this.renderMainContent();
  },

  abrirModalVisualizarImagem(id) {
    const core = window.AmadeusCore;
    const lista = core.db.sipa?.mapaArea?.imagensCroqui || [];
    const img = lista.find((x) => x.id === id);
    if (!img) return;

    this.abrirModalGenerico(
      `🖼️ ${img.titulo}`,
      `
        <div style="text-align:center;">
          <div style="background:#0f172a; border-radius:10px; overflow:hidden; max-height:68vh; display:flex; align-items:center; justify-content:center; margin-bottom:1rem;">
            <img src="${img.url}" alt="${img.titulo}" style="max-width:100%; max-height:68vh; object-fit:contain;" />
          </div>
          <div style="text-align:left; background:var(--slate-50); padding:0.9rem; border-radius:8px; border:1px solid var(--slate-200); font-size:0.86rem; color:var(--slate-700);">
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; margin-bottom:0.4rem;">
              <span><strong>Categoria:</strong> ${img.categoria}</span>
              <span><strong>Data:</strong> ${core.formatDateBR(img.data)} &nbsp;·&nbsp; <strong>Autor:</strong> ${img.autor || 'Equipe SIPA'}</span>
            </div>
            <div><strong>Descrição:</strong> ${img.descricao || 'Sem descrição.'}</div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:1rem;">
            <a href="${img.url}" download="${(img.titulo || 'sipa-imagem').replace(/[^a-zA-Z0-9]/g, '_')}.png" class="btn btn-primary">
              ⬇️ Baixar Imagem em Alta Resolução
            </a>
            <button class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Fechar</button>
          </div>
        </div>
      `
    );
  },

  abrirModalImagemAreaSipa() {
    const core = window.AmadeusCore;
    if (!core.requireCreate('adicionar foto ou croqui da área')) return;
    const autorPadrao = core.currentUser?.nome || 'Equipe SIPA · IF Baiano';
    const hoje = new Date().toISOString().slice(0, 10);

    this.abrirModalGenerico(
      '📸 Adicionar Foto, Croqui ou Imagem da Área Experimental',
      `
        <form onsubmit="AmadeusViews.salvarImagemAreaSipa(event)">
          <div class="form-grid">
            <div class="form-group" style="grid-column:1/-1;">
              <label>Título da Imagem / Croqui *</label>
              <input type="text" id="sipa-img-titulo" class="form-control" placeholder="Ex: Vista Aérea da Gleba 01 em Plantio Direto" required />
            </div>
            <div class="form-group">
              <label>Categoria do Registro *</label>
              <select id="sipa-img-categoria" class="form-control" required>
                <option value="Croqui Técnico">📐 Croqui / Mapa Esquemático</option>
                <option value="Foto do Campo" selected>📸 Foto Atual do Campo</option>
                <option value="Antes do Plantio">⏳ Área Antes do Plantio</option>
                <option value="Foto de Drone">🛰️ Foto Aérea / Drone</option>
                <option value="Solo / Raízes">🔬 Perfil de Solo / Raízes / Palhada</option>
              </select>
            </div>
            <div class="form-group">
              <label>Data da Foto / Registro *</label>
              <input type="date" id="sipa-img-data" class="form-control" value="${hoje}" required />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Autor / Fotógrafo / Responsável *</label>
              <input type="text" id="sipa-img-autor" class="form-control" value="${autorPadrao}" required />
            </div>
          </div>

          <div style="background:var(--slate-50); border:1px solid var(--slate-200); border-radius:10px; padding:0.9rem; margin-bottom:1rem;">
            <label style="font-weight:700; font-size:0.86rem; color:var(--slate-800); display:block; margin-bottom:0.4rem;">
              Carregar Arquivo de Imagem (Câmera ou Galeria do Celular/PC)
            </label>
            <input type="file" id="sipa-img-file" class="form-control" accept="image/*" onchange="AmadeusViews.processarUploadImagemArea(this)" />
            <input type="hidden" id="sipa-img-base64" />
            <div style="margin-top:0.5rem; font-size:0.75rem; color:var(--slate-500);">
              💡 <em>Dica:</em> As fotos do celular são otimizadas e comprimidas automaticamente para carregar com rapidez mesmo sem internet no campo.
            </div>

            <div style="margin:0.75rem 0; font-size:0.8rem; font-weight:700; color:var(--slate-400); text-align:center;">— OU INSERIR LINK EXTERNO —</div>

            <label style="font-size:0.82rem; font-weight:600; color:var(--slate-700); display:block; margin-bottom:0.25rem;">
              Link Direto / URL da Imagem (opcional)
            </label>
            <input type="url" id="sipa-img-url" class="form-control" placeholder="https://exemplo.com/imagem.jpg" oninput="if(this.value){document.getElementById('sipa-img-preview').src=this.value; document.getElementById('sipa-img-preview').style.display='block';}" />

            <div style="margin-top:0.75rem; text-align:center;">
              <img id="sipa-img-preview" src="" alt="Pré-visualização" style="display:none; max-width:100%; max-height:220px; border-radius:8px; border:1px solid var(--slate-300); margin:0 auto; object-fit:contain;" />
            </div>
          </div>

          <div class="form-group" style="margin-bottom:1rem;">
            <label>Descrição / Observações Técnicas</label>
            <textarea id="sipa-img-desc" class="form-control" rows="2" placeholder="Ex: Avaliação de palhada aos 45 dias após dessecação da forrageira..."></textarea>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar na Galeria</button>
          </div>
        </form>
      `
    );
  },

  processarUploadImagemArea(input) {
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1280;
        const maxHeight = 960;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);

        const preview = document.getElementById('sipa-img-preview');
        const hiddenInput = document.getElementById('sipa-img-base64');
        if (preview) {
          preview.src = dataUrl;
          preview.style.display = 'block';
        }
        if (hiddenInput) {
          hiddenInput.value = dataUrl;
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  },

  salvarImagemAreaSipa(e) {
    e.preventDefault();
    const core = window.AmadeusCore;
    const base64 = document.getElementById('sipa-img-base64')?.value;
    const url = document.getElementById('sipa-img-url')?.value.trim();
    const finalUrl = base64 || url;

    if (!finalUrl) {
      core.toast('⚠️ Por favor, selecione uma foto pelo arquivo ou insira uma URL válida.', 'error');
      return;
    }

    if (!core.db.sipa.mapaArea) {
      core.db.sipa.mapaArea = { imagensCroqui: [], pontosMarcados: [] };
    }
    if (!Array.isArray(core.db.sipa.mapaArea.imagensCroqui)) {
      core.db.sipa.mapaArea.imagensCroqui = [];
    }

    const novaImagem = {
      id: 'sipa-img-' + Date.now(),
      titulo: document.getElementById('sipa-img-titulo').value.trim(),
      categoria: document.getElementById('sipa-img-categoria').value,
      data: document.getElementById('sipa-img-data').value,
      autor: document.getElementById('sipa-img-autor').value.trim(),
      url: finalUrl,
      descricao: document.getElementById('sipa-img-desc').value.trim()
    };

    core.db.sipa.mapaArea.imagensCroqui.unshift(novaImagem);
    core.saveDatabase(`Adicionou imagem da área SIPA: ${novaImagem.titulo}`);
    core.toast('📸 Foto / Croqui adicionado com sucesso à galeria!');
    this.fecharModal();
    this.renderMainContent();
  },

  excluirImagemAreaSipa(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir fotos da área')) return;
    if (!confirm('Tem certeza que deseja excluir esta foto/croqui da galeria?')) return;

    if (core.db.sipa?.mapaArea?.imagensCroqui) {
      core.db.sipa.mapaArea.imagensCroqui = core.db.sipa.mapaArea.imagensCroqui.filter((x) => x.id !== id);
      core.saveDatabase('Excluiu imagem da área SIPA');
      core.toast('Imagem removida da galeria.');
      this.renderMainContent();
    }
  },

  abrirModalEditarAreaSipa() {
    const core = window.AmadeusCore;
    if (!core.requireCreate('editar configurações da área experimental')) return;
    const m = core.db.sipa?.mapaArea || {
      nomeArea: 'Área Experimental SIPA & Plantio Direto · Campus IF Baiano',
      descricao: 'Gleba destinada ao projeto de Sistema de Plantio Direto (SPD) e consórcios forrageiros (Milho + Brachiaria / Integração Lavoura-Pecuária).',
      lat: -14.2885,
      lng: -39.8142,
      zoom: 17,
      areaHa: 1.5,
      perimetroM: 520,
      linkGoogleMaps: 'https://maps.google.com/?q=-14.2885,-39.8142',
      linkGoogleEarth: 'https://earth.google.com/web/search/-14.2885,-39.8142'
    };

    this.abrirModalGenerico(
      '✏️ Configurar Dados, Coordenadas e Links da Área Experimental',
      `
        <form onsubmit="AmadeusViews.salvarDadosAreaSipa(event)">
          <div class="form-grid">
            <div class="form-group" style="grid-column:1/-1;">
              <label>Nome / Identificação da Área *</label>
              <input type="text" id="sipa-cfg-nome" class="form-control" value="${m.nomeArea}" required />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Descrição e Finalidade Técnica</label>
              <textarea id="sipa-cfg-desc" class="form-control" rows="2">${m.descricao || ''}</textarea>
            </div>
            <div class="form-group">
              <label>Latitude Central (graus decimais) *</label>
              <input type="number" step="0.000001" id="sipa-cfg-lat" class="form-control" value="${m.lat}" required />
            </div>
            <div class="form-group">
              <label>Longitude Central (graus decimais) *</label>
              <input type="number" step="0.000001" id="sipa-cfg-lng" class="form-control" value="${m.lng}" required />
            </div>
            <div class="form-group">
              <label>Área Total (Hectares - ha) *</label>
              <input type="number" step="0.01" id="sipa-cfg-ha" class="form-control" value="${m.areaHa || 1.5}" required />
            </div>
            <div class="form-group">
              <label>Perímetro Linear Estimado (Metros - m)</label>
              <input type="number" step="1" id="sipa-cfg-perim" class="form-control" value="${m.perimetroM || 520}" />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Link Direto Google Maps</label>
              <input type="url" id="sipa-cfg-maps" class="form-control" value="${m.linkGoogleMaps || ''}" />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Link Direto Google Earth</label>
              <input type="url" id="sipa-cfg-earth" class="form-control" value="${m.linkGoogleEarth || ''}" />
            </div>
          </div>
          <div style="margin-bottom:1rem; display:flex; justify-content:space-between; align-items:center;">
            <button type="button" class="btn btn-sm btn-secondary" onclick="AmadeusViews.preencherGpsNoFormulario()">
              📍 Preencher com GPS Atual do Aparelho
            </button>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Configurações da Área</button>
          </div>
        </form>
      `
    );
  },

  preencherGpsNoFormulario() {
    const core = window.AmadeusCore;
    if (!navigator.geolocation) {
      core.toast('⚠️ Geolocalização não suportada.', 'error');
      return;
    }
    core.toast('🛰️ Capturando coordenadas...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        const latEl = document.getElementById('sipa-cfg-lat');
        const lngEl = document.getElementById('sipa-cfg-lng');
        const mapsEl = document.getElementById('sipa-cfg-maps');
        const earthEl = document.getElementById('sipa-cfg-earth');
        if (latEl) latEl.value = lat;
        if (lngEl) lngEl.value = lng;
        if (mapsEl) mapsEl.value = `https://maps.google.com/?q=${lat},${lng}`;
        if (earthEl) earthEl.value = `https://earth.google.com/web/search/${lat},${lng}`;
        core.toast('📍 Coordenadas preenchidas no formulário!');
      },
      () => {
        core.toast('⚠️ Erro ao capturar sinal de GPS.', 'error');
      },
      { enableHighAccuracy: true }
    );
  },

  salvarDadosAreaSipa(e) {
    e.preventDefault();
    const core = window.AmadeusCore;
    const lat = parseFloat(document.getElementById('sipa-cfg-lat').value);
    const lng = parseFloat(document.getElementById('sipa-cfg-lng').value);

    if (!core.db.sipa.mapaArea) {
      core.db.sipa.mapaArea = { imagensCroqui: [], pontosMarcados: [] };
    }

    core.db.sipa.mapaArea.nomeArea = document.getElementById('sipa-cfg-nome').value.trim();
    core.db.sipa.mapaArea.descricao = document.getElementById('sipa-cfg-desc').value.trim();
    core.db.sipa.mapaArea.lat = lat;
    core.db.sipa.mapaArea.lng = lng;
    core.db.sipa.mapaArea.areaHa = parseFloat(document.getElementById('sipa-cfg-ha').value) || 1.5;
    core.db.sipa.mapaArea.perimetroM = parseFloat(document.getElementById('sipa-cfg-perim').value) || 520;
    core.db.sipa.mapaArea.linkGoogleMaps =
      document.getElementById('sipa-cfg-maps').value.trim() || `https://maps.google.com/?q=${lat},${lng}`;
    core.db.sipa.mapaArea.linkGoogleEarth =
      document.getElementById('sipa-cfg-earth').value.trim() || `https://earth.google.com/web/search/${lat},${lng}`;

    core.saveDatabase('Atualizou configurações e links da Área Experimental SIPA');
    core.toast('✅ Informações e links da Área SIPA atualizados com sucesso!');
    this.fecharModal();
    this.renderMainContent();
  },

  abrirModalPontoMapaSipa(idExistente = null, latSugerida = null, lngSugerida = null) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('marcar ponto no mapa')) return;
    const pontos = core.db.sipa?.mapaArea?.pontosMarcados || [];
    const ex = idExistente ? pontos.find((p) => p.id === idExistente) : null;
    const latDef = latSugerida || (ex ? ex.lat : core.db.sipa?.mapaArea?.lat || -14.2885);
    const lngDef = lngSugerida || (ex ? ex.lng : core.db.sipa?.mapaArea?.lng || -39.8142);

    this.abrirModalGenerico(
      '📌 Adicionar / Editar Ponto no Mapa SIPA',
      `
        <form onsubmit="AmadeusViews.salvarPontoMapaSipa(event, '${idExistente || ''}')">
          <div class="form-grid">
            <div class="form-group" style="grid-column:1/-1;">
              <label>Nome / Rótulo do Ponto *</label>
              <input type="text" id="sipa-pt-rotulo" class="form-control" value="${ex ? ex.rotulo : ''}" placeholder="Ex: Pluviômetro Gleba 01, Trincheira Solo..." required />
            </div>
            <div class="form-group">
              <label>Tipo de Marco *</label>
              <select id="sipa-pt-tipo" class="form-control" required>
                <option value="talhao" ${ex && ex.tipo === 'talhao' ? 'selected' : ''}>🌾 Talhão / Gleba SPD</option>
                <option value="pluviometro" ${ex && ex.tipo === 'pluviometro' ? 'selected' : ''}>🌧️ Pluviômetro</option>
                <option value="pastejo" ${ex && ex.tipo === 'pastejo' ? 'selected' : ''}>🐂 Piquete / Pastejo</option>
                <option value="solo" ${ex && ex.tipo === 'solo' ? 'selected' : ''}>🔬 Coleta de Solo / Trincheira</option>
                <option value="infra" ${ex && ex.tipo === 'infra' ? 'selected' : ''}>🚜 Acesso / Equipamento</option>
              </select>
            </div>
            <div class="form-group">
              <label>Latitude *</label>
              <input type="number" step="0.000001" id="sipa-pt-lat" class="form-control" value="${latDef}" required />
            </div>
            <div class="form-group">
              <label>Longitude *</label>
              <input type="number" step="0.000001" id="sipa-pt-lng" class="form-control" value="${lngDef}" required />
            </div>
            <div class="form-group" style="grid-column:1/-1;">
              <label>Observação / Descrição</label>
              <input type="text" id="sipa-pt-obs" class="form-control" value="${ex ? ex.obs : ''}" placeholder="Ex: Leituras diárias, profundidade 0-20 cm..." />
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:1rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Ponto no Mapa</button>
          </div>
        </form>
      `
    );
  },

  salvarPontoMapaSipa(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.db.sipa.mapaArea) {
      core.db.sipa.mapaArea = { imagensCroqui: [], pontosMarcados: [] };
    }
    if (!Array.isArray(core.db.sipa.mapaArea.pontosMarcados)) {
      core.db.sipa.mapaArea.pontosMarcados = [];
    }

    const novo = {
      id: idExistente || 'sipa-pt-' + Date.now(),
      rotulo: document.getElementById('sipa-pt-rotulo').value.trim(),
      tipo: document.getElementById('sipa-pt-tipo').value,
      lat: parseFloat(document.getElementById('sipa-pt-lat').value),
      lng: parseFloat(document.getElementById('sipa-pt-lng').value),
      obs: document.getElementById('sipa-pt-obs').value.trim()
    };

    if (idExistente) {
      const idx = core.db.sipa.mapaArea.pontosMarcados.findIndex((x) => x.id === idExistente);
      if (idx !== -1) core.db.sipa.mapaArea.pontosMarcados[idx] = novo;
    } else {
      core.db.sipa.mapaArea.pontosMarcados.push(novo);
    }

    core.saveDatabase(`Salvou ponto no mapa SIPA: ${novo.rotulo}`);
    core.toast('📌 Ponto marcado no mapa com sucesso!');
    this.fecharModal();
    this.renderMainContent();
  },

  excluirPontoMapaSipa(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir ponto do mapa')) return;
    if (!confirm('Deseja excluir este marco do mapa?')) return;

    if (core.db.sipa?.mapaArea?.pontosMarcados) {
      core.db.sipa.mapaArea.pontosMarcados = core.db.sipa.mapaArea.pontosMarcados.filter((x) => x.id !== id);
      core.saveDatabase('Excluiu ponto no mapa SIPA');
      core.toast('Ponto removido do mapa.');
      this.renderMainContent();
    }
  },

  calcularRegulagemPlantioSPD() {
    const pop = parseFloat(document.getElementById('spd-pop')?.value) || 0;
    const espCm = parseFloat(document.getElementById('spd-esp')?.value) || 50;
    const germ = parseFloat(document.getElementById('spd-germ')?.value) || 90;
    const area = parseFloat(document.getElementById('spd-area')?.value) || 1;
    const el = document.getElementById('spd-calc-res');
    if (!el) return;

    const metrosLinearesHa = espCm > 0 ? 10000 / (espCm / 100) : 0;
    const plantasPorMetro = metrosLinearesHa > 0 ? pop / metrosLinearesHa : 0;
    const sementesPorMetro = germ > 0 ? plantasPorMetro / (germ / 100) : plantasPorMetro;
    const totalSementesArea = (germ > 0 ? pop / (germ / 100) : pop) * area;

    el.innerHTML = `
      <strong>Resultado para Regulagem:</strong><br/>
      • Metros lineares por hectare: <strong>${metrosLinearesHa.toFixed(0)} m/ha</strong><br/>
      • Plantas finais por metro: <strong>${plantasPorMetro.toFixed(2)} plantas/m</strong><br/>
      • Regulagem da semeadora (corrigida p/ ${germ}%): <strong>${sementesPorMetro.toFixed(2)} sementes/metro linear</strong><br/>
      • Total de sementes para ${area.toFixed(2)} ha: <strong>${Math.round(totalSementesArea).toLocaleString('pt-BR')} sementes</strong>
    `;
  },

  calcularMassaSecaSPD() {
    const areaQ = parseFloat(document.getElementById('spd-quadro')?.value) || 1;
    const pesoVerdeG = parseFloat(document.getElementById('spd-pverde')?.value) || 0;
    const teorMs = parseFloat(document.getElementById('spd-ms')?.value) || 30;
    const el = document.getElementById('spd-ms-res');
    if (!el) return;

    const mvKgHa = areaQ > 0 ? (pesoVerdeG / 1000 / areaQ) * 10000 : 0;
    const mvTha = mvKgHa / 1000;
    const msTha = mvTha * (teorMs / 100);
    const msKgHa = mvKgHa * (teorMs / 100);

    el.innerHTML = `
      <strong>Estimativa de Produção por Hectare:</strong><br/>
      • Massa Verde Estimada: <strong>${mvTha.toFixed(2)} t MV/ha</strong> (${Math.round(mvKgHa).toLocaleString('pt-BR')} kg/ha)<br/>
      • Massa Seca de Palhada / Forragem: <strong>${msTha.toFixed(2)} t MS/ha</strong> (${Math.round(msKgHa).toLocaleString('pt-BR')} kg MS/ha)<br/>
      • Status SPD: <strong>${
        msTha >= 6
          ? '✅ Acima do patamar recomendado (&ge; 6,0 t MS/ha) para proteção do solo!'
          : '⚠️ Abaixo de 6,0 t MS/ha — reforçar produção de palhada/consorciação.'
      }</strong>
    `;
  },

  abrirModalPlantioSipa(id = null) {
    const core = window.AmadeusCore;
    if (id && !core.requireAdmin('editar plantio SIPA já lançado')) return;
    if (!id && !core.requireCreate('cadastrar novo plantio no módulo SIPA')) return;
    const lista = core.db.sipa?.plantios || [];
    const ex = id ? lista.find((x) => x.id === id) : null;
    const item = ex || {
      gleba: 'Área Experimental SIPA · Campus IF Baiano',
      cultura: '',
      sistema: 'Sistema de Plantio Direto (SPD) na Palhada',
      dataPlantio: new Date().toISOString().slice(0, 10),
      areaHa: 1.0,
      espacamentoCm: 50,
      populacaoHa: 60000,
      palhadaInicialTha: 6.0,
      adubacaoBase: '',
      responsavel: core.currentUser ? core.currentUser.nome : 'Guilherme Dias Pereira',
      status: 'Em Desenvolvimento',
      observacoes: ''
    };

    this.abrirModalGenerico(
      ex ? '✏️ Editar Registro de Plantio SIPA / SPD' : '🌱 Novo Registro de Plantio Direto (SPD) no Campus',
      `
        <form onsubmit="AmadeusViews.salvarPlantioSipa(event, '${ex ? ex.id : ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Gleba / Talhão no Campus *</label>
              <input type="text" id="sipa-pl-gleba" class="form-control" value="${item.gleba}" required />
            </div>
            <div class="form-group">
              <label>Cultura ou Consórcio *</label>
              <input type="text" id="sipa-pl-cultura" class="form-control" placeholder="Ex.: Milho + Brachiaria ruziziensis, Sorgo, Feijão..." value="${item.cultura}" required />
            </div>
            <div class="form-group">
              <label>Sistema de Manejo *</label>
              <select id="sipa-pl-sistema" class="form-control">
                <option value="Sistema de Plantio Direto (SPD) na Palhada" ${item.sistema.includes('Direto') ? 'selected' : ''}>Sistema de Plantio Direto (SPD) na Palhada</option>
                <option value="Integração Lavoura-Pecuária (ILP / SIPA)" ${item.sistema.includes('ILP') ? 'selected' : ''}>Integração Lavoura-Pecuária (ILP / SIPA)</option>
                <option value="Cultivo de Cobertura / Adubação Verde" ${item.sistema.includes('Cobertura') ? 'selected' : ''}>Cultivo de Cobertura / Adubação Verde</option>
                <option value="Renovação de Pastagem em SPD" ${item.sistema.includes('Pastagem') ? 'selected' : ''}>Renovação de Pastagem em SPD</option>
              </select>
            </div>
            <div class="form-group">
              <label>Data do Plantio *</label>
              <input type="date" id="sipa-pl-data" class="form-control" value="${item.dataPlantio}" required />
            </div>
            <div class="form-group">
              <label>Área Plantada (ha) *</label>
              <input type="number" step="0.01" id="sipa-pl-area" class="form-control" value="${item.areaHa}" required />
            </div>
            <div class="form-group">
              <label>Espaçamento entre Linhas (cm)</label>
              <input type="number" step="1" id="sipa-pl-esp" class="form-control" value="${item.espacamentoCm}" />
            </div>
            <div class="form-group">
              <label>População Alvo (plantas/ha)</label>
              <input type="number" step="100" id="sipa-pl-pop" class="form-control" value="${item.populacaoHa}" />
            </div>
            <div class="form-group">
              <label>Palhada Inicial sobre o Solo (t MS/ha)</label>
              <input type="number" step="0.1" id="sipa-pl-palhada" class="form-control" value="${item.palhadaInicialTha}" />
            </div>
            <div class="form-group">
              <label>Adubação de Base / Cobertura</label>
              <input type="text" id="sipa-pl-adub" class="form-control" placeholder="Ex.: NPK 08-28-16 (300 kg/ha) + Ureia..." value="${item.adubacaoBase}" />
            </div>
            <div class="form-group">
              <label>Status do Plantio</label>
              <select id="sipa-pl-status" class="form-control">
                <option value="Planejado" ${item.status === 'Planejado' ? 'selected' : ''}>Planejado</option>
                <option value="Em Desenvolvimento" ${item.status === 'Em Desenvolvimento' ? 'selected' : ''}>Em Desenvolvimento</option>
                <option value="Em Pastejo / Avaliação" ${item.status === 'Em Pastejo / Avaliação' ? 'selected' : ''}>Em Pastejo / Avaliação</option>
                <option value="Colhido / Concluído" ${item.status === 'Colhido / Concluído' ? 'selected' : ''}>Colhido / Concluído</option>
              </select>
            </div>
            <div class="form-group">
              <label>Responsável Técnico *</label>
              <input type="text" id="sipa-pl-resp" class="form-control" value="${item.responsavel}" required />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Observações Técnicas e Orientações do Professor</label>
            <textarea id="sipa-pl-obs" class="form-control" rows="2">${item.observacoes || ''}</textarea>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Plantio SIPA</button>
          </div>
        </form>
      `
    );
  },

  salvarPlantioSipa(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.db.sipa) core.db.sipa = { plantios: [], avaliacoes: [], registrosCampo: [] };
    const novo = {
      id: idExistente || 'sipa-pl-' + Date.now(),
      gleba: document.getElementById('sipa-pl-gleba').value.trim(),
      cultura: document.getElementById('sipa-pl-cultura').value.trim(),
      sistema: document.getElementById('sipa-pl-sistema').value,
      dataPlantio: document.getElementById('sipa-pl-data').value,
      areaHa: parseFloat(document.getElementById('sipa-pl-area').value) || 0,
      espacamentoCm: parseFloat(document.getElementById('sipa-pl-esp').value) || 0,
      populacaoHa: parseFloat(document.getElementById('sipa-pl-pop').value) || 0,
      palhadaInicialTha: parseFloat(document.getElementById('sipa-pl-palhada').value) || 0,
      adubacaoBase: document.getElementById('sipa-pl-adub').value.trim(),
      status: document.getElementById('sipa-pl-status').value,
      responsavel: document.getElementById('sipa-pl-resp').value.trim(),
      observacoes: document.getElementById('sipa-pl-obs').value.trim()
    };

    if (idExistente) {
      const idx = core.db.sipa.plantios.findIndex((x) => x.id === idExistente);
      if (idx !== -1) core.db.sipa.plantios[idx] = novo;
    } else {
      core.db.sipa.plantios.unshift(novo);
    }

    core.saveDatabase(`Salvou plantio SIPA: ${novo.cultura}`);
    core.toast('🌱 Registro de plantio SIPA salvo com sucesso!');
    this.fecharModal();
    this.renderApp();
  },

  excluirPlantioSipa(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir registro de plantio SIPA')) return;
    core.db.sipa.plantios = (core.db.sipa.plantios || []).filter((x) => x.id !== id);
    core.saveDatabase('Excluiu plantio SIPA');
    core.toast('Registro de plantio removido.');
    this.renderApp();
  },

  abrirModalAvaliacaoSipa(id = null) {
    const core = window.AmadeusCore;
    if (id && !core.requireAdmin('editar avaliação SIPA')) return;
    if (!id && !core.requireCreate('registrar avaliação SIPA')) return;
    const lista = core.db.sipa?.avaliacoes || [];
    const ex = id ? lista.find((x) => x.id === id) : null;
    const item = ex || {
      data: new Date().toISOString().slice(0, 10),
      gleba: 'Área Experimental SIPA · Campus IF Baiano',
      tipoAvaliacao: 'Cobertura de Solo e Massa Seca de Palhada (SPD)',
      coberturaSoloPct: 85,
      massaSecaTha: 6.0,
      alturaPlantaCm: 90,
      umidadeSoloStatus: 'Adequada',
      responsavel: core.currentUser ? core.currentUser.nome : 'Guilherme Dias Pereira',
      observacoes: ''
    };

    this.abrirModalGenerico(
      ex ? '✏️ Editar Avaliação SIPA' : '🍂 Registrar Avaliação de Palhada, Solo e Cultura (SIPA)',
      `
        <form onsubmit="AmadeusViews.salvarAvaliacaoSipa(event, '${ex ? ex.id : ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Data da Avaliação *</label>
              <input type="date" id="sipa-av-data" class="form-control" value="${item.data}" required />
            </div>
            <div class="form-group">
              <label>Gleba / Talhão *</label>
              <input type="text" id="sipa-av-gleba" class="form-control" value="${item.gleba}" required />
            </div>
            <div class="form-group">
              <label>Tipo de Avaliação *</label>
              <input type="text" id="sipa-av-tipo" class="form-control" value="${item.tipoAvaliacao}" required />
            </div>
            <div class="form-group">
              <label>Taxa de Cobertura do Solo (%)</label>
              <input type="number" step="1" max="100" id="sipa-av-cob" class="form-control" value="${item.coberturaSoloPct}" />
            </div>
            <div class="form-group">
              <label>Massa Seca de Palhada / Forragem (t/ha)</label>
              <input type="number" step="0.1" id="sipa-av-ms" class="form-control" value="${item.massaSecaTha}" />
            </div>
            <div class="form-group">
              <label>Altura Média de Plantas / Dossel (cm)</label>
              <input type="number" step="1" id="sipa-av-alt" class="form-control" value="${item.alturaPlantaCm}" />
            </div>
            <div class="form-group">
              <label>Condição de Umidade / Solo</label>
              <input type="text" id="sipa-av-umid" class="form-control" value="${item.umidadeSoloStatus}" />
            </div>
            <div class="form-group">
              <label>Responsável *</label>
              <input type="text" id="sipa-av-resp" class="form-control" value="${item.responsavel}" required />
            </div>
          </div>
          <div class="form-group" style="margin-bottom:1rem;">
            <label>Observações e Dados Coletados</label>
            <textarea id="sipa-av-obs" class="form-control" rows="2">${item.observacoes || ''}</textarea>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Avaliação</button>
          </div>
        </form>
      `
    );
  },

  salvarAvaliacaoSipa(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.db.sipa) core.db.sipa = { plantios: [], avaliacoes: [], registrosCampo: [] };
    const novo = {
      id: idExistente || 'sipa-av-' + Date.now(),
      data: document.getElementById('sipa-av-data').value,
      gleba: document.getElementById('sipa-av-gleba').value.trim(),
      tipoAvaliacao: document.getElementById('sipa-av-tipo').value.trim(),
      coberturaSoloPct: parseFloat(document.getElementById('sipa-av-cob').value) || 0,
      massaSecaTha: parseFloat(document.getElementById('sipa-av-ms').value) || 0,
      alturaPlantaCm: parseFloat(document.getElementById('sipa-av-alt').value) || 0,
      umidadeSoloStatus: document.getElementById('sipa-av-umid').value.trim(),
      responsavel: document.getElementById('sipa-av-resp').value.trim(),
      observacoes: document.getElementById('sipa-av-obs').value.trim()
    };

    if (idExistente) {
      const idx = core.db.sipa.avaliacoes.findIndex((x) => x.id === idExistente);
      if (idx !== -1) core.db.sipa.avaliacoes[idx] = novo;
    } else {
      core.db.sipa.avaliacoes.unshift(novo);
    }

    core.saveDatabase(`Salvou avaliação SIPA: ${novo.tipoAvaliacao}`);
    core.toast('🍂 Avaliação de campo SIPA registrada com sucesso!');
    this.fecharModal();
    this.renderApp();
  },

  excluirAvaliacaoSipa(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir avaliação SIPA')) return;
    core.db.sipa.avaliacoes = (core.db.sipa.avaliacoes || []).filter((x) => x.id !== id);
    core.saveDatabase('Excluiu avaliação SIPA');
    core.toast('Avaliação SIPA removida.');
    this.renderApp();
  },

  // ==========================================================================
  // SUB-ABA: LAVOURA DO MILHO (SIPA) — ACESSO RESTRITO POR SENHA
  // ==========================================================================
  isSipaLavouraAutenticado() {
    return Boolean(
      this.sipaLavouraAutenticado ||
      (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('amadeus_sipa_lavoura_auth') === '1')
    );
  },

  validarAcessoLavouraSipa(e) {
    if (e && e.preventDefault) e.preventDefault();
    const core = window.AmadeusCore;
    const inp = document.getElementById('sipa-senha-input');
    const senha = inp ? inp.value.trim() : '';
    if (senha === 'amadeusspd' || senha === 'sipaamadeus0908') {
      this.sipaLavouraAutenticado = true;
      try {
        sessionStorage.setItem('amadeus_sipa_lavoura_auth', '1');
      } catch (err) {}
      core.toast('🔓 Acesso liberado ao Ensaio Científico e Lavoura SIPA!', 'sucesso');
      this.renderMainContent();
    } else {
      const errEl = document.getElementById('sipa-senha-erro');
      if (errEl) errEl.style.display = 'block';
      if (inp) {
        inp.style.borderColor = '#dc2626';
        inp.style.background = '#fef2f2';
        inp.focus();
        inp.select();
      }
      core.toast('❌ Senha incorreta! Digite a senha definida (amadeusspd).', 'aviso');
    }
  },

  bloquearLavouraSipa() {
    this.sipaLavouraAutenticado = false;
    try {
      sessionStorage.removeItem('amadeus_sipa_lavoura_auth');
    } catch (err) {}
    window.AmadeusCore.toast('🔒 Ensaio Científico e Lavoura bloqueados com sucesso.');
    this.renderMainContent();
  },

  toggleMostrarSenhaLavoura() {
    const inp = document.getElementById('sipa-senha-input');
    const btn = document.getElementById('btn-toggle-senha-lavoura');
    if (!inp) return;
    if (inp.type === 'password') {
      inp.type = 'text';
      if (btn) btn.textContent = '🙈 Ocultar';
    } else {
      inp.type = 'password';
      if (btn) btn.textContent = '👁️ Mostrar';
    }
  },

  setSipaLavouraSection(sec) {
    this.sipaLavouraSection = sec;
    this.renderMainContent();
  },

  setSipaLavouraFiltroGrafico(filtro) {
    this.sipaLavouraFiltroGrafico = filtro;
    this.renderMainContent();
  },

  renderSubTabLavouraMilho() {
    if (!this.isSipaLavouraAutenticado()) {
      return this.renderSubTabLavouraMilhoBloqueado();
    }
    return this.renderSubTabLavouraMilhoConteudo();
  },

  renderSubTabLavouraMilhoBloqueado() {
    return `
      <div class="card" style="max-width:560px; margin:2rem auto; text-align:center; padding:2rem 1.5rem; border:2px dashed #f59e0b; border-radius:18px; background:linear-gradient(180deg, #fffbeb 0%, #ffffff 100%); box-shadow:0 10px 25px -5px rgba(245, 158, 11, 0.1);">
        <div style="width:72px; height:72px; border-radius:50%; background:#fef3c7; border:3px solid #fde68a; display:inline-flex; align-items:center; justify-content:center; font-size:2.2rem; margin-bottom:1rem;">
          🔒
        </div>
        <div style="display:inline-block; background:#fde68a; color:#92400e; font-size:0.74rem; font-weight:800; padding:0.25rem 0.8rem; border-radius:999px; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:0.75rem;">
          ÁREA CIENTÍFICA RESTRITA · PROTEÇÃO POR SENHA
        </div>
        <h3 style="font-size:1.35rem; font-weight:800; color:#78350f; margin-bottom:0.4rem;">
          Ensaio de Emergência &amp; Lavoura do Milho
        </h3>
        <p style="font-size:0.86rem; color:#92400e; margin-bottom:1.5rem; line-height:1.45;">
          Esta área contém o <strong>Ensaio Científico de Emergência (Faixas SPD × SPC)</strong> do plantio de 03/12, a coleta por parcelas e blocos, os atributos bromatológicos e a planilha de crescimento do milho. Digite a senha definida para desbloquear:
        </p>

        <form onsubmit="AmadeusViews.validarAcessoLavouraSipa(event)" style="max-width:380px; margin:0 auto; text-align:left;">
          <div class="form-group" style="margin-bottom:0.85rem;">
            <label style="font-size:0.82rem; font-weight:700; color:#78350f;">Senha de Acesso (amadeusspd) *</label>
            <div style="display:flex; gap:0.4rem;">
              <input type="password" id="sipa-senha-input" class="form-control" placeholder="Digite a senha..." required autofocus
                style="border-color:#f59e0b; font-size:0.95rem; font-weight:600; letter-spacing:0.05em;" />
              <button type="button" id="btn-toggle-senha-lavoura" class="btn btn-secondary" onclick="AmadeusViews.toggleMostrarSenhaLavoura()" style="font-size:0.78rem; padding:0.3rem 0.6rem; white-space:nowrap;">
                👁️ Mostrar
              </button>
            </div>
            <div id="sipa-senha-erro" style="display:none; color:#dc2626; font-size:0.8rem; margin-top:0.4rem; font-weight:700;">
              ❌ Senha incorreta! Digite a senha definida (amadeusspd).
            </div>
          </div>

          <div style="display:flex; gap:0.5rem; justify-content:center; margin-top:1.25rem;">
            <button type="submit" class="btn btn-primary" style="background:#d97706; border-color:#b45309; padding:0.6rem 1.4rem; font-weight:700;">
              🔓 Desbloquear Ensaio
            </button>
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.setSipaSubTab('mapa')">
              Voltar ao Croqui
            </button>
          </div>
        </form>

        <div style="margin-top:1.5rem; font-size:0.74rem; color:#b45309; border-top:1px solid #fed7aa; padding-top:0.8rem;">
          💡 <em>A senha padrão é <strong>amadeusspd</strong>. O acesso permanecerá liberado durante a sua navegação na sessão atual até você fechar ou clicar em "Bloquear Pasta".</em>
        </div>
      </div>
    `;
  },

  renderSubTabLavouraMilhoConteudo() {
    const core = window.AmadeusCore;
    const canCreate = core.canCreate();
    const isAdmin = core.isAdmin();
    const lavoura = core.db.sipa?.lavouraMilho || {};
    const atributos = lavoura.atributosQualidade || [];
    const planilha = lavoura.planilhaCrescimento || { colunas: [], linhas: [] };
    const sec = this.sipaLavouraSection || 'experimento';

    // Destaques de ganho no SPD
    const prodAttr = atributos.find((a) => a.id === 'atr-1') || { spd: 138.5, spc: 112.0 };
    const pbAttr = atributos.find((a) => a.id === 'atr-3') || { spd: 9.4, spc: 8.1 };
    const ndtAttr = atributos.find((a) => a.id === 'atr-4') || { spd: 71.8, spc: 65.4 };
    const raizAttr = atributos.find((a) => a.id === 'atr-13') || { spd: 68, spc: 40 };

    const diffProdPct = (((prodAttr.spd - prodAttr.spc) / prodAttr.spc) * 100).toFixed(1);
    const diffPbPct = (((pbAttr.spd - pbAttr.spc) / pbAttr.spc) * 100).toFixed(1);
    const diffNdtPct = (((ndtAttr.spd - ndtAttr.spc) / ndtAttr.spc) * 100).toFixed(1);
    const diffRaizPct = (((raizAttr.spd - raizAttr.spc) / raizAttr.spc) * 100).toFixed(0);

    return `
      <!-- Cabeçalho Clean da Lavoura -->
      <div class="page-header-clean">
        <div>
          <div class="page-title">
            🌽 Ensaio Científico — Emergência &amp; Qualidade do Milho (SIPA)
            <span class="role-badge role-comum" style="font-size:0.72rem; font-weight:700;">Área Reservada (amadeusspd)</span>
          </div>
          <div class="page-subtitle">
            Ensaio em Faixas Divididas (03/12): Plantio Direto (SPD) × Convencional (SPC) · Parcelas e Blocos
          </div>
        </div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
          <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.bloquearLavouraSipa()" title="Bloquear pasta com senha novamente" style="font-size:0.8rem;">
            🔒 Bloquear Acesso
          </button>
        </div>
      </div>

      <!-- Navegação Interna da Lavoura (Segmented Control Clean) -->
      <div class="clean-tabs-nav">
        <button class="clean-tab ${sec === 'experimento' ? 'active' : ''}" onclick="AmadeusViews.setSipaLavouraSection('experimento')">
          🌱 Ensaio Emergência 5–7 DAE (Faixas SPD × SPC)
        </button>
        <button class="clean-tab ${sec === 'atributos' ? 'active' : ''}" onclick="AmadeusViews.setSipaLavouraSection('atributos')">
          📊 Atributos de Qualidade (SPD × Convencional)
        </button>
        <button class="clean-tab ${sec === 'planilha' ? 'active' : ''}" onclick="AmadeusViews.setSipaLavouraSection('planilha')">
          📋 Planilha de Crescimento (${planilha.linhas?.length || 0})
        </button>
      </div>

      ${
        sec === 'experimento'
          ? this.renderExperimentoEmergenciaSipa()
          : sec === 'atributos'
          ? `
        <!-- KPI Cards de Ganho no Plantio Direto -->
        <div class="kpi-grid">
          <div class="kpi-card" style="border-top:4px solid #16a34a;">
            <div class="kpi-label">Produtividade Estimada (SPD)</div>
            <div class="kpi-value" style="color:#16a34a;">${prodAttr.spd} sc/ha</div>
            <div class="kpi-sub">Convencional: <strong>${prodAttr.spc} sc/ha</strong> <span class="role-badge role-comum" style="background:#dcfce7; color:#15803d; font-size:0.7rem; font-weight:800;">+${diffProdPct}% no SPD</span></div>
          </div>
          <div class="kpi-card blue" style="border-top:4px solid #0284c7;">
            <div class="kpi-label">Proteína Bruta (PB) Grão / Silagem</div>
            <div class="kpi-value" style="color:#0284c7;">${pbAttr.spd}%</div>
            <div class="kpi-sub">Convencional: <strong>${pbAttr.spc}%</strong> <span class="role-badge role-comum" style="background:#e0f2fe; color:#0369a1; font-size:0.7rem; font-weight:800;">+${diffPbPct}% no SPD</span></div>
          </div>
          <div class="kpi-card amber" style="border-top:4px solid #d97706;">
            <div class="kpi-label">NDT (Nutrientes Digestíveis Totais)</div>
            <div class="kpi-value" style="color:#d97706;">${ndtAttr.spd}%</div>
            <div class="kpi-sub">Convencional: <strong>${ndtAttr.spc}%</strong> <span class="role-badge role-comum" style="background:#fef3c7; color:#92400e; font-size:0.7rem; font-weight:800;">+${diffNdtPct}% no SPD</span></div>
          </div>
          <div class="kpi-card" style="border-top:4px solid #7c3aed;">
            <div class="kpi-label">Profundidade Radicular Efetiva</div>
            <div class="kpi-value" style="color:#7c3aed;">${raizAttr.spd} cm</div>
            <div class="kpi-sub">Convencional: <strong>${raizAttr.spc} cm</strong> <span class="role-badge role-comum" style="background:#ede9fe; color:#6d28d9; font-size:0.7rem; font-weight:800;">+${diffRaizPct}% no perfil</span></div>
          </div>
        </div>

        <!-- Gráfico Comparativo Interativo (SPD vs Convencional) -->
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap; gap:0.6rem;">
            <div>
              <div class="card-title">📈 Gráficos Comparativos: Plantio Direto (SPD) vs. Plantio Convencional (SPC)</div>
              <div style="font-size:0.8rem; color:var(--slate-500);">
                Comparação visual direta entre os dois sistemas de cultivo na área do campus
              </div>
            </div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
              <span style="font-size:0.78rem; font-weight:700; color:var(--slate-600);">Filtrar Atributos:</span>
              <button class="btn btn-sm ${this.sipaLavouraFiltroGrafico === 'todos' || !this.sipaLavouraFiltroGrafico ? 'btn-primary' : 'btn-secondary'}"
                onclick="AmadeusViews.setSipaLavouraFiltroGrafico('todos')">Todos</button>
              <button class="btn btn-sm ${this.sipaLavouraFiltroGrafico === 'produtividade' ? 'btn-primary' : 'btn-secondary'}"
                onclick="AmadeusViews.setSipaLavouraFiltroGrafico('produtividade')">Produtividade</button>
              <button class="btn btn-sm ${this.sipaLavouraFiltroGrafico === 'bromatologia' ? 'btn-primary' : 'btn-secondary'}"
                onclick="AmadeusViews.setSipaLavouraFiltroGrafico('bromatologia')">Bromatologia</button>
              <button class="btn btn-sm ${this.sipaLavouraFiltroGrafico === 'biometria' ? 'btn-primary' : 'btn-secondary'}"
                onclick="AmadeusViews.setSipaLavouraFiltroGrafico('biometria')">Biometria &amp; Raiz</button>
            </div>
          </div>

          <!-- Componente Gráfico SVG -->
          ${this.renderGraficoComparativoQualidadeMilho(atributos)}
        </div>

        <!-- Tabela Completa de Atributos de Qualidade -->
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap; gap:0.6rem;">
            <div>
              <div class="card-title">🔬 Tabela Técnica de Atributos e Parâmetros Avaliados</div>
              <div style="font-size:0.8rem; color:var(--slate-500);">
                Registro quantitativo completo com descrição agronômica e variação percentual
              </div>
            </div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              ${
                canCreate
                  ? `
                <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalAtributoQualidade()">
                  ➕ Adicionar Novo Atributo
                </button>
              `
                  : ''
              }
            </div>
          </div>

          <div class="table-responsive">
            <table class="data-table" style="font-size:0.84rem;">
              <thead>
                <tr>
                  <th>Parâmetro / Atributo</th>
                  <th>Categoria</th>
                  <th>🟢 Plantio Direto (SPD)</th>
                  <th>⚪ Convencional (SPC)</th>
                  <th>Diferença / Variação</th>
                  <th>Análise Técnica / Agronômica</th>
                  ${canCreate ? '<th style="text-align:right;">Ações</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${
                  atributos.length === 0
                    ? `<tr><td colspan="7" style="text-align:center; padding:1.5rem; color:var(--slate-500);">Nenhum atributo cadastrado.</td></tr>`
                    : atributos
                        .map((a) => {
                          const diffAbs = (a.spd - a.spc).toFixed(1);
                          let diffPct = (((a.spd - a.spc) / a.spc) * 100).toFixed(1);
                          const isVantagem = a.menorMelhor ? a.spd < a.spc : a.spd > a.spc;
                          return `
                          <tr>
                            <td>
                              <strong>${a.nome}</strong><br/>
                              <span style="font-size:0.74rem; color:var(--slate-500);">Unidade: ${a.unidade}</span>
                            </td>
                            <td><span class="role-badge role-comum" style="font-size:0.72rem; text-transform:capitalize;">${a.categoria}</span></td>
                            <td><strong style="color:#15803d; font-size:0.95rem;">${a.spd} ${a.unidade}</strong></td>
                            <td><strong style="color:#b45309; font-size:0.95rem;">${a.spc} ${a.unidade}</strong></td>
                            <td>
                              <span class="role-badge" style="background:${isVantagem ? '#dcfce7' : '#fee2e2'}; color:${isVantagem ? '#15803d' : '#b91c1c'}; font-weight:800;">
                                ${Number(diffPct) > 0 ? '+' : ''}${diffPct}% (${Number(diffAbs) > 0 ? '+' : ''}${diffAbs} ${a.unidade})
                              </span>
                            </td>
                            <td style="font-size:0.78rem; color:var(--slate-600); max-width:320px;">
                              ${a.descricao || '—'}
                            </td>
                            ${
                              canCreate
                                ? `
                              <td style="text-align:right;">
                                <div style="display:inline-flex; gap:0.25rem;">
                                  <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalAtributoQualidade('${a.id}')" title="Editar atributo">✏️</button>
                                  ${
                                    isAdmin
                                      ? `<button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirAtributoQualidade('${a.id}')" title="Excluir atributo">🗑️</button>`
                                      : ''
                                  }
                                </div>
                              </td>
                            `
                                : ''
                            }
                          </tr>
                        `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `
          : `
        <!-- SEÇÃO: PLANILHA DE CRESCIMENTO DO MILHO (CUSTOMIZÁVEL PELO PROFESSOR) -->
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap; gap:0.6rem;">
            <div>
              <div class="card-title">📋 ${planilha.titulo || 'Registro de Crescimento e Biometria do Milho'}</div>
              <div style="font-size:0.8rem; color:var(--slate-500);">
                Planilha dinâmica customizada para o professor: <strong>edite os nomes das colunas superiores</strong>, adicione novos parâmetros e insira as avaliações de campo.
              </div>
            </div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
              ${
                canCreate
                  ? `
                <button class="btn btn-sm btn-primary" onclick="AmadeusViews.abrirModalLinhaCrescimento()">
                  ➕ Nova Linha de Medição
                </button>
                <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalGerenciarColunasPlanilha()" title="Renomear ou adicionar colunas superiores">
                  📐 Gerenciar / Editar Colunas
                </button>
              `
                  : ''
              }
              <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.exportarPlanilhaCrescimentoCsv()" title="Exportar planilha para Microsoft Excel / CSV">
                📥 Baixar Excel (CSV)
              </button>
              ${
                isAdmin
                  ? `
                <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.restaurarPadraoPlanilhaCrescimento()" title="Restaurar dados padrão do experimento" style="color:var(--slate-500);">
                  🔄 Restaurar Padrão
                </button>
              `
                  : ''
              }
            </div>
          </div>

          <!-- Gráfico Visual de Curva de Crescimento (DAE vs Altura) -->
          ${this.renderGraficoCurvaCrescimentoMilho(planilha)}

          <!-- Tabela Dinâmica Customizada -->
          <div class="table-responsive" style="margin-top:1.25rem;">
            <table class="data-table" style="font-size:0.83rem;">
              <thead>
                <tr>
                  <th style="width:40px; text-align:center;">#</th>
                  ${(planilha.colunas || [])
                    .map(
                      (col) => `
                    <th>
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:0.3rem;">
                        <span>${col.label}</span>
                        <span style="font-size:0.68rem; opacity:0.6; font-weight:normal;">[${col.tipo || 'texto'}]</span>
                      </div>
                    </th>
                  `
                    )
                    .join('')}
                  ${canCreate ? '<th style="text-align:right; width:90px;">Ações</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${
                  (planilha.linhas || []).length === 0
                    ? `<tr><td colspan="${(planilha.colunas || []).length + 2}" style="text-align:center; padding:1.5rem; color:var(--slate-500);">Nenhum registro inserido na planilha ainda. Clique em "➕ Nova Linha de Medição" para começar.</td></tr>`
                    : (planilha.linhas || [])
                        .map((linha, idx) => {
                          const isSPD = (linha.sistema || '').toLowerCase().includes('direto') || (linha.sistema || '').toLowerCase().includes('spd');
                          return `
                          <tr style="${isSPD ? 'background:rgba(22, 101, 52, 0.02);' : ''}">
                            <td style="text-align:center; font-weight:700; color:var(--slate-400); font-size:0.75rem;">${idx + 1}</td>
                            ${(planilha.colunas || [])
                              .map((col) => {
                                const val = linha[col.id] !== undefined && linha[col.id] !== null ? linha[col.id] : '—';
                                if (col.id === 'sistema') {
                                  return `<td><span class="role-badge" style="background:${isSPD ? '#dcfce7' : '#fef3c7'}; color:${isSPD ? '#15803d' : '#92400e'}; font-weight:700;">${val}</span></td>`;
                                }
                                if (col.id === 'altura') {
                                  return `<td><strong>${val} cm</strong></td>`;
                                }
                                if (col.id === 'dae') {
                                  return `<td><strong style="color:var(--slate-700);">${val} d</strong></td>`;
                                }
                                return `<td>${val}</td>`;
                              })
                              .join('')}
                            ${
                              canCreate
                                ? `
                              <td style="text-align:right;">
                                <div style="display:inline-flex; gap:0.25rem;">
                                  <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalLinhaCrescimento('${linha.id}')" title="Editar linha">✏️</button>
                                  <button class="btn btn-sm btn-danger" onclick="AmadeusViews.excluirLinhaCrescimento('${linha.id}')" title="Excluir linha">🗑️</button>
                                </div>
                              </td>
                            `
                                : ''
                            }
                          </tr>
                        `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `
      }
    `;
  },

  // ==========================================================================
  // GRÁFICO COMPARATIVO SVG — ATRIBUTOS DE QUALIDADE DO MILHO
  // ==========================================================================
  renderGraficoComparativoQualidadeMilho(atributos) {
    const filtro = this.sipaLavouraFiltroGrafico || 'todos';
    let filtrados = atributos;
    if (filtro === 'produtividade') {
      filtrados = atributos.filter((a) => a.categoria === 'produtividade' || a.categoria === 'espiga');
    } else if (filtro === 'bromatologia') {
      filtrados = atributos.filter((a) => a.categoria === 'bromatologia');
    } else if (filtro === 'biometria') {
      filtrados = atributos.filter((a) => a.categoria === 'biometria' || a.categoria === 'solo_raiz');
    }

    if (filtrados.length === 0) {
      return `<div style="text-align:center; padding:2rem; color:var(--slate-500);">Nenhum atributo corresponde ao filtro selecionado.</div>`;
    }

    return `
      <div style="background:#f8fafc; border:1px solid var(--slate-200); border-radius:12px; padding:1.25rem; margin-top:0.5rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:1rem;">
          <div style="font-size:0.85rem; font-weight:800; color:var(--slate-800);">
            📊 Barras Comparativas Lado a Lado:
          </div>
          <div style="display:flex; gap:1rem; align-items:center; font-size:0.78rem;">
            <span style="display:inline-flex; align-items:center; gap:0.35rem;">
              <span style="width:14px; height:14px; border-radius:3px; background:#16a34a; display:inline-block;"></span>
              <strong>Plantio Direto (SPD)</strong>
            </span>
            <span style="display:inline-flex; align-items:center; gap:0.35rem;">
              <span style="width:14px; height:14px; border-radius:3px; background:#d97706; display:inline-block;"></span>
              <strong>Convencional (SPC)</strong>
            </span>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:1.1rem;">
          ${filtrados
            .map((attr) => {
              const maxVal = Math.max(attr.spd, attr.spc) * 1.15 || 1;
              const pctSpd = Math.min(100, Math.max(8, (attr.spd / maxVal) * 100));
              const pctSpc = Math.min(100, Math.max(8, (attr.spc / maxVal) * 100));
              const diffPct = (((attr.spd - attr.spc) / attr.spc) * 100).toFixed(1);
              const isVantagem = attr.menorMelhor ? attr.spd < attr.spc : attr.spd > attr.spc;

              return `
              <div style="background:#ffffff; border:1px solid var(--slate-200); border-radius:8px; padding:0.75rem 1rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.45rem;">
                  <strong style="font-size:0.86rem; color:var(--slate-800);">${attr.nome} (${attr.unidade})</strong>
                  <span class="role-badge" style="background:${isVantagem ? '#dcfce7' : '#fee2e2'}; color:${isVantagem ? '#15803d' : '#b91c1c'}; font-size:0.74rem; font-weight:800;">
                    ${Number(diffPct) > 0 ? '+' : ''}${diffPct}% no SPD
                  </span>
                </div>

                <!-- Barra Plantio Direto -->
                <div style="display:flex; align-items:center; gap:0.6rem; margin-bottom:0.35rem;">
                  <span style="width:45px; font-size:0.72rem; font-weight:800; color:#16a34a; text-align:right;">SPD</span>
                  <div style="flex:1; background:#e2e8f0; height:18px; border-radius:6px; overflow:hidden; position:relative;">
                    <div style="width:${pctSpd}%; background:linear-gradient(90deg, #15803d, #22c55e); height:100%; border-radius:6px; display:flex; align-items:center; justify-content:flex-end; padding-right:6px; color:#ffffff; font-size:0.7rem; font-weight:800;">
                      ${attr.spd} ${attr.unidade}
                    </div>
                  </div>
                </div>

                <!-- Barra Plantio Convencional -->
                <div style="display:flex; align-items:center; gap:0.6rem;">
                  <span style="width:45px; font-size:0.72rem; font-weight:800; color:#d97706; text-align:right;">SPC</span>
                  <div style="flex:1; background:#e2e8f0; height:18px; border-radius:6px; overflow:hidden; position:relative;">
                    <div style="width:${pctSpc}%; background:linear-gradient(90deg, #b45309, #f59e0b); height:100%; border-radius:6px; display:flex; align-items:center; justify-content:flex-end; padding-right:6px; color:#ffffff; font-size:0.7rem; font-weight:800;">
                      ${attr.spc} ${attr.unidade}
                    </div>
                  </div>
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // GRÁFICO VISUAL DE CURVA DE CRESCIMENTO DO MILHO (DAE vs ALTURA cm)
  // ==========================================================================
  renderGraficoCurvaCrescimentoMilho(planilha) {
    const linhas = (planilha.linhas || []).filter((l) => Number(l.dae) >= 0 && Number(l.altura) > 0);
    if (linhas.length < 2) {
      return '';
    }

    // Separa dados SPD e SPC
    const ptsSPD = linhas
      .filter((l) => (l.sistema || '').toLowerCase().includes('direto') || (l.sistema || '').toLowerCase().includes('spd'))
      .sort((a, b) => Number(a.dae) - Number(b.dae));
    const ptsSPC = linhas
      .filter((l) => !(l.sistema || '').toLowerCase().includes('direto') && !(l.sistema || '').toLowerCase().includes('spd'))
      .sort((a, b) => Number(a.dae) - Number(b.dae));

    const W = 800;
    const H = 260;
    const padL = 60;
    const padR = 40;
    const padT = 30;
    const padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxDAE = Math.max(80, ...linhas.map((l) => Number(l.dae) || 0));
    const maxAlt = Math.max(260, ...linhas.map((l) => Number(l.altura) || 0));

    const toX = (dae) => padL + (Number(dae) / maxDAE) * plotW;
    const toY = (alt) => padT + plotH - (Number(alt) / maxAlt) * plotH;

    // Constrói caminhos SVG
    const buildPath = (pts) => {
      if (pts.length === 0) return '';
      return pts.reduce((acc, p, idx) => {
        const x = toX(p.dae);
        const y = toY(p.altura);
        return idx === 0 ? `M ${x.toFixed(1)},${y.toFixed(1)}` : `${acc} L ${x.toFixed(1)},${y.toFixed(1)}`;
      }, '');
    };

    const pathSPD = buildPath(ptsSPD);
    const pathSPC = buildPath(ptsSPC);

    // Linhas de grade horizontal
    const gridY = [50, 100, 150, 200, 250];

    return `
      <div style="background:#ffffff; border:1px solid var(--slate-200); border-radius:12px; padding:1rem; margin-top:0.75rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.6rem;">
          <strong style="font-size:0.86rem; color:var(--slate-800);">
            📈 Curva de Crescimento Vegetativo (DAE vs. Altura da Planta em cm):
          </strong>
          <div style="display:flex; gap:1rem; font-size:0.78rem;">
            <span style="display:inline-flex; align-items:center; gap:0.35rem;">
              <span style="width:16px; height:3px; background:#16a34a; display:inline-block;"></span>
              <strong>Plantio Direto (SPD)</strong>
            </span>
            <span style="display:inline-flex; align-items:center; gap:0.35rem;">
              <span style="width:16px; height:3px; border-top:3px dashed #d97706; display:inline-block;"></span>
              <strong>Convencional (SPC)</strong>
            </span>
          </div>
        </div>

        <div style="width:100%; overflow-x:auto;">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; min-width:540px; height:auto; display:block;">
            <!-- Grid horizontal -->
            ${gridY
              .map((val) => {
                const y = toY(val);
                return `
                <line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3" />
                <text x="${padL - 8}" y="${y + 4}" fill="#64748b" font-size="10" text-anchor="end">${val} cm</text>
              `;
              })
              .join('')}

            <!-- Eixo X e Y -->
            <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="#94a3b8" stroke-width="1.5" />
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#94a3b8" stroke-width="1.5" />

            <!-- Labels Eixo X (DAE) -->
            ${[15, 30, 45, 60, 75]
              .map((d) => {
                const x = toX(d);
                return `
                <line x1="${x}" y1="${padT + plotH}" x2="${x}" y2="${padT + plotH + 5}" stroke="#94a3b8" stroke-width="1.2" />
                <text x="${x}" y="${padT + plotH + 18}" fill="#64748b" font-size="10" text-anchor="middle">${d} DAE</text>
              `;
              })
              .join('')}

            <!-- Linha e pontos Convencional (SPC) -->
            ${
              pathSPC
                ? `
              <path d="${pathSPC}" fill="none" stroke="#d97706" stroke-width="2.6" stroke-dasharray="5,3" stroke-linecap="round" />
              ${ptsSPC
                .map(
                  (p) => `
                <circle cx="${toX(p.dae)}" cy="${toY(p.altura)}" r="4.5" fill="#d97706" stroke="#ffffff" stroke-width="2" />
                <text x="${toX(p.dae)}" y="${toY(p.altura) - 8}" fill="#b45309" font-size="9" font-weight="700" text-anchor="middle">${p.altura} cm</text>
              `
                )
                .join('')}
            `
                : ''
            }

            <!-- Linha e pontos Plantio Direto (SPD) -->
            ${
              pathSPD
                ? `
              <path d="${pathSPD}" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round" />
              ${ptsSPD
                .map(
                  (p) => `
                <circle cx="${toX(p.dae)}" cy="${toY(p.altura)}" r="5.5" fill="#16a34a" stroke="#ffffff" stroke-width="2.5" />
                <text x="${toX(p.dae)}" y="${toY(p.altura) - 10}" fill="#15803d" font-size="10" font-weight="800" text-anchor="middle">${p.altura} cm</text>
              `
                )
                .join('')}
            `
                : ''
            }
          </svg>
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // MODAIS E MANIPULAÇÃO DA PLANILHA E ATRIBUTOS
  // ==========================================================================
  abrirModalGerenciarColunasPlanilha() {
    const core = window.AmadeusCore;
    if (!core.requireCreate('editar colunas da planilha')) return;
    const planilha = core.db.sipa?.lavouraMilho?.planilhaCrescimento || { colunas: [] };
    const colunas = planilha.colunas || [];

    this.abrirModalGenerico(
      '📐 Gerenciar &amp; Renomear Colunas Superiores da Planilha',
      `
        <form onsubmit="AmadeusViews.salvarEstruturaColunasPlanilha(event)">
          <p style="font-size:0.83rem; color:var(--slate-600); margin-bottom:1rem;">
            Aqui o professor pode <strong>mudar os nomes das colunas de cima</strong>, adicionar novos atributos de avaliação e remover parâmetros que não queira medir:
          </p>

          <div style="font-weight:700; font-size:0.84rem; color:var(--slate-800); margin-bottom:0.5rem;">
            Colunas Atuais da Planilha:
          </div>
          <div style="max-height:240px; overflow-y:auto; border:1px solid var(--slate-200); border-radius:8px; padding:0.6rem; background:#fff; margin-bottom:1.25rem;">
            ${colunas
              .map(
                (c, idx) => `
              <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.5rem; padding-bottom:0.4rem; border-bottom:1px solid var(--slate-100);">
                <span style="width:24px; font-weight:700; color:var(--slate-400); font-size:0.75rem;">${idx + 1}.</span>
                <input type="text" name="col_label_${c.id}" class="form-control" value="${c.label}" required style="font-size:0.85rem;" placeholder="Nome da coluna..." />
                <span class="role-badge role-comum" style="font-size:0.7rem; white-space:nowrap;">${c.tipo || 'texto'}</span>
                ${
                  colunas.length > 2
                    ? `
                  <button type="button" class="btn btn-sm btn-danger" onclick="this.closest('div').remove()" title="Remover coluna">✖</button>
                `
                    : ''
                }
                <input type="hidden" name="col_id_${c.id}" value="${c.id}" />
                <input type="hidden" name="col_tipo_${c.id}" value="${c.tipo || 'text'}" />
              </div>
            `
              )
              .join('')}
          </div>

          <!-- Adicionar Nova Coluna -->
          <div style="background:var(--slate-50); border:1px dashed var(--slate-300); border-radius:8px; padding:0.85rem; margin-bottom:1.25rem;">
            <strong style="font-size:0.84rem; color:var(--slate-800);">➕ Adicionar Nova Coluna Superior:</strong>
            <div class="form-grid" style="margin-top:0.5rem;">
              <div class="form-group">
                <label>Nome do Novo Parâmetro / Coluna</label>
                <input type="text" id="nova-col-nome" class="form-control" placeholder="Ex: Área Foliar, Massa Fresca..." />
              </div>
              <div class="form-group">
                <label>Tipo de Dado</label>
                <select id="nova-col-tipo" class="form-control">
                  <option value="number">Número (Medição quantitativa)</option>
                  <option value="text">Texto (Descrição / Parâmetro)</option>
                  <option value="date">Data</option>
                  <option value="select">Seleção (Manejo/Tratamento)</option>
                </select>
              </div>
            </div>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Estrutura de Colunas</button>
          </div>
        </form>
      `
    );
  },

  salvarEstruturaColunasPlanilha(e) {
    e.preventDefault();
    const core = window.AmadeusCore;
    const form = e.target;
    if (!core.db.sipa.lavouraMilho) core.db.sipa.lavouraMilho = {};
    if (!core.db.sipa.lavouraMilho.planilhaCrescimento) {
      core.db.sipa.lavouraMilho.planilhaCrescimento = { colunas: [], linhas: [] };
    }

    const novasColunas = [];
    // Varre os inputs de colunas existentes
    const inputsLabel = form.querySelectorAll('input[name^="col_label_"]');
    inputsLabel.forEach((inp) => {
      const parent = inp.closest('div');
      if (!parent) return;
      const colId = parent.querySelector('input[name^="col_id_"]')?.value;
      const colTipo = parent.querySelector('input[name^="col_tipo_"]')?.value || 'text';
      if (colId && inp.value.trim()) {
        novasColunas.push({
          id: colId,
          label: inp.value.trim(),
          tipo: colTipo
        });
      }
    });

    // Nova coluna opcional
    const novoNome = document.getElementById('nova-col-nome')?.value.trim();
    const novoTipo = document.getElementById('nova-col-tipo')?.value || 'number';
    if (novoNome) {
      const novoId = 'col_' + Date.now();
      novasColunas.push({
        id: novoId,
        label: novoNome,
        tipo: novoTipo
      });
    }

    core.db.sipa.lavouraMilho.planilhaCrescimento.colunas = novasColunas;
    core.saveDatabase('Atualizou colunas da planilha de crescimento do milho');
    core.toast('✅ Colunas da planilha salvas com sucesso!');
    this.fecharModal();
    this.renderMainContent();
  },

  abrirModalLinhaCrescimento(idExistente = null) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('inserir medição na planilha')) return;
    const planilha = core.db.sipa?.lavouraMilho?.planilhaCrescimento || { colunas: [], linhas: [] };
    const colunas = planilha.colunas || [];
    const ex = idExistente ? (planilha.linhas || []).find((l) => l.id === idExistente) : null;

    this.abrirModalGenerico(
      ex ? '✏️ Editar Medição de Crescimento' : '➕ Nova Medição de Crescimento do Milho',
      `
        <form onsubmit="AmadeusViews.salvarLinhaCrescimento(event, '${ex ? ex.id : ''}')">
          <p style="font-size:0.83rem; color:var(--slate-600); margin-bottom:1rem;">
            Preencha os valores para cada um dos parâmetros configurados pelo professor na planilha:
          </p>

          <div class="form-grid">
            ${colunas
              .map((col) => {
                const val = ex && ex[col.id] !== undefined ? ex[col.id] : '';
                if (col.id === 'sistema' || col.tipo === 'select') {
                  const opts = col.opcoes || ['Plantio Direto (SPD)', 'Convencional (SPC)'];
                  return `
                  <div class="form-group">
                    <label>${col.label} *</label>
                    <select id="campo-col-${col.id}" class="form-control" required>
                      ${opts.map((o) => `<option value="${o}" ${val === o ? 'selected' : ''}>${o}</option>`).join('')}
                    </select>
                  </div>
                `;
                }
                if (col.tipo === 'date' || col.id === 'data') {
                  return `
                  <div class="form-group">
                    <label>${col.label} *</label>
                    <input type="date" id="campo-col-${col.id}" class="form-control" value="${val || new Date().toISOString().slice(0, 10)}" required />
                  </div>
                `;
                }
                if (col.tipo === 'number') {
                  return `
                  <div class="form-group">
                    <label>${col.label}</label>
                    <input type="number" step="any" id="campo-col-${col.id}" class="form-control" value="${val}" placeholder="0" />
                  </div>
                `;
                }
                return `
                <div class="form-group">
                  <label>${col.label}</label>
                  <input type="text" id="campo-col-${col.id}" class="form-control" value="${val}" placeholder="..." />
                </div>
              `;
              })
              .join('')}
          </div>

          <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:1.25rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Medição na Planilha</button>
          </div>
        </form>
      `
    );
  },

  salvarLinhaCrescimento(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    const planilha = core.db.sipa?.lavouraMilho?.planilhaCrescimento;
    if (!planilha) return;
    if (!Array.isArray(planilha.linhas)) planilha.linhas = [];

    const linha = {
      id: idExistente || 'row-' + Date.now()
    };

    (planilha.colunas || []).forEach((col) => {
      const el = document.getElementById('campo-col-' + col.id);
      if (el) {
        if (col.tipo === 'number') {
          linha[col.id] = el.value !== '' ? parseFloat(el.value) : 0;
        } else {
          linha[col.id] = el.value.trim();
        }
      }
    });

    if (idExistente) {
      const idx = planilha.linhas.findIndex((l) => l.id === idExistente);
      if (idx !== -1) planilha.linhas[idx] = linha;
    } else {
      planilha.linhas.push(linha);
    }

    core.saveDatabase('Salvou linha na planilha de crescimento do milho');
    core.toast('🌱 Medição registrada com sucesso na planilha!');
    this.fecharModal();
    this.renderMainContent();
  },

  excluirLinhaCrescimento(id) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('excluir medição')) return;
    if (!confirm('Deseja realmente remover esta linha de medição da planilha?')) return;
    const planilha = core.db.sipa?.lavouraMilho?.planilhaCrescimento;
    if (!planilha) return;
    planilha.linhas = (planilha.linhas || []).filter((l) => l.id !== id);
    core.saveDatabase('Excluiu linha da planilha de crescimento');
    core.toast('Linha removida da planilha.');
    this.renderMainContent();
  },

  abrirModalAtributoQualidade(idExistente = null) {
    const core = window.AmadeusCore;
    if (!core.requireCreate('gerenciar atributos')) return;
    const atributos = core.db.sipa?.lavouraMilho?.atributosQualidade || [];
    const ex = idExistente ? atributos.find((a) => a.id === idExistente) : null;
    const item = ex || {
      nome: '',
      categoria: 'produtividade',
      unidade: 'sc/ha',
      spd: 120,
      spc: 100,
      menorMelhor: false,
      descricao: ''
    };

    this.abrirModalGenerico(
      ex ? '✏️ Editar Atributo de Qualidade' : '➕ Novo Atributo de Qualidade do Milho',
      `
        <form onsubmit="AmadeusViews.salvarAtributoQualidade(event, '${ex ? ex.id : ''}')">
          <div class="form-grid">
            <div class="form-group">
              <label>Nome do Atributo / Parâmetro *</label>
              <input type="text" id="atr-nome" class="form-control" value="${item.nome}" placeholder="Ex: Clorofila Total, Massa Seca..." required />
            </div>
            <div class="form-group">
              <label>Categoria *</label>
              <select id="atr-cat" class="form-control" required>
                <option value="produtividade" ${item.categoria === 'produtividade' ? 'selected' : ''}>Produtividade &amp; Biomassa</option>
                <option value="bromatologia" ${item.categoria === 'bromatologia' ? 'selected' : ''}>Bromatologia &amp; Nutrição Animal</option>
                <option value="biometria" ${item.categoria === 'biometria' ? 'selected' : ''}>Biometria de Planta</option>
                <option value="espiga" ${item.categoria === 'espiga' ? 'selected' : ''}>Componentes de Espiga / Grão</option>
                <option value="solo_raiz" ${item.categoria === 'solo_raiz' ? 'selected' : ''}>Sistema Radicular &amp; Solo</option>
              </select>
            </div>
            <div class="form-group">
              <label>Unidade de Medida *</label>
              <input type="text" id="atr-unid" class="form-control" value="${item.unidade}" placeholder="Ex: %, sc/ha, cm, mm, t/ha" required />
            </div>
            <div class="form-group">
              <label>Valor no Plantio Direto (SPD) *</label>
              <input type="number" step="any" id="atr-spd" class="form-control" value="${item.spd}" required />
            </div>
            <div class="form-group">
              <label>Valor no Convencional (SPC) *</label>
              <input type="number" step="any" id="atr-spc" class="form-control" value="${item.spc}" required />
            </div>
            <div class="form-group">
              <label>Interpretação</label>
              <select id="atr-menor-melhor" class="form-control">
                <option value="0" ${!item.menorMelhor ? 'selected' : ''}>Maior valor é melhor (Ex: Produtividade, PB, NDT)</option>
                <option value="1" ${item.menorMelhor ? 'selected' : ''}>Menor valor é melhor (Ex: FDN, FDA, acamamento)</option>
              </select>
            </div>
          </div>

          <div class="form-group" style="margin-bottom:1.25rem;">
            <label>Descrição / Análise Agronômica</label>
            <textarea id="atr-desc" class="form-control" rows="2" placeholder="Explicação científica ou técnica do parâmetro...">${item.descricao || ''}</textarea>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">💾 Salvar Atributo</button>
          </div>
        </form>
      `
    );
  },

  salvarAtributoQualidade(e, idExistente) {
    e.preventDefault();
    const core = window.AmadeusCore;
    if (!core.db.sipa.lavouraMilho) core.db.sipa.lavouraMilho = {};
    if (!Array.isArray(core.db.sipa.lavouraMilho.atributosQualidade)) {
      core.db.sipa.lavouraMilho.atributosQualidade = [];
    }

    const novo = {
      id: idExistente || 'atr-' + Date.now(),
      nome: document.getElementById('atr-nome').value.trim(),
      categoria: document.getElementById('atr-cat').value,
      unidade: document.getElementById('atr-unid').value.trim(),
      spd: parseFloat(document.getElementById('atr-spd').value) || 0,
      spc: parseFloat(document.getElementById('atr-spc').value) || 0,
      menorMelhor: document.getElementById('atr-menor-melhor').value === '1',
      descricao: document.getElementById('atr-desc').value.trim()
    };

    if (idExistente) {
      const idx = core.db.sipa.lavouraMilho.atributosQualidade.findIndex((x) => x.id === idExistente);
      if (idx !== -1) core.db.sipa.lavouraMilho.atributosQualidade[idx] = novo;
    } else {
      core.db.sipa.lavouraMilho.atributosQualidade.push(novo);
    }

    core.saveDatabase(`Salvou atributo de qualidade do milho: ${novo.nome}`);
    core.toast('🌽 Atributo de qualidade do milho salvo com sucesso!');
    this.fecharModal();
    this.renderMainContent();
  },

  excluirAtributoQualidade(id) {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('excluir atributo de qualidade')) return;
    if (!confirm('Deseja excluir este atributo de qualidade comparativo?')) return;
    const lav = core.db.sipa?.lavouraMilho;
    if (!lav) return;
    lav.atributosQualidade = (lav.atributosQualidade || []).filter((x) => x.id !== id);
    core.saveDatabase('Excluiu atributo de qualidade');
    core.toast('Atributo removido.');
    this.renderMainContent();
  },

  exportarPlanilhaCrescimentoCsv() {
    const core = window.AmadeusCore;
    const planilha = core.db.sipa?.lavouraMilho?.planilhaCrescimento;
    if (!planilha || !Array.isArray(planilha.colunas) || planilha.colunas.length === 0) {
      core.toast('⚠️ A planilha não possui dados para exportar.', 'aviso');
      return;
    }

    const headers = planilha.colunas.map((c) => `"${c.label.replace(/"/g, '""')}"`).join(';');
    const rows = (planilha.linhas || []).map((l) =>
      planilha.colunas
        .map((c) => {
          const val = l[c.id] !== undefined && l[c.id] !== null ? String(l[c.id]) : '';
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(';')
    );

    const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planilha_crescimento_milho_sipa_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    core.toast('📥 Planilha exportada com sucesso (formato Excel / CSV)!');
  },

  restaurarPadraoPlanilhaCrescimento() {
    const core = window.AmadeusCore;
    if (!core.requireAdmin('restaurar dados padrão')) return;
    if (!confirm('Deseja restaurar as colunas e medições da planilha para o padrão inicial do experimento?')) return;

    if (!core.db.sipa.lavouraMilho) core.db.sipa.lavouraMilho = {};
    core.db.sipa.lavouraMilho.planilhaCrescimento = {
      titulo: 'Registro Biométrico e Acompanhamento de Crescimento do Milho',
      safra: '2025/2026',
      colunas: [
        { id: 'data', label: 'Data Coleta', tipo: 'date' },
        { id: 'dae', label: 'DAE (Dias)', tipo: 'number' },
        { id: 'estadio', label: 'Estádio Fenológico', tipo: 'text' },
        { id: 'sistema', label: 'Sistema de Manejo', tipo: 'select', opcoes: ['Plantio Direto (SPD)', 'Convencional (SPC)'] },
        { id: 'altura', label: 'Altura Planta (cm)', tipo: 'number' },
        { id: 'folhas', label: 'Nº Folhas Verdes', tipo: 'number' },
        { id: 'diametro', label: 'Diâm. Colmo (mm)', tipo: 'number' },
        { id: 'spad', label: 'Clorofila (SPAD)', tipo: 'number' },
        { id: 'obs', label: 'Observações do Professor', tipo: 'text' }
      ],
      linhas: [
        { id: 'row-1', data: '2026-02-15', dae: 15, estadio: 'V3', sistema: 'Plantio Direto (SPD)', altura: 28, folhas: 4, diametro: 9.5, spad: 42.5, obs: 'Excelente germinação e vigor inicial sob palhada de braquiária.' },
        { id: 'row-2', data: '2026-02-15', dae: 15, estadio: 'V3', sistema: 'Convencional (SPC)', altura: 22, folhas: 3, diametro: 7.8, spad: 37.9, obs: 'Solo descoberto, formação de crosta superficial e rápida dessecação.' },
        { id: 'row-3', data: '2026-03-02', dae: 30, estadio: 'V6', sistema: 'Plantio Direto (SPD)', altura: 82, folhas: 7, diametro: 17.2, spad: 52.0, obs: 'Adubação de cobertura aplicada. Raízes com forte penetração no perfil.' },
        { id: 'row-4', data: '2026-03-02', dae: 30, estadio: 'V5-V6', sistema: 'Convencional (SPC)', altura: 65, folhas: 6, diametro: 14.1, spad: 44.8, obs: 'Leve enrolamento foliar em horários de pico térmico.' },
        { id: 'row-5', data: '2026-03-22', dae: 50, estadio: 'V10', sistema: 'Plantio Direto (SPD)', altura: 176, folhas: 11, diametro: 23.4, spad: 57.5, obs: 'Fechamento do dossel pleno. Solo com umidade estável mesmo sem chuvas recentes.' },
        { id: 'row-6', data: '2026-03-22', dae: 50, estadio: 'V9-V10', sistema: 'Convencional (SPC)', altura: 149, folhas: 9, diametro: 18.5, spad: 48.6, obs: 'Colmo mais fino e menor área foliar fotossinteticamente ativa.' },
        { id: 'row-7', data: '2026-04-10', dae: 70, estadio: 'VT / R1', sistema: 'Plantio Direto (SPD)', altura: 242, folhas: 14, diametro: 25.0, spad: 59.8, obs: 'Pendoamento e polinização síncrona com emissão vigorosa de espigas.' },
        { id: 'row-8', data: '2026-04-10', dae: 70, estadio: 'VT / R1', sistema: 'Convencional (SPC)', altura: 210, folhas: 12, diametro: 20.1, spad: 51.2, obs: 'Pendoamento menos uniforme, menor largura de folha da espiga.' }
      ]
    };
    core.saveDatabase('Restaurou planilha de crescimento padrão');
    core.toast('Planilha restaurada para o padrão inicial.');
    this.renderMainContent();
  },

  // ==========================================================================
  // ENSAIO DE EMERGÊNCIA SIPA (FAIXAS SPD × SPC) — 5 a 7 DAE
  // ==========================================================================
  renderExperimentoEmergenciaSipa() {
    const core = window.AmadeusCore;
    if (!core.db.sipa.experimentoEmergencia) core.initExperimentoEmergencia();
    const exp = core.db.sipa.experimentoEmergencia;
    const cfg = exp.config || {};
    const parcelas = exp.parcelas || [];
    const stats = core.calcularEstatisticasExperimentoSipa();
    const canCreate = core.canCreate();

    const pctConcluido = stats.totalBlocos > 0 ? Math.round((stats.avaliadosTotal / stats.totalBlocos) * 100) : 0;

    return `
      <!-- Banner Informativo do Plantio e DAE -->
      <div class="card" style="margin-bottom:1rem; border-left:4px solid #16a34a; background:linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:0.75rem;">
          <div>
            <div style="display:inline-flex; align-items:center; gap:0.4rem; background:#dcfce7; color:#15803d; font-size:0.72rem; font-weight:800; padding:0.2rem 0.6rem; border-radius:999px; text-transform:uppercase; letter-spacing:0.04em;">
              🌱 ${cfg.safra || 'Safra 2026/2027'} · Delineamento em Faixas Divididas (Strip-Plot)
            </div>
            <h3 style="font-size:1.15rem; font-weight:800; color:#14532d; margin:0.35rem 0 0.2rem 0;">
              ${cfg.titulo || 'Ensaio de Emergência de Plântulas de Milho'}
            </h3>
            <div style="font-size:0.82rem; color:#475569; line-height:1.4;">
              Área: <strong>${cfg.gleba || 'Gleba SPD 01 (1,50 ha)'}</strong> · Cultura: <strong>${cfg.cultura || 'Milho + Braquiária'}</strong><br/>
              📅 <strong>Data do Plantio:</strong> 03/12/2026 · 🔍 <strong>Janela de Avaliação VE:</strong> 08/12 a 10/12/2026 (5 a 7 DAE)
            </div>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
            <button class="btn btn-sm btn-secondary" onclick="AmadeusViews.abrirModalConfigExperimentoSipa()" style="font-size:0.8rem;">
              ⚙️ Configurar Parcelas &amp; Blocos
            </button>
            <button class="btn btn-sm btn-primary" onclick="AmadeusViews.exportarCsvExperimentoEmergencia()" style="font-size:0.8rem;">
              📥 Exportar CSV (Estatística/R/Sisvar)
            </button>
          </div>
        </div>
      </div>

      <!-- Resumo Estatístico em Tempo Real (KPIs) -->
      <div class="kpi-grid">
        <div class="kpi-card" style="border-top:4px solid #16a34a;">
          <div class="kpi-label">Média Emergência SPD (Direto)</div>
          <div class="kpi-value" style="color:#16a34a;">
            ${stats.mediaSpd !== null ? stats.mediaSpd + '%' : '—'}
          </div>
          <div class="kpi-sub">
            ${stats.avaliadosSpd} bloco(s) avaliado(s) sob palhada
          </div>
        </div>

        <div class="kpi-card amber" style="border-top:4px solid #d97706;">
          <div class="kpi-label">Média Emergência SPC (Convencional)</div>
          <div class="kpi-value" style="color:#d97706;">
            ${stats.mediaSpc !== null ? stats.mediaSpc + '%' : '—'}
          </div>
          <div class="kpi-sub">
            ${stats.avaliadosSpc} bloco(s) avaliado(s) em solo gradado
          </div>
        </div>

        <div class="kpi-card blue" style="border-top:4px solid #0284c7;">
          <div class="kpi-label">Diferença Estande Inicial</div>
          <div class="kpi-value" style="color:${stats.diferenca >= 0 ? '#0284c7' : '#dc2626'};">
            ${stats.diferenca !== null ? (stats.diferenca >= 0 ? '+' : '') + stats.diferenca + '%' : '—'}
          </div>
          <div class="kpi-sub">
            ${stats.diferenca !== null ? (stats.diferenca >= 0 ? 'Vantagem do Plantio Direto' : 'Vantagem do Convencional') : 'Calculado após coletas'}
          </div>
        </div>

        <div class="kpi-card" style="border-top:4px solid #6366f1;">
          <div class="kpi-label">Progresso da Coleta de Campo</div>
          <div class="kpi-value" style="color:#6366f1;">${pctConcluido}%</div>
          <div class="kpi-sub">
            ${stats.avaliadosTotal} de ${stats.totalBlocos} blocos registrados
          </div>
        </div>
      </div>

      <!-- Croqui Interativo em Faixas Divididas (Strip-Plot) -->
      <div class="card" style="margin-top:1.25rem;">
        <div class="card-header" style="flex-wrap:wrap; gap:0.5rem; justify-content:space-between;">
          <div>
            <div class="card-title">📐 Croqui Experimental de Coleta por Faixas Horizontais</div>
            <div style="font-size:0.8rem; color:var(--slate-500);">
              Toque no bloco para registrar a contagem de plantas emergidas no campo (5 a 7 DAE).
            </div>
          </div>
          <div style="font-size:0.75rem; color:#64748b; background:#f1f5f9; padding:0.3rem 0.6rem; border-radius:6px;">
            Amostra padrão: <strong>${cfg.sementesPorBlocoPadrao || 20} sementes/bloco</strong>
          </div>
        </div>

        <!-- Cabeçalho Visual da Divisão Central da Gleba -->
        <div style="display:grid; grid-template-columns: 1fr 2px 1fr; gap:0.5rem; background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px 10px 0 0; padding:0.6rem 0.75rem; margin-bottom:0.5rem; align-items:center;">
          <div style="text-align:center; font-weight:800; font-size:0.85rem; color:#15803d; display:flex; align-items:center; justify-content:center; gap:0.35rem;">
            <span>🟢 LADO OESTE: PLANTIO DIRETO (SPD)</span>
            <span style="font-size:0.72rem; font-weight:600; color:#166534; background:#dcfce7; padding:0.15rem 0.45rem; border-radius:4px;">Sob Palhada</span>
          </div>
          <div style="height:100%; background:#94a3b8; width:2px;"></div>
          <div style="text-align:center; font-weight:800; font-size:0.85rem; color:#b45309; display:flex; align-items:center; justify-content:center; gap:0.35rem;">
            <span>🟤 LADO LESTE: CONVENCIONAL (SPC)</span>
            <span style="font-size:0.72rem; font-weight:600; color:#92400e; background:#fef3c7; padding:0.15rem 0.45rem; border-radius:4px;">Solo Gradado</span>
          </div>
        </div>

        <!-- Linha da Divisória Central com Placa -->
        <div style="text-align:center; margin:-0.2rem 0 0.6rem 0;">
          <span style="font-size:0.7rem; font-weight:700; color:#64748b; background:#e2e8f0; padding:0.15rem 0.6rem; border-radius:999px;">
            ⚡ Linha Divisória Central (Divisão ao meio da Gleba de 1,50 ha)
          </span>
        </div>

        <!-- Lista das Parcelas Horizontais -->
        <div style="display:flex; flex-direction:column; gap:0.85rem;">
          ${parcelas.map((p) => {
            const avalSpd = p.blocosSpd.filter(b => b.plantasEmergidas !== null);
            const avalSpc = p.blocosSpc.filter(b => b.plantasEmergidas !== null);
            const mediaSpd = avalSpd.length > 0 ? (avalSpd.reduce((s, b) => s + b.taxaEmergenciaPct, 0) / avalSpd.length).toFixed(1) : null;
            const mediaSpc = avalSpc.length > 0 ? (avalSpc.reduce((s, b) => s + b.taxaEmergenciaPct, 0) / avalSpc.length).toFixed(1) : null;

            return `
              <div style="border:1px solid #cbd5e1; border-radius:12px; background:#ffffff; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,0.05);">
                <!-- Faixa Identificadora da Parcela -->
                <div style="background:#f1f5f9; padding:0.45rem 0.85rem; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
                  <div style="font-weight:800; font-size:0.84rem; color:#1e293b; display:flex; align-items:center; gap:0.4rem;">
                    <span>📍</span>
                    <span>${p.nome}</span>
                    <span style="font-size:0.72rem; color:#64748b; font-weight:600;">(Faixa cortando Leste-Oeste)</span>
                  </div>
                  <div style="font-size:0.75rem; color:#475569; display:flex; gap:0.75rem; font-weight:700;">
                    <span>Média SPD: <strong style="color:#15803d;">${mediaSpd !== null ? mediaSpd + '%' : '—'}</strong></span>
                    <span>|</span>
                    <span>Média SPC: <strong style="color:#b45309;">${mediaSpc !== null ? mediaSpc + '%' : '—'}</strong></span>
                  </div>
                </div>

                <!-- Grid de Blocos: Lado SPD e Lado SPC -->
                <div style="display:grid; grid-template-columns: 1fr 2px 1fr; gap:0.5rem; padding:0.75rem; align-items:stretch;">
                  <!-- Lado SPD (Esquerda) -->
                  <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap:0.5rem;">
                    ${p.blocosSpd.map(b => this.renderCardBlocoExperimento(p.numero, 'SPD', b)).join('')}
                  </div>

                  <!-- Linha Divisória Vertical Central -->
                  <div style="background:repeating-linear-gradient(to bottom, #94a3b8 0, #94a3b8 6px, transparent 6px, transparent 12px); width:2px;"></div>

                  <!-- Lado SPC (Direita) -->
                  <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap:0.5rem;">
                    ${p.blocosSpc.map(b => this.renderCardBlocoExperimento(p.numero, 'SPC', b)).join('')}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  renderCardBlocoExperimento(parcelaNum, sistema, bloco) {
    const isSpd = sistema === 'SPD';
    const isAvaliado = bloco.plantasEmergidas !== null;

    if (isAvaliado) {
      return `
        <div onclick="AmadeusViews.abrirModalColetaEmergencia(${parcelaNum}, '${sistema}', ${bloco.numero})"
          style="cursor:pointer; padding:0.55rem 0.45rem; border-radius:8px; border:1.5px solid ${isSpd ? '#86efac' : '#fde68a'}; background:${isSpd ? '#f0fdf4' : '#fffbeb'}; text-align:center; transition:all 0.15s ease;"
          onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='none'">
          <div style="font-size:0.75rem; font-weight:800; color:${isSpd ? '#166534' : '#92400e'};">
            Bloco ${bloco.numero} (${sistema})
          </div>
          <div style="font-size:1.05rem; font-weight:900; color:${isSpd ? '#15803d' : '#b45309'}; margin:0.15rem 0;">
            ${bloco.plantasEmergidas} / ${bloco.sementesAvaliadas}
          </div>
          <div style="display:inline-block; font-size:0.72rem; font-weight:800; padding:0.1rem 0.4rem; border-radius:4px; background:${isSpd ? '#dcfce7' : '#fef3c7'}; color:${isSpd ? '#14532d' : '#78350f'};">
            ${bloco.taxaEmergenciaPct}% VE
          </div>
          <div style="font-size:0.65rem; color:#64748b; margin-top:0.2rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            ${bloco.dae ? bloco.dae + ' DAE' : ''} ${bloco.obs ? '· ' + bloco.obs : ''}
          </div>
        </div>
      `;
    }

    return `
      <div onclick="AmadeusViews.abrirModalColetaEmergencia(${parcelaNum}, '${sistema}', ${bloco.numero})"
        style="cursor:pointer; padding:0.55rem 0.45rem; border-radius:8px; border:1.5px dashed ${isSpd ? '#cbd5e1' : '#cbd5e1'}; background:#ffffff; text-align:center; transition:all 0.15s ease;"
        onmouseover="this.style.borderColor='${isSpd ? '#16a34a' : '#d97706'}'; this.style.background='${isSpd ? '#f0fdf4' : '#fffbeb'}'" onmouseout="this.style.borderColor='#cbd5e1'; this.style.background='#ffffff'">
        <div style="font-size:0.75rem; font-weight:700; color:#475569;">
          Bloco ${bloco.numero} (${sistema})
        </div>
        <div style="font-size:0.8rem; font-weight:800; color:${isSpd ? '#16a34a' : '#d97706'}; margin:0.35rem 0;">
          ➕ Coletar
        </div>
        <div style="font-size:0.68rem; color:#94a3b8;">
          — / ${bloco.sementesAvaliadas} sem.
        </div>
      </div>
    `;
  },

  abrirModalColetaEmergencia(parcelaNum, sistema, blocoNum) {
    const core = window.AmadeusCore;
    if (!core.db.sipa.experimentoEmergencia) core.initExperimentoEmergencia();
    const exp = core.db.sipa.experimentoEmergencia;
    const parcela = exp.parcelas.find(p => p.numero === Number(parcelaNum));
    if (!parcela) return;
    const lista = sistema === 'SPD' ? parcela.blocosSpd : parcela.blocosSpc;
    const bloco = lista.find(b => b.numero === Number(blocoNum));
    if (!bloco) return;

    const isSpd = sistema === 'SPD';
    const sementes = bloco.sementesAvaliadas || exp.config.sementesPorBlocoPadrao || 20;
    const emergidas = bloco.plantasEmergidas !== null ? bloco.plantasEmergidas : 0;
    const daeAtual = bloco.dae || 6;
    const dataLeitura = bloco.dataLeitura || new Date().toISOString().split('T')[0];

    const html = `
      <form onsubmit="AmadeusViews.salvarFormularioEmergencia(event, false, ${parcelaNum}, '${sistema}', ${blocoNum})" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="background:${isSpd ? '#f0fdf4' : '#fffbeb'}; border:1px solid ${isSpd ? '#bbf7d0' : '#fde68a'}; border-radius:10px; padding:0.65rem 0.85rem;">
          <div style="font-size:0.75rem; font-weight:800; color:${isSpd ? '#15803d' : '#92400e'}; text-transform:uppercase;">
            ${isSpd ? '🟢 Plantio Direto (SPD)' : '🟤 Plantio Convencional (SPC)'} · ${parcela.nome}
          </div>
          <div style="font-size:1.1rem; font-weight:900; color:#0f172a;">
            Amostra: Bloco 0${blocoNum} (${sistema})
          </div>
          <div style="font-size:0.75rem; color:#64748b;">
            Plantio em 03/12/2026 · Janela ideal: 5 a 7 DAE (08/12 a 10/12/2026)
          </div>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.6rem;">
          <div class="form-group">
            <label style="font-size:0.78rem; font-weight:700;">Data da Leitura *</label>
            <input type="date" id="emg-data" class="form-control" value="${dataLeitura}" required />
          </div>
          <div class="form-group">
            <label style="font-size:0.78rem; font-weight:700;">DAE (Dias Após Emergência)</label>
            <div style="display:flex; gap:0.25rem;">
              ${[5, 6, 7].map(d => `
                <button type="button" class="btn btn-sm ${daeAtual === d ? 'btn-primary' : 'btn-secondary'}"
                  style="flex:1; padding:0.35rem 0; font-size:0.78rem;" onclick="document.getElementById('emg-dae').value=${d}; this.parentElement.querySelectorAll('button').forEach(b=>b.className='btn btn-sm btn-secondary'); this.className='btn btn-sm btn-primary';">
                  ${d} DAE
                </button>
              `).join('')}
            </div>
            <input type="hidden" id="emg-dae" value="${daeAtual}" />
          </div>
        </div>

        <!-- Contador Touch Ergonômico de Plantas Emergidas -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:0.85rem; text-align:center;">
          <label style="font-size:0.82rem; font-weight:800; color:#1e293b; display:block; margin-bottom:0.4rem;">
            🌱 Plantas Emergidas com Coleóptilo Visível (VE) *
          </label>
          <div style="display:flex; align-items:center; justify-content:center; gap:0.75rem; margin:0.35rem 0;">
            <button type="button" class="btn btn-secondary" onclick="AmadeusViews.ajustarContadorEmergencia(-1)"
              style="width:48px; height:48px; font-size:1.5rem; font-weight:900; border-radius:50%; display:flex; align-items:center; justify-content:center;">
              −
            </button>
            <input type="number" id="emg-plantas" class="form-control" value="${emergidas}" min="0" max="${sementes}" required
              style="width:90px; height:48px; font-size:1.6rem; font-weight:900; text-align:center; border:2px solid ${isSpd ? '#16a34a' : '#d97706'}; border-radius:10px;"
              oninput="AmadeusViews.ajustarContadorEmergencia(0)" />
            <button type="button" class="btn btn-primary" onclick="AmadeusViews.ajustarContadorEmergencia(1)"
              style="width:48px; height:48px; font-size:1.5rem; font-weight:900; border-radius:50%; display:flex; align-items:center; justify-content:center; background:${isSpd ? '#16a34a' : '#d97706'}; border-color:${isSpd ? '#15803d' : '#b45309'};">
              +
            </button>
          </div>
          <div style="display:flex; justify-content:center; align-items:center; gap:0.5rem; margin-top:0.35rem;">
            <span style="font-size:0.78rem; color:#64748b;">De um total de:</span>
            <input type="number" id="emg-sementes" value="${sementes}" min="1" max="200"
              style="width:60px; padding:0.15rem 0.35rem; font-size:0.8rem; font-weight:700; text-align:center; border:1px solid #cbd5e1; border-radius:6px;"
              oninput="AmadeusViews.ajustarContadorEmergencia(0)" />
            <span style="font-size:0.78rem; color:#64748b;">sementes avaliadas</span>
          </div>
          <div id="emg-pct-live" style="font-size:1.2rem; font-weight:900; color:${isSpd ? '#15803d' : '#b45309'}; margin-top:0.4rem;">
            ${((emergidas / sementes) * 100).toFixed(1)}% de Emergência
          </div>
        </div>

        <!-- Tags Rápidas de Campo (1 Toque) -->
        <div class="form-group">
          <label style="font-size:0.78rem; font-weight:700;">Observação Rápida de Campo (Opcional)</label>
          <div style="display:flex; flex-wrap:wrap; gap:0.3rem; margin-bottom:0.4rem;">
            ${['Germinação uniforme', 'Palhada espessa', 'Solo úmido', 'Solo ressecado', 'Semente aparente', 'Ataque de lagarta'].map(tag => `
              <button type="button" class="btn btn-sm btn-secondary" style="font-size:0.7rem; padding:0.2rem 0.5rem;"
                onclick="AmadeusViews.adicionarTagObsEmergencia('${tag}')">
                + ${tag}
              </button>
            `).join('')}
          </div>
          <input type="text" id="emg-obs" class="form-control" placeholder="Outras notas agronômicas do bloco..." value="${bloco.obs || ''}" />
        </div>

        <div class="form-group">
          <label style="font-size:0.78rem; font-weight:700;">Responsável pela Leitura</label>
          <input type="text" id="emg-resp" class="form-control" value="${bloco.responsavel || (core.currentUser ? core.currentUser.nome : 'Aluno / Bolsista')}" required />
        </div>

        <div style="display:flex; gap:0.5rem; justify-content:flex-end; margin-top:0.5rem;">
          <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">
            Cancelar
          </button>
          <button type="submit" class="btn btn-primary" style="background:${isSpd ? '#16a34a' : '#d97706'}; border-color:${isSpd ? '#15803d' : '#b45309'};">
            💾 Salvar Bloco
          </button>
          <button type="button" class="btn btn-primary" onclick="AmadeusViews.salvarFormularioEmergencia(null, true, ${parcelaNum}, '${sistema}', ${blocoNum})"
            style="background:#0284c7; border-color:#0369a1;">
            💾 Salvar &amp; Próximo ➡️
          </button>
        </div>
      </form>
    `;

    this.abrirModalGenerico(`🌱 Coleta de Emergência — P0${parcelaNum} · Bloco 0${blocoNum}`, html);
  },

  ajustarContadorEmergencia(delta) {
    const inpP = document.getElementById('emg-plantas');
    const inpS = document.getElementById('emg-sementes');
    const lblPct = document.getElementById('emg-pct-live');
    if (!inpP || !inpS) return;

    const s = Math.max(1, parseInt(inpS.value) || 20);
    let p = Math.max(0, parseInt(inpP.value) || 0) + delta;
    if (p > s) p = s;
    if (p < 0) p = 0;
    inpP.value = p;

    if (lblPct) {
      lblPct.textContent = ((p / s) * 100).toFixed(1) + '% de Emergência';
    }
  },

  adicionarTagObsEmergencia(tag) {
    const inp = document.getElementById('emg-obs');
    if (!inp) return;
    if (inp.value.trim().length > 0) {
      if (!inp.value.includes(tag)) inp.value += ', ' + tag;
    } else {
      inp.value = tag;
    }
  },

  salvarFormularioEmergencia(e, proximo = false, parcelaNum, sistema, blocoNum) {
    if (e && e.preventDefault) e.preventDefault();
    const core = window.AmadeusCore;

    const plantasEmergidas = document.getElementById('emg-plantas')?.value;
    const sementesAvaliadas = document.getElementById('emg-sementes')?.value;
    const dataLeitura = document.getElementById('emg-data')?.value;
    const dae = document.getElementById('emg-dae')?.value;
    const obs = document.getElementById('emg-obs')?.value;
    const responsavel = document.getElementById('emg-resp')?.value;

    if (plantasEmergidas === undefined || plantasEmergidas === '') {
      core.toast('Informe o número de plantas emergidas.', 'aviso');
      return;
    }

    core.salvarBlocoEmergencia({
      parcelaNum,
      sistema,
      blocoNum,
      plantasEmergidas,
      sementesAvaliadas,
      dataLeitura,
      dae,
      obs,
      responsavel
    });

    core.toast(`✅ Bloco 0${blocoNum} (${sistema} - Parcela 0${parcelaNum}) salvo com sucesso!`, 'sucesso');
    this.fecharModal();
    this.renderMainContent();

    if (proximo) {
      // Abre o próximo bloco da sequência
      const exp = core.db.sipa.experimentoEmergencia;
      const cfg = exp.config || {};
      const maxBlocos = cfg.numBlocosPorLado || 4;
      const maxParcelas = cfg.numParcelas || 4;

      let proxBloco = blocoNum + 1;
      let proxSistema = sistema;
      let proxParcela = parcelaNum;

      if (proxBloco > maxBlocos) {
        if (sistema === 'SPD') {
          // Passa para o lado SPC da mesma parcela
          proxSistema = 'SPC';
          proxBloco = 1;
        } else {
          // Passa para a próxima parcela no SPD
          proxSistema = 'SPD';
          proxBloco = 1;
          proxParcela = parcelaNum + 1;
        }
      }

      if (proxParcela <= maxParcelas) {
        setTimeout(() => {
          this.abrirModalColetaEmergencia(proxParcela, proxSistema, proxBloco);
        }, 120);
      } else {
        core.toast('🎉 Todos os blocos de todas as parcelas foram percorridos!', 'sucesso');
      }
    }
  },

  abrirModalConfigExperimentoSipa() {
    const core = window.AmadeusCore;
    if (!core.db.sipa.experimentoEmergencia) core.initExperimentoEmergencia();
    const cfg = core.db.sipa.experimentoEmergencia.config || {};

    const html = `
      <form onsubmit="AmadeusViews.salvarConfigExperimentoSipa(event)" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="font-size:0.82rem; color:#64748b; line-height:1.4;">
          Ajuste as dimensões do ensaio experimental conforme a marcação das estacas e linhas no campo. <em>Os blocos já avaliados serão preservados.</em>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.65rem;">
          <div class="form-group">
            <label style="font-size:0.78rem; font-weight:700;">Nº de Parcelas Horizontais *</label>
            <input type="number" id="cfg-parcelas" class="form-control" value="${cfg.numParcelas || 4}" min="1" max="10" required />
            <small style="font-size:0.7rem; color:#64748b;">Faixas que cortam SPD e SPC</small>
          </div>
          <div class="form-group">
            <label style="font-size:0.78rem; font-weight:700;">Nº de Blocos por Lado *</label>
            <input type="number" id="cfg-blocos" class="form-control" value="${cfg.numBlocosPorLado || 4}" min="1" max="10" required />
            <small style="font-size:0.7rem; color:#64748b;">Repetições dentro de cada sistema</small>
          </div>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.65rem;">
          <div class="form-group">
            <label style="font-size:0.78rem; font-weight:700;">Sementes por Amostra / Bloco *</label>
            <input type="number" id="cfg-sementes" class="form-control" value="${cfg.sementesPorBlocoPadrao || 20}" min="5" max="200" required />
            <small style="font-size:0.7rem; color:#64748b;">Padrão: 20 sementes avaliadas</small>
          </div>
          <div class="form-group">
            <label style="font-size:0.78rem; font-weight:700;">Data do Plantio *</label>
            <input type="date" id="cfg-data-plantio" class="form-control" value="${cfg.dataPlantio || '2026-12-03'}" required />
            <small style="font-size:0.7rem; color:#64748b;">Quinta-feira (03/12/2026)</small>
          </div>
        </div>

        <div class="form-group">
          <label style="font-size:0.78rem; font-weight:700;">Local e Gleba Experimental</label>
          <input type="text" id="cfg-gleba" class="form-control" value="${cfg.gleba || 'Gleba SPD 01 (1,50 ha) · Campus IF Baiano'}" />
        </div>

        <div style="display:flex; gap:0.5rem; justify-content:flex-end; margin-top:0.5rem;">
          <button type="button" class="btn btn-secondary" onclick="AmadeusViews.fecharModal()">
            Cancelar
          </button>
          <button type="submit" class="btn btn-primary">
            💾 Salvar Configuração
          </button>
        </div>
      </form>
    `;

    this.abrirModalGenerico('⚙️ Configurar Parcelas e Blocos do Ensaio', html);
  },

  salvarConfigExperimentoSipa(e) {
    if (e && e.preventDefault) e.preventDefault();
    const core = window.AmadeusCore;
    const nP = parseInt(document.getElementById('cfg-parcelas')?.value) || 4;
    const nB = parseInt(document.getElementById('cfg-blocos')?.value) || 4;
    const sem = parseInt(document.getElementById('cfg-sementes')?.value) || 20;
    const dataP = document.getElementById('cfg-data-plantio')?.value || '2026-12-03';
    const gleba = document.getElementById('cfg-gleba')?.value || 'Gleba SPD 01 (1,50 ha) · Campus IF Baiano';

    core.reconfigurarExperimentoEmergencia(nP, nB, sem, dataP);
    if (core.db.sipa.experimentoEmergencia?.config) {
      core.db.sipa.experimentoEmergencia.config.gleba = gleba;
      core.saveDatabase('Atualização de dados da gleba SIPA');
    }

    core.toast(`⚙️ Experimento reconfigurado: ${nP} parcelas × ${nB} blocos por sistema!`, 'sucesso');
    this.fecharModal();
    this.renderMainContent();
  },

  exportarCsvExperimentoEmergencia() {
    const core = window.AmadeusCore;
    if (!core.db.sipa.experimentoEmergencia) core.initExperimentoEmergencia();
    const exp = core.db.sipa.experimentoEmergencia;
    const parcelas = exp.parcelas || [];

    let csv = '\uFEFF'; // BOM para Excel abrir acentos em UTF-8
    csv += 'Parcela;Sistema;Bloco;DAE;Data_Leitura;Sementes_Avaliadas;Plantas_Emergidas;Taxa_Emergencia_Pct;Responsavel;Observacoes\r\n';

    parcelas.forEach(p => {
      p.blocosSpd.forEach(b => {
        csv += `"${p.nome}";"SPD";"${b.numero}";"${b.dae || ''}";"${b.dataLeitura || ''}";"${b.sementesAvaliadas || ''}";"${b.plantasEmergidas !== null ? b.plantasEmergidas : ''}";"${b.taxaEmergenciaPct !== null ? b.taxaEmergenciaPct : ''}";"${b.responsavel || ''}";"${b.obs || ''}"\r\n`;
      });
      p.blocosSpc.forEach(b => {
        csv += `"${p.nome}";"SPC";"${b.numero}";"${b.dae || ''}";"${b.dataLeitura || ''}";"${b.sementesAvaliadas || ''}";"${b.plantasEmergidas !== null ? b.plantasEmergidas : ''}";"${b.taxaEmergenciaPct !== null ? b.taxaEmergenciaPct : ''}";"${b.responsavel || ''}";"${b.obs || ''}"\r\n`;
      });
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ensaio_emergencia_sipa_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    core.toast('📥 Planilha de dados experimentais baixada com sucesso (.csv)!');
  },

  // ==========================================================================
  // Utilitários de Modal
  // ==========================================================================
  abrirModalGenerico(titulo, htmlCorpo, customClass = '') {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) AmadeusViews.fecharModal()">
        <div class="modal-card ${customClass}">
          <div class="modal-header-clean">
            <div style="width:32px; height:32px;"></div>
            <h3 class="modal-header-title">${titulo}</h3>
            <button class="modal-close-btn" onclick="AmadeusViews.fecharModal()" title="Fechar janela">✕</button>
          </div>
          <div>${htmlCorpo}</div>
        </div>
      </div>
    `;
  },

  fecharModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }
};

window.AmadeusViews = AmadeusViews;
