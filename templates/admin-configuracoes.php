<?php
// Previne acesso direto
if (!defined('ABSPATH')) {
    exit;
}
?>

<div class="wrap greens-admin-wrap">
    <h1 class="greens-admin-title">
        <span class="dashicons dashicons-calendar-alt"></span>
        Configurações do Sistema de Agendamento
    </h1>
    
    <div class="greens-admin-container">
        <form method="post" action="options.php" class="greens-admin-form">
            <?php 
            settings_fields('greens_configuracoes');
            do_settings_sections('greens_configuracoes');
            ?>
            
            <div class="greens-admin-section">
                <h2>📧 Configurações de Email</h2>
                <div class="greens-admin-grid">
                    <div class="greens-admin-field">
                        <label for="greens_admin_email">Email do Administrador</label>
                        <input type="email" 
                               id="greens_admin_email" 
                               name="greens_admin_email" 
                               value="<?php echo esc_attr(get_option('greens_admin_email', 'farma@greens-corp.com')); ?>" 
                               required>
                        <p class="description">Email que receberá notificações de novos agendamentos</p>
                    </div>
                </div>
            </div>
            
            <div class="greens-admin-section">
                <h2>🔗 Integração Google Calendar</h2>
                <div class="greens-admin-grid">
                    <div class="greens-admin-field">
                        <label>
                            <input type="checkbox" 
                                   name="greens_google_calendar_enabled" 
                                   value="1" 
                                   <?php checked(get_option('greens_google_calendar_enabled')); ?>>
                            Habilitar integração com Google Calendar
                        </label>
                        <p class="description">Cria automaticamente eventos no Google Calendar com links do Google Meet</p>
                    </div>
                    
                    <div class="greens-admin-field">
                        <label for="greens_google_client_id">Client ID</label>
                        <input type="text" 
                               id="greens_google_client_id" 
                               name="greens_google_client_id" 
                               value="<?php echo esc_attr(get_option('greens_google_client_id', '')); ?>" 
                               placeholder="123456789-abcdefg.apps.googleusercontent.com">
                        <p class="description">Client ID do projeto Google Cloud Console</p>
                    </div>
                    
                    <div class="greens-admin-field">
                        <label for="greens_google_client_secret">Client Secret</label>
                        <input type="password" 
                               id="greens_google_client_secret" 
                               name="greens_google_client_secret" 
                               value="<?php echo esc_attr(get_option('greens_google_client_secret', '')); ?>" 
                               placeholder="GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx">
                        <p class="description">Client Secret do projeto Google Cloud Console</p>
                    </div>
                    
                    <div class="greens-admin-field">
                        <label for="greens_google_calendar_id">ID do Calendário</label>
                        <input type="text" 
                               id="greens_google_calendar_id" 
                               name="greens_google_calendar_id" 
                               value="<?php echo esc_attr(get_option('greens_google_calendar_id', 'primary')); ?>" 
                               placeholder="primary">
                        <p class="description">ID do calendário onde criar os eventos (primary = calendário principal)</p>
                    </div>
                    
                    <div class="greens-admin-field">
                        <label>Status da Autorização</label>
                        <?php if (get_option('greens_google_refresh_token')): ?>
                            <div class="greens-status-success">
                                ✅ Autorizado - Google Calendar conectado
                            </div>
                        <?php else: ?>
                            <div class="greens-status-error">
                                ❌ Não autorizado - Configure as credenciais e autorize
                            </div>
                        <?php endif; ?>
                    </div>
                    
                    <div class="greens-admin-field">
                        <button type="button" id="autorizar-google" class="button button-secondary">
                            🔐 Autorizar Google Calendar
                        </button>
                        <button type="button" id="testar-google" class="button button-secondary">
                            🧪 Testar Conexão
                        </button>
                        <p class="description"><strong>⚠️ IMPORTANTE:</strong> Primeiro preencha os campos acima e clique em "Salvar Configurações", depois clique em "Autorizar"</p>
                    </div>
                </div>
            </div>
            
            <div class="greens-admin-section">
                <h2>📚 Links dos Materiais</h2>
                <div class="greens-admin-grid">
                    <div class="greens-admin-field">
                        <label for="greens_ebook_url">URL do E-book</label>
                        <input type="url" 
                               id="greens_ebook_url" 
                               name="greens_ebook_url" 
                               value="<?php echo esc_attr(get_option('greens_ebook_url', '')); ?>" 
                               placeholder="https://drive.google.com/file/d/exemplo/view">
                        <p class="description">Link direto para download do e-book</p>
                    </div>
                    
                    <div class="greens-admin-field">
                        <label for="greens_catalogo_url">URL do Catálogo</label>
                        <input type="url" 
                               id="greens_catalogo_url" 
                               name="greens_catalogo_url" 
                               value="<?php echo esc_attr(get_option('greens_catalogo_url', '')); ?>" 
                               placeholder="https://drive.google.com/file/d/exemplo/view">
                        <p class="description">Link direto para download do catálogo</p>
                    </div>
                </div>
            </div>
            
            <div class="greens-admin-section">
                <h2>⏰ Configurações de Horário</h2>
                <div class="greens-admin-grid">
                    <div class="greens-admin-field">
                        <label for="greens_horario_inicio">Horário de Início</label>
                        <input type="time" 
                               id="greens_horario_inicio" 
                               name="greens_horario_inicio" 
                               value="<?php echo esc_attr(get_option('greens_horario_inicio', '09:00')); ?>">
                    </div>
                    
                    <div class="greens-admin-field">
                        <label for="greens_horario_fim">Horário de Fim</label>
                        <input type="time" 
                               id="greens_horario_fim" 
                               name="greens_horario_fim" 
                               value="<?php echo esc_attr(get_option('greens_horario_fim', '17:00')); ?>">
                    </div>
                    
                    <div class="greens-admin-field">
                        <label for="greens_duracao_reuniao">Duração da Reunião (minutos)</label>
                        <select id="greens_duracao_reuniao" name="greens_duracao_reuniao">
                            <option value="30" <?php selected(get_option('greens_duracao_reuniao', '60'), '30'); ?>>30 minutos</option>
                            <option value="45" <?php selected(get_option('greens_duracao_reuniao', '60'), '45'); ?>>45 minutos</option>
                            <option value="60" <?php selected(get_option('greens_duracao_reuniao', '60'), '60'); ?>>60 minutos</option>
                            <option value="90" <?php selected(get_option('greens_duracao_reuniao', '60'), '90'); ?>>90 minutos</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div class="greens-admin-actions">
                <?php submit_button('Salvar Configurações', 'primary', 'submit', false, array('class' => 'button-primary button-large')); ?>
                
                <button type="button" class="button button-secondary button-large" id="testar-email">
                    Testar Envio de Email
                </button>
                <span id="resultado-teste-email" class="greens-test-result"></span>
            </div>
        </form>
        
        <div class="greens-admin-sidebar">
            <div class="greens-admin-card">
                <h3>📋 Como Usar</h3>
                <ol>
                    <li>Configure o email do administrador</li>
                    <li>Adicione os links dos materiais</li>
                    <li>Defina os horários de funcionamento</li>
                    <li>Configure o Google Calendar (opcional)</li>
                    <li>Teste as configurações</li>
                    <li>Use o shortcode <code>[greens_agendamento]</code> em qualquer página</li>
                </ol>
            </div>
            
            <div class="greens-admin-card">
                <h3>🔗 Shortcode</h3>
                <p>Para exibir o formulário de agendamento, use:</p>
                <code>[greens_agendamento]</code>
                
                <p>Com parâmetros personalizados:</p>
                <code>[greens_agendamento titulo="Seu Título" subtitulo="Seu Subtítulo"]</code>
            </div>
            
            <div class="greens-admin-card">
                <h3>🎨 Personalização</h3>
                <p>O sistema usa as cores do tema Greens Corp:</p>
                <ul>
                    <li><span class="color-sample" style="background: #4CAF50;"></span> Verde Principal</li>
                    <li><span class="color-sample" style="background: #FF9800;"></span> Laranja Destaque</li>
                    <li><span class="color-sample" style="background: #2196F3;"></span> Azul Links</li>
                </ul>
            </div>
        </div>
    </div>
