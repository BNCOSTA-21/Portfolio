/**
 * Portfólio Bruno Costa - Script Principal de Interatividade e Animações
 * 
 * Estrutura e Funcionalidades:
 * 1. SIDEBAR / MENU SANDUÍCHE: Controle do menu de navegação em telas mobile.
 * 2. ANIMAÇÃO DE TEXTOS E REVELAÇÃO DO SCROLL (GSAP + ScrollTrigger): Entrada rápida, suave e performática.
 * 3. ANIMAÇÃO DOS BLOCOS, CARDS E MOCKUP DE CELULAR (Motion.dev): Transição própria de entrada e microinteração de hover.
 * 4. MECANISMO DE SEGURANÇA (GARANTIA DE VISIBILIDADE): Previne elementos ocultos ou telas pretas no mobile.
 * 5. TRATAMENTO DE IFRAMES E PREVIEW LIVE: Esconde o loader quando o site carrega ao vivo e exibe fallback elegante somente em bloqueio real.
 * 6. NAVEGAÇÃO SUAVE (SMOOTH SCROLL): Rolagem precisa considerando o cabeçalho fixo.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. SIDEBAR / MENU SANDUÍCHE MOBILE
       ========================================================================== */
    // Seleção dos elementos do menu
    const sidebar = document.getElementById('sidebar');
    const openBtn = document.getElementById('openSidebar');
    const closeBtn = document.getElementById('closeSidebar');
    const navItems = document.querySelectorAll('.nav-item');

    // Função centralizadora para abrir ou fechar o menu
    const toggleMenu = (action) => {
        if (action === 'open') {
            sidebar.classList.add('active');
            document.body.style.overflow = 'hidden'; // Evita scroll do fundo com menu aberto
        } else {
            sidebar.classList.remove('active');
            document.body.style.overflow = ''; // Restaura o scroll normal da página
        }
    };

    // Listeners de clique para abrir e fechar a barra lateral
    if (openBtn) openBtn.addEventListener('click', () => toggleMenu('open'));
    if (closeBtn) closeBtn.addEventListener('click', () => toggleMenu('close'));

    // Fecha o menu automaticamente ao clicar em qualquer item de navegação
    navItems.forEach(item => {
        item.addEventListener('click', () => toggleMenu('close'));
    });

    // Fecha o menu se o usuário clicar fora da sidebar em telas menores
    document.addEventListener('click', (e) => {
        if (sidebar && sidebar.classList.contains('active')) {
            if (!sidebar.contains(e.target) && !openBtn.contains(e.target)) {
                toggleMenu('close');
            }
        }
    });

    /* ==========================================================================
       2. ANIMAÇÃO DOS TEXTOS E REVELAÇÕES NO SCROLL COM GSAP + SCROLLTRIGGER
       ========================================================================== */
    // Verifica a disponibilidade das bibliotecas GSAP e ScrollTrigger no escopo global
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        
        // Registro do plugin ScrollTrigger no GSAP
        gsap.registerPlugin(ScrollTrigger);

        // ETAPA 2A: Animação imediata da seção Hero (Apresentação na 1ª dobra)
        gsap.from('.hero-badge, .hero-name, .hero-role, .hero-bio, .hero-actions', {
            opacity: 0,
            y: 35,
            duration: 0.6,
            stagger: 0.08, // Sequência elegante com delay curto de 0.08s entre elementos
            ease: 'power2.out'
        });

        // ETAPA 2B: Títulos e Subtítulos de Seções
        const sectionTitles = document.querySelectorAll('.section-title, .section-subtitle');
        sectionTitles.forEach(title => {
            gsap.from(title, {
                opacity: 0,
                y: 30,
                duration: 0.5,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: title,
                    start: 'top 85%', // Dispara quando o topo do título estiver a 85% da viewport
                    once: true       // Executa apenas uma vez para manter a performance alta
                }
            });
        });

        // ETAPA 2C: Itens da Linha do Tempo (Experiências e Formação)
        const timelineItems = document.querySelectorAll('.timeline-item');
        timelineItems.forEach(item => {
            gsap.from(item, {
                opacity: 0,
                y: 35,
                duration: 0.6,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: item,
                    start: 'top 85%',
                    once: true
                }
            });
        });

    } else {
        console.warn('GSAP ou ScrollTrigger não detectado. Aplicando exibição padrão imediata.');
    }

    /* ==========================================================================
       3. ANIMAÇÃO DOS BLOCOS, CARDS E MOCKUPS COM MOTION.DEV
       ========================================================================== */
    if (typeof Motion !== 'undefined' || typeof window.motion !== 'undefined') {
        const motionObj = typeof Motion !== 'undefined' ? Motion : window.motion;
        const { inView, animate } = motionObj;

        // Seleção de todos os cards e mockups de celular
        const cards = document.querySelectorAll('.glass-card, .project-glass, .comp-category, .cyber-box');
        const phoneFrames = document.querySelectorAll('.smartphone-frame');

        // ETAPA 3A: Entrada em Viewport via Motion.dev
        cards.forEach(card => {
            if (inView) {
                inView(card, () => {
                    animate(
                        card,
                        { opacity: [0, 1], y: [25, 0], scale: [0.97, 1] },
                        { duration: 0.5, easing: 'ease-out' }
                    );
                }, { amount: 0.15 });
            }
        });

        phoneFrames.forEach(frame => {
            if (inView) {
                inView(frame, () => {
                    animate(
                        frame,
                        { opacity: [0, 1], y: [35, 0], scale: [0.96, 1] },
                        { duration: 0.6, easing: 'ease-out' }
                    );
                }, { amount: 0.15 });
            }
        });

        // ETAPA 3B: Microinterações de Hover no Desktop via Motion.dev
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            cards.forEach(card => {
                card.addEventListener('mouseenter', () => {
                    animate(card, { scale: 1.02, y: -4 }, { duration: 0.25, easing: 'ease-out' });
                });
                card.addEventListener('mouseleave', () => {
                    animate(card, { scale: 1, y: 0 }, { duration: 0.25, easing: 'ease-out' });
                });
            });
        }

    } else {
        console.warn('Motion.dev não detectado. Os blocos utilizarão layout responsivo nativo.');
    }

    /* ==========================================================================
       4. MECANISMO DE SEGURANÇA E GARANTIA DE VISIBILIDADE (FALLBACK ANTI-TELA PRETA)
       ========================================================================== */
    // Esta função garante que nenhum elemento fique preso em opacity: 0 por falha das animações.
    // É executada em dois momentos:
    //   - 1.5s após DOMContentLoaded: captura elementos que já estão visíveis no viewport
    //   - 4s após DOMContentLoaded: captura todos os elementos restantes (garantia total)
    const ensureContentVisibility = (forceAll = false) => {
        const allSections = document.querySelectorAll('section, .glass-card, .project-glass, .hero, .timeline-item');
        allSections.forEach(el => {
            const computedOpacity = window.getComputedStyle(el).opacity;
            if (computedOpacity === '0') {
                // Verifica se o elemento está dentro ou próximo do viewport (ou forçar todos)
                const rect = el.getBoundingClientRect();
                const isNearViewport = rect.top < window.innerHeight * 1.5; // 150% da viewport
                if (forceAll || isNearViewport) {
                    el.style.opacity = '1';
                    el.style.transform = 'none';
                    el.classList.add('active');
                }
            }
        });
    };

    // 1ª passagem: 1.5s após o carregamento — captura elementos no viewport imediato
    setTimeout(() => ensureContentVisibility(false), 1500);
    // 2ª passagem: 4s como garantia total — reseta qualquer elemento restante invisível
    setTimeout(() => ensureContentVisibility(true), 4000);
    window.addEventListener('load', () => ensureContentVisibility(false));

    /* ==========================================================================
       5. TRATAMENTO DE IFRAMES E PREVIEW LIVE DOS PROJETOS
       ========================================================================== */
    // Gerencia o carregamento ao vivo dos previews no celular e exibe fallback somente em erro real
    document.querySelectorAll('.smartphone-frame iframe').forEach(iframe => {
        const frame = iframe.closest('.smartphone-frame');
        if (!frame) return;

        const loader = frame.querySelector('.smartphone-loader');
        let loadHandled = false; // Evita dupla execução dos handlers

        // Função para ocultar o spinner assim que o site carrega ao vivo
        const hideLoader = () => {
            if (loader && !loader.classList.contains('hidden')) {
                loader.classList.add('hidden');
            }
            loadHandled = true;
        };

        // Evento de carregamento com sucesso
        iframe.addEventListener('load', () => {
            if (loadHandled) return;

            try {
                // Tenta acessar o location. Para sites externos (cross-origin), isso lança SecurityError.
                // SecurityError = site externo rodando normalmente → esconder loader.
                // 'about:blank' = iframe vazio ou bloqueado → exibir fallback.
                const href = iframe.contentWindow && iframe.contentWindow.location.href;
                if (href === 'about:blank' || href === '') {
                    // Iframe carregou vazio — pode indicar bloqueio por X-Frame-Options
                    hideLoader();
                    showIframeFallback(frame, iframe);
                } else {
                    // Href acessível → é uma página local (astro-preview.html)
                    hideLoader();
                }
            } catch (e) {
                // SecurityError de cross-origin = site externo carregado com sucesso no iframe!
                hideLoader();
            }
        });

        // Evento de erro explícito de rede (ex: DNS falhou, timeout de rede)
        iframe.addEventListener('error', () => {
            if (loadHandled) return;
            hideLoader();
            showIframeFallback(frame, iframe);
        });

        // Timeout de segurança: se após 12 segundos o loader ainda estiver visível,
        // significa que o iframe nunca disparou o evento load (bloqueado por X-Frame-Options
        // antes de carregar, ou falha silenciosa). Exibe o fallback elegante.
        setTimeout(() => {
            if (!loadHandled) {
                hideLoader();
                showIframeFallback(frame, iframe);
            }
        }, 12000);
    });

    // Função que constrói o fallback elegante somente quando a exibição em iframe é realmente bloqueada
    function showIframeFallback(frame, iframe) {
        if (frame.querySelector('.iframe-fallback')) return; // Evita duplicidade

        const src = iframe.getAttribute('data-project-url') || iframe.getAttribute('src') || '#';
        const previewImg = iframe.getAttribute('data-preview-img'); // Imagem estática opcional
        const loader = frame.querySelector('.smartphone-loader');
        if (loader) loader.classList.add('hidden');
        if (iframe) iframe.style.display = 'none';

        const fallback = document.createElement('div');
        fallback.className = 'iframe-fallback';

        if (previewImg) {
            // FALLBACK PREMIUM: Exibe screenshot estática do projeto com overlay elegante
            fallback.innerHTML = `
                <div class="iframe-preview-static">
                    <img src="${previewImg}" alt="Preview do Projeto" />
                    <div class="iframe-preview-overlay">
                        <a href="${src}" target="_blank" rel="noopener" class="iframe-live-btn">
                            <i class="fas fa-external-link-alt"></i>
                            Abrir ao vivo
                        </a>
                    </div>
                </div>
            `;
        } else {
            // FALLBACK SIMPLES: Mensagem com link para o site
            fallback.innerHTML = `
                <div class="iframe-fallback-inner">
                    <i class="fas fa-external-link-alt"></i>
                    <p>Não foi possível visualizar este projeto aqui.</p>
                    <span>Abra o projeto em uma nova aba para visualizar o conteúdo completo.</span>
                    <a href="${src}" target="_blank" rel="noopener">
                        Abrir o site direto <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            `;
        }
        frame.appendChild(fallback);
    }

    /* ==========================================================================
       6. ROLAGEM SUAVE (SMOOTH SCROLL) COM OFFSET DO CABEÇALHO FIXO
       ========================================================================== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 80; // Desconto da altura da top-bar fixa
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

});
