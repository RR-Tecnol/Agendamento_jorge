// JavaScript para configurações do Google Calendar
jQuery(document).ready(function($) {
    'use strict';
    
    // Autorizar Google Calendar
    $('#autorizar-google').on('click', function() {
        const button = $(this);
        button.prop('disabled', true).text('Autorizando...');
        
        $.ajax({
            url: greens_admin_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'greens_autorizar_google',
                nonce: greens_admin_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    // Abrir janela de autorização
                    const authWindow = window.open(response.data.auth_url, 'google_auth', 'width=500,height=600');
                    
                    // Monitorar fechamento da janela
                    const checkClosed = setInterval(function() {
                        if (authWindow.closed) {
                            clearInterval(checkClosed);
                            // Verificar se há código na URL
                            const urlParams = new URLSearchParams(window.location.search);
                            const code = urlParams.get('code');
                            
                            if (code) {
                                obterRefreshToken(code);
                            } else {
                                button.prop('disabled', false).text('🔐 Autorizar Google Calendar');
                                alert('Autorização cancelada ou falhou');
                            }
                        }
                    }, 1000);
                } else {
                    alert('Erro: ' + response.data);
                    button.prop('disabled', false).text('🔐 Autorizar Google Calendar');
                }
            },
            error: function() {
                alert('Erro na requisição');
                button.prop('disabled', false).text('🔐 Autorizar Google Calendar');
            }
        });
    });
    
    // Obter refresh token
    function obterRefreshToken(code) {
        $.ajax({
            url: greens_admin_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'greens_obter_refresh_token',
                code: code,
                nonce: greens_admin_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    alert('Autorização concluída com sucesso!');
                    location.reload();
                } else {
                    alert('Erro: ' + response.data);
                }
                $('#autorizar-google').prop('disabled', false).text('🔐 Autorizar Google Calendar');
            },
            error: function() {
                alert('Erro na requisição');
                $('#autorizar-google').prop('disabled', false).text('🔐 Autorizar Google Calendar');
            }
        });
    }
    
    // Testar conexão Google Calendar
    $('#testar-google').on('click', function() {
        const button = $(this);
        button.prop('disabled', true).text('Testando...');
        
        $.ajax({
            url: greens_admin_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'greens_testar_google_calendar',
                nonce: greens_admin_ajax.nonce
            },
            success: function(response) {
                if (response.success) {
                    alert('✅ ' + response.data);
                } else {
                    alert('❌ ' + response.data);
                }
                button.prop('disabled', false).text('🧪 Testar Conexão');
            },
            error: function() {
                alert('❌ Erro na requisição');
                button.prop('disabled', false).text('🧪 Testar Conexão');
            }
        });
    });
    
    // Verificar código de autorização na URL
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
        obterRefreshToken(code);
        // Limpar URL
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    }
});

