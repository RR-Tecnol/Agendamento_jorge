// JavaScript Avançado para Greens Agendamento Pro

jQuery(document).ready(function($) {
    'use strict';
    
    // Variáveis globais
    let etapaAtual = 1;
    let dadosFormulario = {};
    let horariosDisponiveis = [];
    
    // Inicialização
    init();
    
    function init() {
        configurarMascaras();
        configurarValidacoes();
        configurarEventos();
        carregarHorarios();
        configurarCalendario();
    }
    
    // Configurar máscaras de input
    function configurarMascaras() {
        // Máscara para telefone
        $('#greens-telefone').on('input', function() {
            let valor = this.value.replace(/\D/g, '');
            valor = valor.replace(/^(\d{2})(\d)/g, '($1) $2');
            valor = valor.replace(/(\d)(\d{4})$/, '$1-$2');
            this.value = valor;
        });
        
        // Validação de email em tempo real
        $('#greens-email').on('blur', function() {
            const email = $(this).val();
            if (email && !isValidEmail(email)) {
                mostrarErro('Email inválido');
                $(this).addClass('erro');
            } else {
                $(this).removeClass('erro');
            }
        });
    }
    
    // Configurar validações
    function configurarValidacoes() {
        // Validação de nome
        $('#greens-nome').on('input', function() {
            const nome = $(this).val().trim();
            if (nome.length < 3) {
                $(this).addClass('erro');
            } else {
                $(this).removeClass('erro');
            }
        });
        
        // Validação de telefone
        $('#greens-telefone').on('blur', function() {
            const telefone = $(this).val().replace(/\D/g, '');
            if (telefone.length < 10) {
                mostrarErro('Telefone deve ter pelo menos 10 dígitos');
                $(this).addClass('erro');
            } else {
                $(this).removeClass('erro');
            }
        });
    }
    
    // Configurar eventos
    function configurarEventos() {
        // Mudança de data
        $('#greens-data').on('change', function() {
            const dataSelecionada = $(this).val();
            if (dataSelecionada) {
                carregarHorariosData(dataSelecionada);
            }
        });
           // Seleção de horário
        $(document).on('click', '.horario-slot.disponivel', function() {
            $('.horario-slot').removeClass('selected');
            $(this).addClass('selected');
            $('#greens-horario').val($(this).data('horario'));
            
            // Animação de confirmação
            $(this).addClass('pulse');
            setTimeout(() => {
                $(this).removeClass('pulse');
            }, 600);
            
            // Habilitar botão próxima etapa
            validarEtapa1();
        });
        
        // Máscaras e validações em tempo real
        $('#greens-telefone').on('input', function() {
            let valor = $(this).val().replace(/\D/g, '');
            
            // Aplicar máscara
            if (valor.length <= 10) {
                valor = valor.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
            } else {
                valor = valor.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
            }
            
            $(this).val(valor);
        });
        
        // Validação em tempo real do nome
        $('#greens-nome').on('blur', function() {
            const nome = $(this).val().trim();
            if (nome && !validarNomeCompleto(nome)) {
                $(this).addClass('error');
                mostrarErro('Digite seu nome completo (pelo menos nome e sobrenome)');
            } else {
                $(this).removeClass('error');
            }
        });
        
        // Validação em tempo real do email
        $('#greens-email').on('blur', function() {
            const email = $(this).val().trim();
            if (email && !validarEmail(email)) {
                $(this).addClass('error');
                mostrarErro('Digite um email válido');
            } else {
                $(this).removeClass('error');
            }
        });
        
        // Validação em tempo real do telefone
        $('#greens-telefone').on('blur', function() {
            const telefone = $(this).val().trim();
            if (telefone && !validarTelefone(telefone)) {
                $(this).addClass('error');
                mostrarErro('Digite um telefone válido');
            } else {
                $(this).removeClass('error');
            }
        });
        
        // Submit do formulário
        $('#greens-form-pro').on('submit', function(e) {
            e.preventDefault();
            if (validarFormulario()) {
                enviarAgendamento();
            }
        });
        
        // Teclas de navegação
        $(document).on('keydown', function(e) {
            if (e.key === 'Enter' && !$(e.target).is('textarea')) {
                e.preventDefault();
                if (etapaAtual < 3) {
                    proximaEtapa(etapaAtual + 1);
                } else {
                    $('#greens-form-pro').submit();
                }
            }
        });
    }
    
    // Configurar calendário
    function configurarCalendario() {
        const hoje = new Date();
        const maxData = new Date();
        maxData.setMonth(maxData.getMonth() + 3); // 3 meses no futuro
        
        $('#greens-data').attr('min', hoje.toISOString().split('T')[0]);
        $('#greens-data').attr('max', maxData.toISOString().split('T')[0]);
        
        // Desabilitar fins de semana
        $('#greens-data').on('input', function() {
            const data = new Date($(this).val());
            const diaSemana = data.getDay();
            
            if (diaSemana === 0 || diaSemana === 6) {
                mostrarErro('Agendamentos apenas em dias úteis (segunda a sexta)');
                $(this).val('');
                return;
            }
        });
    }
    
    // Carregar horários disponíveis
    function carregarHorarios() {
        horariosDisponiveis = [
            '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
            '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
            '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
            '17:00', '17:30', '18:00'
        ];
    }
    
    // Carregar horários para data específica
    function carregarHorariosData(data) {
        $('#greens-horarios').html('<div class="loading-horarios">🔄 Carregando horários disponíveis...</div>');
        
        // Consulta AJAX para verificar horários ocupados
        $.ajax({
            url: greens_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'greens_verificar_horarios',
                data: data,
                nonce: greens_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    const horariosOcupados = response.data.ocupados || [];
                    
                    // Log para debug
                    console.log('Greens Debug - Horários ocupados:', horariosOcupados);
                    console.log('Greens Debug - Info:', response.data.debug);
                    
                    let horariosHtml = '';
                    
                    horariosDisponiveis.forEach(horario => {
                        const ocupado = horariosOcupados.includes(horario);
                        const classe = ocupado ? 'horario-slot ocupado' : 'horario-slot disponivel';
                        const titulo = ocupado ? 'Horário ocupado' : 'Clique para selecionar';
                        const icone = ocupado ? '❌' : '✅';
                        
                        horariosHtml += `
                            <div class="${classe}" data-horario="${horario}" title="${titulo}">
                                <span class="horario-icone">${icone}</span>
                                <span class="horario-texto">${horario}</span>
                                <small class="horario-status">${ocupado ? 'Ocupado' : 'Disponível'}</small>
                            </div>
                        `;
                    });
                    
                    $('#greens-horarios').html(horariosHtml);
                    
                    // Animação de entrada
                    $('.horario-slot').each(function(index) {
                        $(this).css('animation-delay', (index * 0.1) + 's');
                        $(this).addClass('slide-in');
                    });
                    
                    // Mostrar informações de debug se necessário
                    if (response.data.debug && response.data.debug.total_ocupados > 0) {
                        console.log(`Greens: ${response.data.debug.total_ocupados} horários ocupados encontrados para ${data}`);
                    }
                    
                } else {
                    $('#greens-horarios').html('<div class="error-horarios">❌ Erro ao carregar horários: ' + response.data + '</div>');
                }
            },
            error: function() {
                $('#greens-horarios').html('<div class="error-horarios">❌ Erro de conexão. Tente novamente.</div>');
            }
        });
    }
    
    // Navegação entre etapas
    window.proximaEtapa = function(etapa) {
        if (!validarEtapaAtual()) {
            return;
        }
        
        salvarDadosEtapa();
        mostrarEtapa(etapa);
        
        if (etapa === 3) {
            preencherResumo();
        }
    };
    
    window.etapaAnterior = function(etapa) {
        mostrarEtapa(etapa);
    };
    
    function mostrarEtapa(etapa) {
        // Atualizar barra de progresso
        $('.greens-step').removeClass('active completed');
        
        for (let i = 1; i < etapa; i++) {
            $(`.greens-step[data-step="${i}"]`).addClass('completed');
        }
        $(`.greens-step[data-step="${etapa}"]`).addClass('active');
        
        // Mostrar etapa
        $('.greens-etapa').removeClass('active');
        $(`.greens-etapa[data-etapa="${etapa}"]`).addClass('active');
        
        etapaAtual = etapa;
        
        // Scroll para o topo
        $('.greens-container-pro')[0].scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }
    
    function validarEtapaAtual() {
        switch (etapaAtual) {
            case 1:
                if (!$('#greens-data').val()) {
                    mostrarErro('Selecione uma data');
                    return false;
                }
                if (!$('#greens-horario').val()) {
                    mostrarErro('Selecione um horário');
                    return false;
                }
                break;
                
            case 2:
                const nome = $('#greens-nome').val().trim();
                if (!nome) {
                    mostrarErro('Nome é obrigatório');
                    $('#greens-nome').focus();
                    return false;
                }
                if (!validarNomeCompleto(nome)) {
                    mostrarErro('Digite seu nome completo (pelo menos nome e sobrenome)');
                    $('#greens-nome').focus();
                    return false;
                }
                
                const email = $('#greens-email').val().trim();
                if (!email) {
                    mostrarErro('Email é obrigatório');
                    $('#greens-email').focus();
                    return false;
                }
                if (!validarEmail(email)) {
                    mostrarErro('Digite um email válido (ex: seunome@email.com)');
                    $('#greens-email').focus();
                    return false;
                }
                
                const telefone = $('#greens-telefone').val().trim();
                if (!telefone) {
                    mostrarErro('Telefone é obrigatório');
                    $('#greens-telefone').focus();
                    return false;
                }
                if (!validarTelefone(telefone)) {
                    mostrarErro('Digite um telefone válido (ex: (11) 99999-9999)');
                    $('#greens-telefone').focus();
                    return false;
                }
                break;
        }
        return true;
    }
    
    // Validações rigorosas
    function validarNomeCompleto(nome) {
        // Remove espaços extras e divide em palavras
        const palavras = nome.trim().split(/\s+/);
        
        // Deve ter pelo menos 2 palavras
        if (palavras.length < 2) {
            return false;
        }
        
        // Cada palavra deve ter pelo menos 2 caracteres
        for (let palavra of palavras) {
            if (palavra.length < 2) {
                return false;
            }
        }
        
        // Deve conter apenas letras, espaços e acentos
        const regex = /^[a-zA-ZÀ-ÿ\s]+$/;
        return regex.test(nome);
    }
    
    function validarTelefone(telefone) {
        // Remove todos os caracteres não numéricos
        const numeros = telefone.replace(/\D/g, '');
        
        // Deve ter 10 ou 11 dígitos (telefone brasileiro)
        if (numeros.length < 10 || numeros.length > 11) {
            return false;
        }
        
        // Não pode começar com 0
        if (numeros[0] === '0') {
            return false;
        }
        
        // Se for celular (11 dígitos), o terceiro dígito deve ser 9
        if (numeros.length === 11 && numeros[2] !== '9') {
            return false;
        }
        
        return true;
    }
    
    function validarEmail(email) {
        // Regex mais rigorosa para email
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        
        if (!regex.test(email)) {
            return false;
        }
        
        // Não pode ter pontos consecutivos
        if (email.includes('..')) {
            return false;
        }
        
        // Não pode começar ou terminar com ponto
        const parteLocal = email.split('@')[0];
        if (parteLocal.startsWith('.') || parteLocal.endsWith('.')) {
            return false;
        }
        
        return true;
    }
    
    function salvarDadosEtapa() {
        dadosFormulario = {
            data: $('#greens-data').val(),
            horario: $('#greens-horario').val(),
            nome: $('#greens-nome').val(),
            email: $('#greens-email').val(),
            telefone: $('#greens-telefone').val()
        };
    }
    
    function preencherResumo() {
        const dataFormatada = formatarData(dadosFormulario.data);
        
        $('#resumo-data').text(dataFormatada);
        $('#resumo-horario').text(dadosFormulario.horario);
        $('#resumo-nome').text(dadosFormulario.nome);
        $('#resumo-email').text(dadosFormulario.email);
        $('#resumo-telefone').text(dadosFormulario.telefone);
    }
    
    function validarFormulario() {
        return validarEtapaAtual();
    }
    
    function enviarAgendamento() {
        mostrarLoading(true);
        
        const dados = {
            action: 'greens_criar_agendamento',
            greens_nonce_field: $('#greens_nonce_field').val(),
            nome: dadosFormulario.nome,
            email: dadosFormulario.email,
            telefone: dadosFormulario.telefone,
            data: dadosFormulario.data,
            horario: dadosFormulario.horario
        };
        
        $.ajax({
            url: greens_ajax.ajax_url,
            type: 'POST',
            data: dados,
            success: function(response) {
                mostrarLoading(false);
                
                if (response.success) {
                    mostrarSucesso(response.data);
                } else {
                    mostrarErro(response.data || 'Erro ao criar agendamento');
                }
            },
            error: function(xhr, status, error) {
                mostrarLoading(false);
                mostrarErro('Erro de conexão. Tente novamente.');
                console.error('Erro AJAX:', error);
            }
        });
    }
    
    function mostrarLoading(mostrar) {
        if (mostrar) {
            $('#greens-loading').show();
            $('.greens-container-pro').addClass('loading');
        } else {
            $('#greens-loading').hide();
            $('.greens-container-pro').removeClass('loading');
        }
    }
    
    function mostrarSucesso(dados) {
        const dataFormatada = formatarData(dadosFormulario.data);
        
        $('#sucesso-data').text(dataFormatada);
        $('#sucesso-horario').text(dadosFormulario.horario);
        
        $('.greens-container-pro').addClass('success');
        $('#greens-sucesso').show();
        
        // Confetti animation
        criarConfetti();
        
        // Scroll para o topo
        $('.greens-container-pro')[0].scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }
    
    function mostrarErro(mensagem) {
        $('#greens-mensagem')
            .removeClass('sucesso')
            .addClass('erro')
            .text(mensagem)
            .show()
            .delay(5000)
            .fadeOut();
        
        // Vibração visual
        $('.greens-container-pro').addClass('shake');
        setTimeout(() => {
            $('.greens-container-pro').removeClass('shake');
        }, 500);
    }
    
    function mostrarSucessoMensagem(mensagem) {
        $('#greens-mensagem')
            .removeClass('erro')
            .addClass('sucesso')
            .text(mensagem)
            .show()
            .delay(3000)
            .fadeOut();
    }
    
    // Funções utilitárias
    function isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
    
    function formatarData(data) {
        const date = new Date(data + 'T00:00:00');
        return date.toLocaleDateString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    function criarConfetti() {
        // Animação de confetti simples
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = $('<div class="confetti"></div>');
                confetti.css({
                    position: 'fixed',
                    top: '-10px',
                    left: Math.random() * window.innerWidth + 'px',
                    width: '10px',
                    height: '10px',
                    backgroundColor: ['#4CAF50', '#FF9800', '#2196F3'][Math.floor(Math.random() * 3)],
                    zIndex: 9999,
                    borderRadius: '50%'
                });
                
                $('body').append(confetti);
                
                confetti.animate({
                    top: window.innerHeight + 'px',
                    left: '+=' + (Math.random() * 200 - 100) + 'px'
                }, 3000, function() {
                    $(this).remove();
                });
            }, i * 100);
        }
    }
    
    // Animações CSS adicionais
    const style = document.createElement('style');
    style.textContent = `
        .slide-in {
            animation: slideIn 0.3s ease-out forwards;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .pulse {
            animation: pulse 0.3s ease-out;
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        .bounce {
            animation: bounce 0.5s ease-out;
        }
        
        @keyframes bounce {
            0%, 20%, 50%, 80%, 100% {
                transform: translateY(0);
            }
            40% {
                transform: translateY(-10px);
            }
            60% {
                transform: translateY(-5px);
            }
        }
        
        .shake {
            animation: shake 0.5s ease-out;
        }
        
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        .loading-horarios {
            text-align: center;
            padding: 20px;
            color: #666;
            font-style: italic;
        }
        
        .greens-field input.erro {
            border-color: #f44336 !important;
            box-shadow: 0 0 0 3px rgba(244, 67, 54, 0.1) !important;
        }
        
        .radio-card.selected .card-content {
            border-color: var(--greens-primary) !important;
            background: rgba(76, 175, 80, 0.05) !important;
            box-shadow: 0 4px 15px rgba(76, 175, 80, 0.2) !important;
        }
    `;
    document.head.appendChild(style);
    
    // Auto-save dos dados do formulário
    setInterval(() => {
        if (etapaAtual > 1) {
            const dadosTemp = {
                nome: $('#greens-nome').val(),
                email: $('#greens-email').val(),
                telefone: $('#greens-telefone').val(),
                prescritor: $('input[name="prescritor"]:checked').val()
            };
            localStorage.setItem('greens_agendamento_temp', JSON.stringify(dadosTemp));
        }
    }, 5000);
    
    // Recuperar dados salvos
    const dadosSalvos = localStorage.getItem('greens_agendamento_temp');
    if (dadosSalvos) {
        try {
            const dados = JSON.parse(dadosSalvos);
            $('#greens-nome').val(dados.nome || '');
            $('#greens-email').val(dados.email || '');
            $('#greens-telefone').val(dados.telefone || '');
            if (dados.prescritor) {
                $(`input[name="prescritor"][value="${dados.prescritor}"]`).prop('checked', true);
            }
        } catch (e) {
            console.log('Erro ao recuperar dados salvos');
        }
    }
    
    // Limpar dados salvos após sucesso
    $(document).on('agendamento_sucesso', function() {
        localStorage.removeItem('greens_agendamento_temp');
    });
});

