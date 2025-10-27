"use strict";
document.addEventListener('DOMContentLoaded', () => {
    // Fade-in inicial da página
    window.addEventListener('load', () => { document.body.classList.add('loaded'); });

    // Função para controlar a navegação (menu mobile, botões flutuantes)
    const initNavigation = () => {
        const mobileMenuButton = document.getElementById('mobile-menu-button');
        const mobileMenu = document.getElementById('mobile-menu');
        const backToTopButton = document.getElementById('back-to-top');
        const whatsappButton = document.getElementById('whatsapp-button');
        const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
        
        const toggleMobileMenu = () => {
            if (mobileMenu) {
                const isHidden = mobileMenu.classList.toggle('hidden');
                if (mobileMenuButton) {
                    mobileMenuButton.setAttribute('aria-expanded', !isHidden);
                }
            }
        };

        if (mobileMenuButton) {
            mobileMenuButton.addEventListener('click', toggleMobileMenu);
        }
        
        mobileNavLinks.forEach(link => link.addEventListener('click', () => {
            if (mobileMenu) mobileMenu.classList.add('hidden');
            if (mobileMenuButton) mobileMenuButton.setAttribute('aria-expanded', 'false');
        }));

        window.addEventListener('scroll', () => {
            const show = window.scrollY > 200;
            [backToTopButton, whatsappButton].forEach(btn => {
                if (btn) {
                    btn.classList.toggle('opacity-0', !show);
                    btn.classList.toggle('translate-y-4', !show);
                }
            });
        }, { passive: true });
    };

    // Função para controlar animações de fade-in ao rolar a página
    const initAnimations = () => {
        const animationObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.animated-element').forEach(el => animationObserver.observe(el));

        // Observador para marcar link do menu como ativo
        const navObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const sectionId = entry.target.dataset.section;
                    document.querySelectorAll('a[data-navlink]').forEach(navLink => {
                        navLink.classList.toggle('nav-active', navLink.dataset.navlink === sectionId);
                    });
                }
            });
        }, { rootMargin: '-40% 0px -60% 0px' });
        document.querySelectorAll('section[data-section]').forEach(section => navObserver.observe(section));
    };

    // Função para carregar o mapa do rodapé apenas quando visível (Lazy Loading)
    const lazyLoadMap = () => {
        const mapIframe = document.getElementById('map-iframe-footer');
        if (!mapIframe) return;

        const mapObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    mapIframe.src = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.965826961448!2d-46.9215506883201!3d-23.56942736166258!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94cf012c40337651%3A0xe3a817d23d8c1143!2sR.%20das%20Jaboticabeiras%2C%20235%20-%20Jardim%20da%20Gloria%2C%20Cotia%20-%20SP%2C%2006711-520!5e0!3m2!1spt-BR!2sbr!4v1729864535084!5m2!1spt-BR!2sbr";
                    
                    // ★ MAPA SEM FILTRO PARA TEMA DIA ★
                    mapIframe.style.filter = "none";
                    observer.unobserve(mapIframe);
                }
            });
        }, { rootMargin: '200px' });
        mapObserver.observe(mapIframe);
    };

    // Função para controlar toda a lógica do formulário de contato
    const initContactForm = () => {
        const form = document.getElementById('contact-form');
        if (!form) return;

        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');
        const submitButton = document.getElementById('submit-button');
        const fileUpload = document.getElementById('file-upload');
        const fileNameDisplay = document.getElementById('file-name-display');
        const formReplyTo = document.getElementById('form-replyto'); // Input oculto para o Formspree

        const fields = {
            name: { el: nameInput, min: 2, msg: 'Nome muito curto.' },
            email: { el: emailInput, regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'E-mail inválido.' },
            message: { el: messageInput, min: 10, msg: 'Mensagem muito curta.' }
        };
        
        const isFormComplete = () => {
            return Object.keys(fields).every(fieldKey => {
                const field = fields[fieldKey];
                if (!field.el) return true;
                const value = field.el.value.trim();
                if (value === '') return false;
                if (field.min && value.length < field.min) return false;
                if (field.regex && !field.regex.test(value)) return false;
                return true;
            });
        };

        const liveValidateField = (fieldKey) => {
            const field = fields[fieldKey];
            if (!field.el) return;
            const errorEl = document.getElementById(`${fieldKey}-error`);
            const value = field.el.value.trim();

            if (!errorEl) return;
            if (value === '') {
                errorEl.textContent = '';
                field.el.classList.remove('form-input-error');
                return;
            }

            let isValid = true;
            if (field.min && value.length < field.min) isValid = false;
            else if (field.regex && !field.regex.test(value)) isValid = false;
            
            errorEl.textContent = isValid ? '' : field.msg;
            field.el.classList.toggle('form-input-error', !isValid);

            // Atualiza o campo _replyto para o Formspree
            if (fieldKey === 'email' && isValid && formReplyTo) {
                formReplyTo.value = value;
            }
        };

        const handleValidation = (e) => {
            const fieldKey = e.target.id;
            if (fields[fieldKey]) {
                liveValidateField(fieldKey);
                if (submitButton) {
                    submitButton.disabled = !isFormComplete();
                }
            }
        };

        Object.keys(fields).forEach(key => {
            if (fields[key].el) {
                fields[key].el.addEventListener('input', handleValidation);
                fields[key].el.addEventListener('change', handleValidation); 
            }
        });
        
        if (fileUpload) {
            fileUpload.addEventListener('change', (e) => {
                const file = e.target.files[0];
                const MAX_SIZE_MB = 5;
                const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

                if (!file) {
                    if(fileNameDisplay) fileNameDisplay.textContent = '';
                    return;
                }

                if (file.size > MAX_SIZE_BYTES) {
                    if(fileNameDisplay) {
                        fileNameDisplay.textContent = `Arquivo muito grande (Máx ${MAX_SIZE_MB}MB).`;
                        fileNameDisplay.style.color = 'var(--color-border-error)';
                    }
                    fileUpload.value = ''; 
                } else {
                    if(fileNameDisplay) {
                        fileNameDisplay.style.color = 'var(--color-text-secondary)'; 
                        fileNameDisplay.textContent = file.name.length > 30 ? 
                            `${file.name.substring(0, 27)}...` : 
                            file.name;
                    }
                }
            });
        }

        // Bloco 'submit' removido.
        // A validação ao vivo (acima) habilita/desabilita o botão de envio.
        // Quando o botão for clicado (e estiver habilitado), o formulário fará um POST
        // padrão do navegador para o 'action' do Formspree.
    };

    // Função para CTAs contextuais (igual à anterior)
    const initContextualCTAs = () => {
        const contextualButtons = document.querySelectorAll('.cta-contextual');
        const contactSection = document.getElementById('contato');
        const messageInput = document.getElementById('message');

        if (!contextualButtons.length || !contactSection || !messageInput) return;

        contextualButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const message = button.dataset.message;
                if (message) {
                    messageInput.value = message;
                    messageInput.dispatchEvent(new Event('input', { bubbles: true }));
                }
                contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                messageInput.focus();
            });
        });
    };

    // Inicializa a funcionalidade das abas (igual à anterior)
    const initTabs = () => {
        const tabContainer = document.querySelector('#solucoes');
        if (!tabContainer) return;

        const tabButtons = tabContainer.querySelectorAll('.tab-button');
        const tabContentWrapper = document.getElementById('tab-content-wrapper');

        if (!tabButtons.length || !tabContentWrapper) return;

        if (tabButtons.length > 0) {
            tabButtons[0].classList.add('active');
            tabButtons[0].setAttribute('aria-selected', 'true');
        }

        tabButtons.forEach((button, index) => {
            button.addEventListener('click', () => {
                tabContentWrapper.style.transform = `translateX(-${index * 100}%)`;

                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                tabButtons.forEach(btn => btn.setAttribute('aria-selected', 'false'));
                button.setAttribute('aria-selected', 'true');
            });
        });
    };

    // Atualiza o ano no rodapé (igual à anterior)
    const updateYear = () => {
        const yearSpan = document.getElementById('current-year');
        if (yearSpan) yearSpan.textContent = new Date().getFullYear();
    };

    // --- INICIALIZAÇÃO DE TODOS OS MÓdulos ---
    initNavigation();
    initAnimations();
    lazyLoadMap();
    initContactForm();
    initContextualCTAs(); 
    initTabs();
    updateYear();
});