</div>

<style>
.greens-admin-wrap {
    margin: 20px 0;
}

.greens-admin-title {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #4CAF50;
    font-size: 28px;
    margin-bottom: 30px;
}

.greens-admin-container {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: 30px;
}

.greens-admin-form {
    background: white;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.greens-admin-section {
    margin-bottom: 40px;
    padding-bottom: 30px;
    border-bottom: 1px solid #e0e0e0;
}

.greens-admin-section:last-child {
    border-bottom: none;
}

.greens-admin-section h2 {
    color: #4CAF50;
    font-size: 20px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.greens-admin-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
}

.greens-admin-field {
    display: flex;
    flex-direction: column;
}

.greens-admin-field label {
    font-weight: 600;
    margin-bottom: 8px;
    color: #333;
}

.greens-admin-field input,
.greens-admin-field select {
    padding: 12px 15px;
    border: 2px solid #e0e0e0;
    border-radius: 6px;
    font-size: 14px;
    transition: border-color 0.3s;
}

.greens-admin-field input:focus,
.greens-admin-field select:focus {
    outline: none;
    border-color: #4CAF50;
    box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.greens-admin-field .description {
    margin-top: 5px;
    font-size: 12px;
    color: #666;
    font-style: italic;
}

.greens-admin-actions {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-top: 30px;
    padding-top: 30px;
    border-top: 1px solid #e0e0e0;
}

.greens-admin-sidebar {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.greens-admin-card {
    background: white;
    padding: 25px;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    border-left: 4px solid #4CAF50;
}

.greens-admin-card h3 {
    color: #4CAF50;
    margin-top: 0;
    margin-bottom: 15px;
    font-size: 18px;
}

.greens-admin-card code {
    background: #f5f5f5;
    padding: 4px 8px;
    border-radius: 4px;
    font-family: monospace;
    font-size: 13px;
}

.greens-admin-card ol,
.greens-admin-card ul {
    margin: 0;
    padding-left: 20px;
}

.greens-admin-card li {
    margin-bottom: 8px;
}

.color-sample {
    display: inline-block;
    width: 16px;
    height: 16px;
    border-radius: 3px;
    margin-right: 8px;
    vertical-align: middle;
}

.greens-test-result {
    margin-left: 10px;
    font-weight: 600;
}

.greens-test-result.success {
    color: #4CAF50;
}

.greens-test-result.error {
    color: #f44336;
}

.greens-google-config {
    margin-top: 20px;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 6px;
    border: 1px solid #e0e0e0;
}

@media (max-width: 1200px) {
    .greens-admin-container {
        grid-template-columns: 1fr;
    }
    
    .greens-admin-grid {
        grid-template-columns: 1fr;
    }
}
</style>

<script>
jQuery(document).ready(function($) {
    // Toggle Google Calendar config
    $('input[name="greens_google_calendar_enabled"]').on('change', function() {
        if ($(this).is(':checked')) {
            $('.greens-google-config').slideDown();
        } else {
            $('.greens-google-config').slideUp();
        }
    });
    
    // Teste de email
    $('#testar-email').on('click', function() {
        const $btn = $(this);
        const $result = $('#resultado-teste-email');
        
        $btn.prop('disabled', true).text('Testando...');
        $result.removeClass('success error').text('');
        
        $.ajax({
            url: ajaxurl,
            type: 'POST',
            data: {
                action: 'greens_testar_email',
                nonce: '<?php echo wp_create_nonce('greens_admin_nonce'); ?>'
            },
            success: function(response) {
                if (response.success) {
                    $result.addClass('success').text('✓ Email enviado com sucesso!');
                } else {
                    $result.addClass('error').text('✗ Erro: ' + response.data);
                }
            },
            error: function() {
                $result.addClass('error').text('✗ Erro de conexão');
            },
            complete: function() {
                $btn.prop('disabled', false).text('Testar Envio de Email');
            }
        });
    });
    
    // Teste Google Calendar
    $('#testar-google-calendar').on('click', function() {
        const $btn = $(this);
        const $result = $('#resultado-teste-google');
        
        $btn.prop('disabled', true).text('Testando...');
        $result.removeClass('success error').text('');
        
        $.ajax({
            url: ajaxurl,
            type: 'POST',
            data: {
                action: 'greens_testar_google_calendar',
                nonce: '<?php echo wp_create_nonce('greens_admin_nonce'); ?>'
            },
            success: function(response) {
                if (response.success) {
                    $result.addClass('success').text('✓ Conexão estabelecida!');
                } else {
                    $result.addClass('error').text('✗ Erro: ' + response.data);
                }
            },
            error: function() {
                $result.addClass('error').text('✗ Erro de conexão');
            },
            complete: function() {
                $btn.prop('disabled', false).text('Testar Conexão Google Calendar');
            }
        });
    });
});
</script>

