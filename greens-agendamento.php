<?php
/*
Plugin Name: BEHEMP Agendamento Pro
Plugin URI: https://behemp.org
Description: Sistema completo de agendamentos médicos online com integração Google Calendar e Gmail API
Version: 2.0.0
Author: BEHEMP
Author URI: https://behemp.org
License: GPL v2 or later
*/

// Previne acesso direto
if (!defined('ABSPATH')) {
    exit;
}

// Define constantes
define('GREENS_PRO_PLUGIN_URL', plugin_dir_url(__FILE__));
define('GREENS_PRO_PLUGIN_PATH', plugin_dir_path(__FILE__));
define('GREENS_PRO_VERSION', '2.0.0');

// Classe principal do plugin
class GreensAgendamentoPro {
    
    public function __construct() {
        add_action('init', array($this, 'init'));
        register_activation_hook(__FILE__, array($this, 'activate'));
        register_deactivation_hook(__FILE__, array($this, 'deactivate'));
    }
    
    public function init() {
        // Carrega scripts e estilos
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_action('admin_enqueue_scripts', array($this, 'admin_enqueue_scripts'));
        
        // Adiciona shortcode
        add_shortcode('greens_agendamento', array($this, 'shortcode_agendamento'));
        
        // AJAX handlers
        add_action('wp_ajax_greens_criar_agendamento', array($this, 'ajax_criar_agendamento'));
        add_action('wp_ajax_nopriv_greens_criar_agendamento', array($this, 'ajax_criar_agendamento'));
        add_action('wp_ajax_greens_verificar_horarios', array($this, 'ajax_verificar_horarios'));
        add_action('wp_ajax_nopriv_greens_verificar_horarios', array($this, 'ajax_verificar_horarios'));
        add_action('wp_ajax_greens_salvar_configuracoes', array($this, 'ajax_salvar_configuracoes'));
        add_action('wp_ajax_greens_testar_google_calendar', array($this, 'ajax_testar_google_calendar'));
        add_action('wp_ajax_greens_autorizar_google', array($this, 'ajax_autorizar_google'));
        add_action('wp_ajax_greens_obter_refresh_token', array($this, 'ajax_obter_refresh_token'));
        add_action('wp_ajax_greens_testar_email', array($this, 'ajax_testar_email'));
        
        // Menu admin
        add_action('admin_menu', array($this, 'admin_menu'));
        
        // Configuração de email
        add_action('phpmailer_init', array($this, 'configurar_phpmailer'));
        
        // Inicializa configurações padrão
        add_action('admin_init', array($this, 'init_configuracoes'));
    }
    
    public function activate() {
        global $wpdb;
        
        // Tabela de agendamentos
        $table_agendamentos = $wpdb->prefix . 'greens_agendamentos';
        
        $charset_collate = $wpdb->get_charset_collate();
        
        $sql_agendamentos = "CREATE TABLE $table_agendamentos (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            nome_medico tinytext NOT NULL,
            email_medico varchar(100) NOT NULL,
            telefone_medico varchar(20) NOT NULL,
            tipo_prescritor varchar(10) NOT NULL,
            data_reuniao date NOT NULL,
            horario_reuniao time NOT NULL,
            status varchar(20) DEFAULT 'agendado',
            google_event_id varchar(255),
            google_meet_link text,
            observacoes text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_data_horario (data_reuniao, horario_reuniao),
            KEY idx_email (email_medico),
            KEY idx_status (status)
        ) $charset_collate;";
        
        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql_agendamentos);
        
        // Configurações padrão
        $this->set_default_options();
    }
    
    private function set_default_options() {
        // Configurações gerais
        add_option('greens_admin_email', 'medicos@behemp.org');
        add_option('greens_ebook_url', 'https://drive.google.com/file/d/exemplo-ebook/view');
        add_option('greens_catalogo_url', 'https://drive.google.com/file/d/exemplo-catalogo/view');
        add_option('greens_horario_inicio', '09:00');
        add_option('greens_horario_fim', '17:00');
        add_option('greens_duracao_reuniao', '60');
        
        // Configurações Google Calendar
        add_option('greens_google_calendar_enabled', false);
        add_option('greens_google_client_id', '');
        add_option('greens_google_client_secret', '');
        add_option('greens_google_refresh_token', '');
        add_option('greens_google_calendar_id', 'primary');
        
        // Templates de email
        add_option('greens_email_template_confirmacao', $this->get_default_email_template());
        add_option('greens_email_template_admin', $this->get_default_admin_template());
    }
    
    private function get_default_email_template() {
        // Retorna o template personalizado para garantir consistência
        return $this->get_email_confirmacao_content('{nome_medico}', '{data_reuniao}', '{horario_reuniao}', '{google_meet_link}');
    }
    
    private function get_default_admin_template() {
        // Retorna o template personalizado para garantir consistência
        return $this->get_email_admin_content('{nome_medico}', '{email_medico}', '{telefone_medico}', '{tipo_prescritor_texto}', '{data_reuniao}', '{horario_reuniao}', '{google_meet_link}');
    }
    
    public function deactivate() {
        // Limpeza se necessário
    }
    
    public function enqueue_scripts() {
        wp_enqueue_script('jquery');
        wp_enqueue_style('greens-pro-style', GREENS_PRO_PLUGIN_URL . 'assets/style.css', array(), GREENS_PRO_VERSION);
        wp_enqueue_script('greens-pro-script', GREENS_PRO_PLUGIN_URL . 'assets/script.js', array('jquery'), GREENS_PRO_VERSION, true);
        
        wp_localize_script('greens-pro-script', 'greens_ajax', array(
            'ajax_url' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('greens_nonce')
        ));
    }
    
    public function admin_enqueue_scripts() {
        wp_enqueue_style('greens-admin-style', GREENS_PRO_PLUGIN_URL . 'assets/admin.css', array(), GREENS_PRO_VERSION);
        wp_enqueue_script('greens-admin-script', GREENS_PRO_PLUGIN_URL . 'assets/admin.js', array('jquery'), GREENS_PRO_VERSION, true);
        
        wp_localize_script('greens-admin-script', 'greens_admin_ajax', array(
            'ajax_url' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('greens_admin_nonce')
        ));
    }
    
    public function init_configuracoes() {
        // Registra configurações
        register_setting('greens_configuracoes', 'greens_admin_email');
        register_setting('greens_configuracoes', 'greens_ebook_url');
        register_setting('greens_configuracoes', 'greens_catalogo_url');
        register_setting('greens_configuracoes', 'greens_horario_inicio');
        register_setting('greens_configuracoes', 'greens_horario_fim');
        register_setting('greens_configuracoes', 'greens_duracao_reuniao');
        register_setting('greens_configuracoes', 'greens_google_calendar_enabled');
        register_setting('greens_configuracoes', 'greens_google_client_id');
        register_setting('greens_configuracoes', 'greens_google_client_secret');
        register_setting('greens_configuracoes', 'greens_google_refresh_token');
        register_setting('greens_configuracoes', 'greens_google_calendar_id');
    }
    
    public function shortcode_agendamento($atts) {
        $atts = shortcode_atts(array(
            'titulo' => 'Agende sua consulta com nosso médico',
            'subtitulo' => 'Conheça nossos produtos inovadores'
        ), $atts);
        
        ob_start();
        ?>
        <div id="greens-agendamento-pro" class="greens-container-pro">
            <div class="greens-header">
                <h2 class="greens-titulo"><?php echo esc_html($atts['titulo']); ?></h2>
                <p class="greens-subtitulo"><?php echo esc_html($atts['subtitulo']); ?></p>
            </div>
            
            <div class="greens-progress-bar">
                <div class="greens-step active" data-step="1">
                    <div class="step-number">1</div>
                    <div class="step-label">Data & Hora</div>
                </div>
                <div class="greens-step" data-step="2">
                    <div class="step-number">2</div>
                    <div class="step-label">Seus Dados</div>
                </div>
                <div class="greens-step" data-step="3">
                    <div class="step-number">3</div>
                    <div class="step-label">Confirmação</div>
                </div>
            </div>
            
            <form id="greens-form-pro" class="greens-form-pro">
                <?php wp_nonce_field('greens_nonce', 'greens_nonce_field'); ?>
                
                <!-- Etapa 1: Data e Hora -->
                <div class="greens-etapa active" data-etapa="1">
                    <h3 class="etapa-titulo">📅 Escolha a data e horário</h3>
                    
                    <div class="greens-calendario-container">
                        <div class="greens-field">
                            <label for="greens-data">Selecione a data: <span style="color: red;">*</span></label>
                            <input type="date" id="greens-data" name="data" required min="<?php echo date('Y-m-d'); ?>">
                        </div>
                        
                        <div class="greens-field">
                            <label>Horários disponíveis: <span style="color: red;">*</span></label>
                            <div class="greens-horarios-grid" id="greens-horarios">
                                <!-- Horários serão carregados via JavaScript -->
                            </div>
                            <input type="hidden" id="greens-horario" name="horario" required>
                        </div>
                    </div>
                    
                    <div class="greens-navegacao">
                        <button type="button" class="greens-btn-next" onclick="proximaEtapa(2)">
                            Próximo <span>→</span>
                        </button>
                    </div>
                </div>
                
                <!-- Etapa 2: Dados Pessoais -->
                <div class="greens-etapa" data-etapa="2">
                    <h3 class="etapa-titulo">👨‍⚕️ Seus dados pessoais</h3>
                    
                    <div class="greens-fields-grid">
                        <div class="greens-field">
                            <label for="greens-nome">Nome completo <span style="color: red;">*</span></label>
                            <input type="text" id="greens-nome" name="nome" required placeholder="Dr(a). Seu Nome Completo">
                        </div>
                        
                        <div class="greens-field">
                            <label for="greens-email">E-mail pessoal <span style="color: red;">*</span></label>
                            <input type="email" id="greens-email" name="email" required placeholder="seu@email.com">
                        </div>
                        
                        <div class="greens-field">
                            <label for="greens-telefone">Telefone/WhatsApp <span style="color: red;">*</span></label>
                            <input type="tel" id="greens-telefone" name="telefone" required placeholder="(11) 99999-9999">
                        </div>
                    </div>
                    
                    <div class="greens-navegacao">
                        <button type="button" class="greens-btn-back" onclick="etapaAnterior(1)">
                            <span>←</span> Voltar
                        </button>
                        <button type="button" class="greens-btn-next" onclick="proximaEtapa(3)">
                            Revisar <span>→</span>
                        </button>
                    </div>
                </div>
                
                <!-- Etapa 3: Confirmação -->
                <div class="greens-etapa" data-etapa="3">
                    <h3 class="etapa-titulo">✅ Confirme seus dados</h3>
                    
                    <div class="greens-resumo">
                        <div class="resumo-card">
                            <h4>📅 Reunião agendada para:</h4>
                            <div class="resumo-info">
                                <span id="resumo-data"></span> às <span id="resumo-horario"></span>
                            </div>
                        </div>
                        
                        <div class="resumo-card">
                            <h4>👨‍⚕️ Seus dados:</h4>
                            <div class="resumo-info">
                                <div><strong>Nome:</strong> <span id="resumo-nome"></span></div>
                                <div><strong>Email:</strong> <span id="resumo-email"></span></div>
                                <div><strong>Telefone:</strong> <span id="resumo-telefone"></span></div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="greens-navegacao">
                        <button type="button" class="greens-btn-back" onclick="etapaAnterior(2)">
                            <span>←</span> Voltar
                        </button>
                        <button type="submit" class="greens-btn-confirmar">
                            <span>🎯</span> Confirmar Agendamento
                        </button>
                    </div>
                </div>
                
                <div id="greens-loading" style="display: none;">
                    <div class="loading-content">
                        <div class="loading-spinner"></div>
                        <p>Criando sua reunião...</p>
                    </div>
                </div>
                
                <div id="greens-mensagem"></div>
            </form>
            
            <div id="greens-sucesso" style="display: none;">
                <div class="sucesso-content">
                    <div class="sucesso-icon">🎉</div>
                    <h3>Agendamento Confirmado!</h3>
                    <p>Sua reunião foi agendada com sucesso. Você receberá um email de confirmação com o link do Google Meet em instantes.</p>
                    <div class="sucesso-info">
                        <div><strong>Data:</strong> <span id="sucesso-data"></span></div>
                        <div><strong>Horário:</strong> <span id="sucesso-horario"></span></div>
                    </div>
                    <button onclick="location.reload()" class="greens-btn-novo">
                        Fazer Novo Agendamento
                    </button>
                </div>
            </div>
        </div>
        <?php
        return ob_get_clean();
    }
    
    // Continua na próxima parte...
    
    public function ajax_criar_agendamento() {
        // Verifica nonce
        if (!wp_verify_nonce($_POST['greens_nonce_field'], 'greens_nonce')) {
            wp_die('Erro de segurança');
        }
        
        // Sanitiza dados
        $nome = sanitize_text_field($_POST['nome']);
        $email = sanitize_email($_POST['email']);
        $telefone = sanitize_text_field($_POST['telefone']);
        $data = sanitize_text_field($_POST['data']);
        $horario = sanitize_text_field($_POST['horario']);
        
        // Valida dados
        if (empty($nome) || empty($email) || empty($telefone) || empty($data) || empty($horario)) {
            wp_send_json_error('Todos os campos são obrigatórios');
        }
        
        if (!is_email($email)) {
            wp_send_json_error('Email inválido');
        }
        
        // Verifica se a data não é no passado
        if (strtotime($data) < strtotime(date('Y-m-d'))) {
            wp_send_json_error('Data não pode ser no passado');
        }
        
        // Verifica disponibilidade
        global $wpdb;
        $table_name = $wpdb->prefix . 'greens_agendamentos';
        
        $conflito = $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(*) FROM $table_name WHERE data_reuniao = %s AND horario_reuniao = %s AND status != 'cancelado'",
            $data, $horario
        ));
        
        if ($conflito > 0) {
            wp_send_json_error('Horário não disponível');
        }
        
        // Cria evento no Google Calendar se habilitado
        $google_event_id = '';
        $google_meet_link = '';
        
        if (get_option('greens_google_calendar_enabled')) {
            $google_result = $this->criar_evento_google_calendar($nome, $email, $data, $horario);
            if ($google_result) {
                $google_event_id = $google_result['event_id'];
                $google_meet_link = $google_result['meet_link'];
            }
        }
        
        // Se não tem Google Calendar, cria link Meet genérico
        if (empty($google_meet_link)) {
            $google_meet_link = 'https://meet.google.com/new';
        }
        
        // Salva agendamento
        $resultado = $wpdb->insert(
            $table_name,
            array(
                'nome_medico' => $nome,
                'email_medico' => $email,
                'telefone_medico' => $telefone,
                'tipo_prescritor' => '',
                'data_reuniao' => $data,
                'horario_reuniao' => $horario,
                'status' => 'agendado',
                'google_event_id' => $google_event_id,
                'google_meet_link' => $google_meet_link
            ),
            array('%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s')
        );
        
        if ($resultado === false) {
            wp_send_json_error('Erro ao salvar agendamento');
        }
        
        $agendamento_id = $wpdb->insert_id;
        
        // Envia email de confirmação com verificação
        $email_confirmacao_enviado = $this->enviar_email_confirmacao($nome, $email, $data, $horario, $google_meet_link, $agendamento_id);
        
        // Envia notificação para admin com verificação
        $email_admin_enviado = $this->enviar_notificacao_admin($nome, $email, $telefone, '', $data, $horario, $google_meet_link);
        
        // Se os emails falharam, tenta método alternativo
        if (!$email_confirmacao_enviado) {
            $this->enviar_email_alternativo($email, 'Confirmação de Agendamento', $this->get_email_confirmacao_content($nome, $data, $horario, $google_meet_link));
        }
        
        if (!$email_admin_enviado) {
            $admin_email = get_option('greens_admin_email', 'medicos@behemp.org');
            $this->enviar_email_alternativo($admin_email, 'Novo Agendamento', $this->get_email_admin_content($nome, $email, $telefone, '', $data, $horario, $google_meet_link));
        }
        
        wp_send_json_success(array(
            'message' => 'Agendamento criado com sucesso!',
            'agendamento_id' => $agendamento_id,
            'google_meet_link' => $google_meet_link
        ));
    }
    
    public function ajax_verificar_horarios() {
        // Verifica nonce
        if (!wp_verify_nonce($_POST['nonce'], 'greens_nonce')) {
            wp_send_json_error('Erro de segurança');
        }
        
        $data = sanitize_text_field($_POST['data']);
        
        if (empty($data)) {
            wp_send_json_error('Data é obrigatória');
        }
        
        $horarios_ocupados = array();
        
        // 1. Consulta APENAS horários com agendamentos CONFIRMADOS no banco local
        global $wpdb;
        $table_name = $wpdb->prefix . 'greens_agendamentos';
        
        $horarios_banco = $wpdb->get_col($wpdb->prepare(
            "SELECT horario_reuniao FROM $table_name WHERE data_reuniao = %s AND status = 'agendado'",
            $data
        ));
        
        // Log para debug
        error_log("Greens Debug - Data: $data, Horários banco: " . print_r($horarios_banco, true));
        
        if ($horarios_banco) {
            $horarios_ocupados = array_merge($horarios_ocupados, $horarios_banco);
        }
        
        // 2. Consulta horários ocupados no Google Calendar APENAS se habilitado E configurado
        if (get_option('greens_google_calendar_enabled') && get_option('greens_google_refresh_token')) {
            $horarios_google = $this->consultar_horarios_google_calendar($data);
            if ($horarios_google && is_array($horarios_google)) {
                error_log("Greens Debug - Horários Google: " . print_r($horarios_google, true));
                $horarios_ocupados = array_merge($horarios_ocupados, $horarios_google);
            }
        }
        
        // Remove duplicatas e garante que seja array
        $horarios_ocupados = array_unique($horarios_ocupados);
        $horarios_ocupados = array_values($horarios_ocupados); // Reindexar
        
        error_log("Greens Debug - Horários ocupados finais: " . print_r($horarios_ocupados, true));
        
        wp_send_json_success(array(
            'ocupados' => $horarios_ocupados,
            'debug' => array(
                'data' => $data,
                'banco_count' => count($horarios_banco),
                'google_enabled' => get_option('greens_google_calendar_enabled'),
                'total_ocupados' => count($horarios_ocupados)
            )
        ));
    }
    
    public function ajax_testar_email() {
        // Verifica permissões
        if (!current_user_can('manage_options')) {
            wp_send_json_error('Sem permissão');
        }
        
        $email_teste = sanitize_email($_POST['email_teste']);
        if (empty($email_teste) || !is_email($email_teste)) {
            wp_send_json_error('Email inválido');
        }
        
        $resultados = array();
        $debug_info = array();
        
        // Captura informações detalhadas do sistema
        $debug_info['php_version'] = phpversion();
        $debug_info['wp_version'] = get_bloginfo('version');
        $debug_info['mail_function'] = function_exists('mail') ? 'Disponível' : 'Não disponível';
        $debug_info['sendmail_path'] = ini_get('sendmail_path') ?: 'Não configurado';
        $debug_info['smtp_host'] = ini_get('SMTP') ?: 'Não configurado';
        $debug_info['smtp_port'] = ini_get('smtp_port') ?: 'Não configurado';
        $debug_info['admin_email'] = get_option('admin_email');
        $debug_info['greens_admin_email'] = get_option('greens_admin_email');
        
        // Teste 1: Função mail() do PHP diretamente
        $assunto_teste = 'Teste DEBUG - Sistema de Agendamentos - ' . date('H:i:s');
        $mensagem_simples = 'Teste de email direto via mail() do PHP. Timestamp: ' . time();
        
        ob_start();
        $resultado_mail_direto = mail($email_teste, $assunto_teste, $mensagem_simples, 
            "From: debug@" . $_SERVER['HTTP_HOST'] . "\r\n" .
            "Content-Type: text/plain; charset=UTF-8\r\n"
        );
        $output_mail = ob_get_clean();
        
        $resultados['mail_direto'] = array(
            'resultado' => $resultado_mail_direto ? 'Sucesso' : 'Falha',
            'output' => $output_mail,
            'error' => error_get_last()
        );
        
        // Teste 2: wp_mail com captura de erros
        add_action('wp_mail_failed', array($this, 'capturar_erro_wp_mail'));
        $this->ultimo_erro_wp_mail = null;
        
        $mensagem_html = '<h2>Teste DEBUG wp_mail</h2><p>Este é um teste do wp_mail. Timestamp: ' . time() . '</p>';
        $resultado_wp_mail = wp_mail($email_teste, $assunto_teste, $mensagem_html, array('Content-Type: text/html; charset=UTF-8'));
        
        $resultados['wp_mail'] = array(
            'resultado' => $resultado_wp_mail ? 'Sucesso' : 'Falha',
            'erro_capturado' => $this->ultimo_erro_wp_mail
        );
        
        // Teste 3: Verificar configuração PHPMailer
        global $phpmailer;
        if (isset($phpmailer)) {
            $debug_info['phpmailer_class'] = get_class($phpmailer);
            $debug_info['phpmailer_mailer'] = $phpmailer->Mailer ?? 'Não definido';
        }
        
        // Teste 4: Verificar logs de erro
        $log_file = ini_get('error_log');
        if ($log_file && file_exists($log_file)) {
            $debug_info['error_log_path'] = $log_file;
            $debug_info['error_log_writable'] = is_writable($log_file) ? 'Sim' : 'Não';
        }
        
        // Teste 5: Tentar envio via cURL para serviço externo
        $resultado_curl = $this->testar_envio_curl($email_teste, $assunto_teste, $mensagem_html);
        $resultados['curl_externo'] = $resultado_curl;
        
        wp_send_json_success(array(
            'resultados' => $resultados,
            'debug_info' => $debug_info,
            'timestamp' => date('Y-m-d H:i:s')
        ));
    }
    
    public function capturar_erro_wp_mail($wp_error) {
        $this->ultimo_erro_wp_mail = $wp_error->get_error_message();
    }
    
    private function testar_envio_curl($email, $assunto, $mensagem) {
        // Testa envio via API externa (usando um serviço gratuito de teste)
        $data = array(
            'to' => $email,
            'subject' => $assunto,
            'html' => $mensagem,
            'from' => 'debug@' . $_SERVER['HTTP_HOST']
        );
        
        $response = wp_remote_post('https://api.emailjs.com/api/v1.0/email/send', array(
            'body' => json_encode($data),
            'headers' => array(
                'Content-Type' => 'application/json'
            ),
            'timeout' => 30
        ));
        
        if (is_wp_error($response)) {
            return array(
                'resultado' => 'Erro',
                'erro' => $response->get_error_message()
            );
        }
        
        $response_code = wp_remote_retrieve_response_code($response);
        $response_body = wp_remote_retrieve_body($response);
        
        return array(
            'resultado' => $response_code == 200 ? 'Sucesso' : 'Falha',
            'codigo' => $response_code,
            'resposta' => $response_body
        );
    }
    
    private function consultar_horarios_google_calendar($data) {
        $client_id = get_option('greens_google_client_id');
        $client_secret = get_option('greens_google_client_secret');
        $refresh_token = get_option('greens_google_refresh_token');
        $calendar_id = get_option('greens_google_calendar_id', 'primary');
        
        if (empty($client_id) || empty($client_secret) || empty($refresh_token)) {
            error_log("Greens Debug - Google Calendar não configurado completamente");
            return array();
        }
        
        try {
            // Obter access token
            $access_token = $this->obter_access_token($client_id, $client_secret, $refresh_token);
            
            if (!$access_token) {
                error_log("Greens Debug - Falha ao obter access token");
                return array();
            }
            
            // Definir período de consulta (dia inteiro)
            $time_min = $data . 'T00:00:00-03:00';
            $time_max = $data . 'T23:59:59-03:00';
            
            // Consultar eventos do Google Calendar
            $url = "https://www.googleapis.com/calendar/v3/calendars/{$calendar_id}/events?" . http_build_query(array(
                'timeMin' => $time_min,
                'timeMax' => $time_max,
                'singleEvents' => 'true',
                'orderBy' => 'startTime'
            ));
            
            $response = $this->fazer_requisicao_google_calendar('GET', $url, null, $access_token);
            
            $horarios_ocupados = array();
            
            if ($response && isset($response['items'])) {
                foreach ($response['items'] as $evento) {
                    if (isset($evento['start']['dateTime'])) {
                        // Extrair horário do evento
                        $data_inicio = new DateTime($evento['start']['dateTime']);
                        $horario = $data_inicio->format('H:i');
                        
                        // FILTRO: Só considera eventos criados pelo plugin (com summary específico)
                        $summary = isset($evento['summary']) ? $evento['summary'] : '';
                        if (strpos($summary, 'Consulta BEHEMP') !== false || strpos($summary, 'BEHEMP') !== false) {
                            $horarios_ocupados[] = $horario;
                            error_log("Greens Debug - Evento encontrado: $horario - $summary");
                        }
                    }
                }
            }
            
            return $horarios_ocupados;
            
        } catch (Exception $e) {
            error_log('Greens Debug - Erro ao consultar Google Calendar: ' . $e->getMessage());
            return array();
        }
    }
    
    private function criar_evento_google_calendar($nome, $email, $data, $horario) {
        // Verifica se a integração está habilitada
        if (!get_option('greens_google_calendar_enabled')) {
            return false;
        }
        
        $client_id = get_option('greens_google_client_id');
        $client_secret = get_option('greens_google_client_secret');
        $refresh_token = get_option('greens_google_refresh_token');
        $calendar_id = get_option('greens_google_calendar_id', 'primary');
        
        if (empty($client_id) || empty($client_secret) || empty($refresh_token)) {
            return false;
        }
        
        try {
            // Obter access token
            $access_token = $this->obter_access_token($client_id, $client_secret, $refresh_token);
            
            if (!$access_token) {
                return false;
            }
            
            // Preparar dados do evento
            $data_inicio = $data . 'T' . $horario . ':00';
            $data_fim = date('Y-m-d\TH:i:s', strtotime($data_inicio . ' +1 hour'));
            
            // Email da equipe médica (organizador)
            $email_farma = get_option('greens_admin_email', 'medicos@behemp.org');
            
            $evento = array(
                'summary' => 'Consulta Médica BEHEMP - ' . $nome,
                'description' => "📅 Consulta Médica Online\n" .
                               "👤 Paciente: $nome\n" .
                               "📧 Email: $email\n" .
                               "📞 Telefone: $telefone\n" .
                               "🏥 Organizador: Equipe Médica BEHEMP\n" .
                               "💻 Modalidade: Consulta Online via Google Meet\n\n" .
                               "Consulta médica organizada pela Equipe Médica BEHEMP para atendimento especializado.",
                'start' => array(
                    'dateTime' => $data_inicio,
                    'timeZone' => 'America/Sao_Paulo'
                ),
                'end' => array(
                    'dateTime' => $data_fim,
                    'timeZone' => 'America/Sao_Paulo'
                ),
                // IMPORTANTE: Equipe médica como organizador, paciente como convidado
                'organizer' => array(
                    'email' => $email_farma,
                    'displayName' => 'Equipe Médica BEHEMP'
                ),
                'attendees' => array(
                    array(
                        'email' => $email,
                        'displayName' => 'Dr(a). ' . $nome,
                        'responseStatus' => 'needsAction'
                    )
                ),
                'conferenceData' => array(
                    'createRequest' => array(
                        'requestId' => uniqid(),
                        'conferenceSolutionKey' => array(
                            'type' => 'hangoutsMeet'
                        )
                    )
                ),
                'reminders' => array(
                    'useDefault' => false,
                    'overrides' => array(
                        array('method' => 'email', 'minutes' => 1440), // 24 horas antes
                        array('method' => 'popup', 'minutes' => 30)    // 30 minutos antes
                    )
                )
            );
            
            // Criar evento via API
            $response = $this->fazer_requisicao_google_calendar(
                'POST',
                "https://www.googleapis.com/calendar/v3/calendars/{$calendar_id}/events?conferenceDataVersion=1",
                $evento,
                $access_token
            );
            
            if ($response && isset($response['id'])) {
                $meet_link = '';
                if (isset($response['conferenceData']['entryPoints'])) {
                    foreach ($response['conferenceData']['entryPoints'] as $entry) {
                        if ($entry['entryPointType'] === 'video') {
                            $meet_link = $entry['uri'];
                            break;
                        }
                    }
                }
                
                return array(
                    'event_id' => $response['id'],
                    'meet_link' => $meet_link ?: $response['htmlLink']
                );
            }
            
        } catch (Exception $e) {
            error_log('Erro Google Calendar: ' . $e->getMessage());
        }
        
        return false;
    }
    
    private function obter_access_token($client_id, $client_secret, $refresh_token) {
        $url = 'https://oauth2.googleapis.com/token';
        
        $data = array(
            'client_id' => $client_id,
            'client_secret' => $client_secret,
            'refresh_token' => $refresh_token,
            'grant_type' => 'refresh_token'
        );
        
        $response = wp_remote_post($url, array(
            'body' => $data,
            'headers' => array(
                'Content-Type' => 'application/x-www-form-urlencoded'
            )
        ));
        
        if (is_wp_error($response)) {
            return false;
        }
        
        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);
        
        return isset($data['access_token']) ? $data['access_token'] : false;
    }
    
    private function fazer_requisicao_google_calendar($method, $url, $data, $access_token) {
        $args = array(
            'method' => $method,
            'headers' => array(
                'Authorization' => 'Bearer ' . $access_token,
                'Content-Type' => 'application/json'
            )
        );
        
        if ($data) {
            $args['body'] = json_encode($data);
        }
        
        $response = wp_remote_request($url, $args);
        
        if (is_wp_error($response)) {
            return false;
        }
        
        $body = wp_remote_retrieve_body($response);
        return json_decode($body, true);
    }
    
    private function enviar_email_confirmacao($nome, $email, $data, $horario, $google_meet_link, $agendamento_id = null) {
        $assunto = 'Confirmação de Consulta Médica - BEHEMP';
        
        // Usa diretamente o template personalizado
        $mensagem = $this->get_email_confirmacao_content($nome, $data, $horario, $google_meet_link);
        
        $headers = array('Content-Type: text/html; charset=UTF-8');
        
        // Tenta enviar o email e registra o resultado
        $resultado = wp_mail($email, $assunto, $mensagem, $headers);
        
        // Log para debug
        if (!$resultado) {
            error_log('BEHEMP Plugin: Falha ao enviar email de confirmação para ' . $email);
        } else {
            error_log('BEHEMP Plugin: Email de confirmação enviado com sucesso para ' . $email);
        }
        
        return $resultado;
    }
    
    private function enviar_notificacao_admin($nome, $email, $telefone, $prescritor, $data, $horario, $google_meet_link) {
        $admin_email = get_option('greens_admin_email', 'medicos@behemp.org');
        $assunto = 'Nova Consulta Agendada - BEHEMP';
        
        // Usa diretamente o template personalizado
        $mensagem = $this->get_email_admin_content($nome, $email, $telefone, $prescritor, $data, $horario, $google_meet_link);
        
        $headers = array('Content-Type: text/html; charset=UTF-8');
        
        // Tenta enviar o email e registra o resultado
        $resultado = wp_mail($admin_email, $assunto, $mensagem, $headers);
        
        // Log para debug
        if (!$resultado) {
            error_log('BEHEMP Plugin: Falha ao enviar notificação admin para ' . $admin_email);
        } else {
            error_log('BEHEMP Plugin: Notificação admin enviada com sucesso para ' . $admin_email);
        }
        
        return $resultado;
    }
    
    private function enviar_email_alternativo($destinatario, $assunto, $mensagem) {
        // Método 1: Função mail() do PHP diretamente
        $headers = array(
            'MIME-Version: 1.0',
            'Content-type: text/html; charset=UTF-8',
            'From: Sistema de Agendamentos <noreply@' . $_SERVER['HTTP_HOST'] . '>',
            'Reply-To: medicos@behemp.org',
            'X-Mailer: PHP/' . phpversion()
        );
        
        $headers_string = implode("\r\n", $headers);
        
        $resultado = mail($destinatario, $assunto, $mensagem, $headers_string);
        
        if ($resultado) {
            error_log('Greens Plugin: Email alternativo enviado com sucesso para ' . $destinatario);
            return true;
        } else {
            error_log('Greens Plugin: Falha no envio alternativo para ' . $destinatario);
            
            // Método 2: API externa como último recurso
            return $this->enviar_via_api_externa($destinatario, $assunto, $mensagem);
        }
    }
    
    private function enviar_via_api_externa($destinatario, $assunto, $mensagem) {
        // Implementação usando FormSubmit (serviço gratuito de envio de emails)
        $endpoint = 'https://formsubmit.co/ajax/' . urlencode($destinatario);
        
        $data = array(
            'subject' => $assunto,
            'message' => strip_tags($mensagem), // Remove HTML para compatibilidade
            'email' => 'noreply@' . $_SERVER['HTTP_HOST'],
            '_captcha' => 'false',
            '_template' => 'basic'
        );
        
        $response = wp_remote_post($endpoint, array(
            'body' => $data,
            'headers' => array(
                'Content-Type' => 'application/x-www-form-urlencoded',
                'Accept' => 'application/json'
            ),
            'timeout' => 30,
            'sslverify' => false
        ));
        
        if (is_wp_error($response)) {
            error_log('Greens Plugin: Erro na API externa - ' . $response->get_error_message());
            return $this->enviar_via_webhook($destinatario, $assunto, $mensagem);
        }
        
        $response_code = wp_remote_retrieve_response_code($response);
        $response_body = wp_remote_retrieve_body($response);
        
        if ($response_code == 200) {
            error_log('Greens Plugin: Email enviado via API externa para ' . $destinatario);
            return true;
        } else {
            error_log('Greens Plugin: Falha na API externa - Código: ' . $response_code . ' Resposta: ' . $response_body);
            return $this->enviar_via_webhook($destinatario, $assunto, $mensagem);
        }
    }
    
    private function enviar_via_webhook($destinatario, $assunto, $mensagem) {
        // Método 3: Webhook personalizado (pode ser configurado pelo usuário)
        $webhook_url = get_option('greens_webhook_email', '');
        
        if (empty($webhook_url)) {
            // Se não há webhook configurado, usa um serviço de notificação simples
            return $this->notificar_via_telegram($destinatario, $assunto, $mensagem);
        }
        
        $data = array(
            'to' => $destinatario,
            'subject' => $assunto,
            'message' => $mensagem,
            'timestamp' => time(),
            'source' => 'greens-agendamento-pro'
        );
        
        $response = wp_remote_post($webhook_url, array(
            'body' => json_encode($data),
            'headers' => array(
                'Content-Type' => 'application/json'
            ),
            'timeout' => 15
        ));
        
        if (!is_wp_error($response) && wp_remote_retrieve_response_code($response) == 200) {
            error_log('Greens Plugin: Email enviado via webhook para ' . $destinatario);
            return true;
        }
        
        return false;
    }
    
    private function notificar_via_telegram($destinatario, $assunto, $mensagem) {
        // Método 4: Notificação via Telegram (como último recurso)
        $bot_token = get_option('greens_telegram_bot_token', '');
        $chat_id = get_option('greens_telegram_chat_id', '');
        
        if (empty($bot_token) || empty($chat_id)) {
            // Se não há Telegram configurado, salva no banco para envio manual
            return $this->enviar_email_fallback($destinatario, $assunto, $mensagem);
        }
        
        $texto = "🔔 *Novo Email para Envio*\n\n";
        $texto .= "*Para:* " . $destinatario . "\n";
        $texto .= "*Assunto:* " . $assunto . "\n\n";
        $texto .= "*Mensagem:*\n" . strip_tags($mensagem);
        
        $url = "https://api.telegram.org/bot{$bot_token}/sendMessage";
        
        $response = wp_remote_post($url, array(
            'body' => array(
                'chat_id' => $chat_id,
                'text' => $texto,
                'parse_mode' => 'Markdown'
            ),
            'timeout' => 10
        ));
        
        if (!is_wp_error($response) && wp_remote_retrieve_response_code($response) == 200) {
            error_log('Greens Plugin: Notificação enviada via Telegram para ' . $destinatario);
            return true;
        }
        
        return false;
    }
    
    private function enviar_email_fallback($destinatario, $assunto, $mensagem) {
        // Último recurso: salva no banco para envio manual ou usa serviço externo
        global $wpdb;
        
        $table_name = $wpdb->prefix . 'greens_emails_pendentes';
        
        // Cria tabela se não existir
        $wpdb->query("CREATE TABLE IF NOT EXISTS $table_name (
            id int(11) NOT NULL AUTO_INCREMENT,
            destinatario varchar(255) NOT NULL,
            assunto varchar(255) NOT NULL,
            mensagem text NOT NULL,
            data_criacao datetime DEFAULT CURRENT_TIMESTAMP,
            enviado tinyint(1) DEFAULT 0,
            PRIMARY KEY (id)
        )");
        
        // Salva email para tentativa posterior
        $wpdb->insert(
            $table_name,
            array(
                'destinatario' => $destinatario,
                'assunto' => $assunto,
                'mensagem' => $mensagem
            ),
            array('%s', '%s', '%s')
        );
        
        error_log('Greens Plugin: Email salvo para envio posterior - ' . $destinatario);
    }
    
    private function get_email_confirmacao_content($nome, $data, $horario, $google_meet_link) {
        $data_formatada = date('d/m/Y', strtotime($data));
        
        return '
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; background: #f8f9fa; padding: 20px;">
            <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #E41B1C; margin: 0; font-size: 28px;">✅ Consulta Médica Confirmada!</h1>
                </div>
                
                <p style="font-size: 16px; color: #333; margin-bottom: 20px;">Olá <strong>' . $nome . '</strong>,</p>
                
                <p style="font-size: 16px; color: #333; margin-bottom: 25px;">Sua consulta médica foi agendada com sucesso! Nossa equipe médica especializada está pronta para atendê-lo.</p>
                
                <div style="background: #fff5f5; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #E41B1C;">
                    <h3 style="color: #E41B1C; margin: 0 0 15px 0;">📅 Detalhes da sua Consulta</h3>
                    <p style="margin: 8px 0; font-size: 16px;"><strong>📅 Data:</strong> ' . $data_formatada . '</p>
                    <p style="margin: 8px 0; font-size: 16px;"><strong>🕐 Horário:</strong> ' . $horario . '</p>
                    <p style="margin: 8px 0; font-size: 16px;"><strong>👨‍⚕️ Modalidade:</strong> Consulta Online (Google Meet)</p>
                    <p style="margin: 8px 0; font-size: 16px;"><strong>⏱️ Duração:</strong> Aproximadamente 30 minutos</p>
                </div>
                
                <div style="background: #e7f3ff; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #2196F3;">
                    <h3 style="color: #1976D2; margin: 0 0 15px 0;">💻 Como participar da consulta</h3>
                    <p style="margin: 8px 0; font-size: 14px;">No horário agendado, clique no botão abaixo para entrar na sala virtual:</p>
                    <div style="text-align: center; margin: 20px 0;">
                        <a href="' . $google_meet_link . '" style="display: inline-block; background: #E41B1C; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 10px 0;">🎥 Entrar na Consulta Online</a>
                    </div>
                    <p style="margin: 8px 0; font-size: 14px; color: #666;">💡 <strong>Dica:</strong> Teste sua câmera e microfone antes da consulta para garantir uma melhor experiência.</p>
                </div>
                
                <div style="background: #f0f8f0; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #4CAF50;">
                    <h3 style="color: #388E3C; margin: 0 0 15px 0;">📋 Prepare-se para a consulta</h3>
                    <ul style="margin: 10px 0; padding-left: 20px; color: #333;">
                        <li style="margin: 5px 0;">📄 Tenha em mãos seus exames recentes</li>
                        <li style="margin: 5px 0;">💊 Lista de medicamentos que você usa atualmente</li>
                        <li style="margin: 5px 0;">📝 Anote suas dúvidas e sintomas</li>
                        <li style="margin: 5px 0;">🆔 Documento de identidade</li>
                    </ul>
                </div>
                
                <div style="text-align: center; margin: 30px 0; padding: 20px; background: #fafafa; border-radius: 8px;">
                    <p style="color: #E41B1C; font-size: 18px; font-weight: bold; margin: 0;">Equipe Médica BEHEMP</p>
                    <p style="color: #666; font-size: 14px; margin: 5px 0;">Cuidando da sua saúde com excelência</p>
                    <p style="color: #666; font-size: 14px; margin: 5px 0;">📧 medicos@behemp.org</p>
                </div>
                
                <div style="text-align: center; margin: 20px 0;">
                    <p style="color: #999; font-size: 12px;">Se precisar reagendar ou cancelar, entre em contato conosco com antecedência.</p>
                </div>
            </div>
        </div>';
    }
    
    private function get_email_admin_content($nome, $email, $telefone, $prescritor, $data, $horario, $google_meet_link) {
        $data_formatada = date('d/m/Y', strtotime($data));
        $prescritor_texto = ($prescritor === 'sim') ? 'Sim, já prescreve canabinoides' : 'Não, ainda não prescreve';
        
        return '
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; background: #f8f9fa; padding: 20px;">
            <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #E41B1C; margin: 0; font-size: 28px;">🔔 Nova Consulta Agendada</h1>
                    <p style="color: #666; font-size: 14px; margin: 10px 0;">Sistema de Agendamentos BEHEMP</p>
                </div>
                
                <div style="background: #fff5f5; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #E41B1C;">
                    <h3 style="color: #E41B1C; margin: 0 0 15px 0;">👤 Dados do Paciente</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px 0; font-weight: bold; color: #333; width: 30%;">Nome:</td>
                            <td style="padding: 8px 0; color: #333;">' . $nome . '</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; font-weight: bold; color: #333;">Email:</td>
                            <td style="padding: 8px 0; color: #333;"><a href="mailto:' . $email . '" style="color: #E41B1C; text-decoration: none;">' . $email . '</a></td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; font-weight: bold; color: #333;">Telefone:</td>
                            <td style="padding: 8px 0; color: #333;"><a href="tel:' . $telefone . '" style="color: #E41B1C; text-decoration: none;">' . $telefone . '</a></td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; font-weight: bold; color: #333;">Prescritor:</td>
                            <td style="padding: 8px 0; color: #333;">' . $prescritor_texto . '</td>
                        </tr>
                    </table>
                </div>
                
                <div style="background: #e7f3ff; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #2196F3;">
                    <h3 style="color: #1976D2; margin: 0 0 15px 0;">📅 Detalhes da Consulta</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px 0; font-weight: bold; color: #333; width: 30%;">📅 Data:</td>
                            <td style="padding: 8px 0; color: #333;">' . $data_formatada . '</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; font-weight: bold; color: #333;">🕐 Horário:</td>
                            <td style="padding: 8px 0; color: #333;">' . $horario . '</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; font-weight: bold; color: #333;">💻 Modalidade:</td>
                            <td style="padding: 8px 0; color: #333;">Consulta Online (Google Meet)</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; font-weight: bold; color: #333;">⏱️ Duração:</td>
                            <td style="padding: 8px 0; color: #333;">30 minutos</td>
                        </tr>
                    </table>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="' . $google_meet_link . '" style="display: inline-block; background: #E41B1C; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 10px 5px;">🎥 Entrar na Consulta</a>
                    <a href="mailto:' . $email . '" style="display: inline-block; background: #2196F3; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 10px 5px;">📧 Contatar Paciente</a>
                </div>
                
                <div style="background: #f0f8f0; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #4CAF50;">
                    <h3 style="color: #388E3C; margin: 0 0 15px 0;">📋 Informações Importantes</h3>
                    <ul style="margin: 10px 0; padding-left: 20px; color: #333;">
                        <li style="margin: 5px 0;">✅ Paciente receberá email de confirmação automaticamente</li>
                        <li style="margin: 5px 0;">🔔 Lembrete será enviado 1 hora antes da consulta</li>
                        <li style="margin: 5px 0;">📱 Link do Google Meet estará disponível para ambos</li>
                        <li style="margin: 5px 0;">📝 Histórico será registrado no sistema</li>
                    </ul>
                </div>
                
                <div style="background: #fff3e0; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #FF9800;">
                    <h3 style="color: #F57C00; margin: 0 0 15px 0;">⚠️ Ações Recomendadas</h3>
                    <ul style="margin: 10px 0; padding-left: 20px; color: #333;">
                        <li style="margin: 5px 0;">📋 Revisar histórico médico do paciente (se disponível)</li>
                        <li style="margin: 5px 0;">🧪 Verificar exames e medicamentos atuais</li>
                        <li style="margin: 5px 0;">💻 Testar equipamentos 15 minutos antes</li>
                        <li style="margin: 5px 0;">📞 Ter contato de backup em caso de problemas técnicos</li>
                    </ul>
                </div>
                
                <div style="text-align: center; margin: 30px 0; padding: 20px; background: #fafafa; border-radius: 8px;">
                    <p style="color: #E41B1C; font-size: 18px; font-weight: bold; margin: 0;">Sistema de Agendamentos BEHEMP</p>
                    <p style="color: #666; font-size: 14px; margin: 5px 0;">Notificação automática - ' . date('d/m/Y H:i') . '</p>
                    <p style="color: #666; font-size: 14px; margin: 5px 0;">📧 medicos@behemp.org | 🌐 behemp.org</p>
                </div>
                
                <div style="text-align: center; margin: 20px 0;">
                    <p style="color: #999; font-size: 12px;">Este email foi gerado automaticamente pelo sistema de agendamentos.</p>
                    <p style="color: #999; font-size: 12px;">Para suporte técnico, entre em contato com a equipe de TI.</p>
                </div>
            </div>
        </div>';
    }
    
    public function configurar_phpmailer($phpmailer) {
        // Configurações específicas para Gmail API
        $gmail_api_enabled = get_option('greens_gmail_api_enabled', false);
        
        if ($gmail_api_enabled) {
            // Se Gmail API está habilitada, otimiza para funcionar com ela
            $phpmailer->isSMTP();
            $phpmailer->Host = 'smtp.gmail.com';
            $phpmailer->SMTPAuth = true;
            $phpmailer->Port = 587;
            $phpmailer->SMTPSecure = 'tls';
            
            // Configurações específicas para Gmail API
            $phpmailer->SMTPOptions = array(
                'ssl' => array(
                    'verify_peer' => false,
                    'verify_peer_name' => false,
                    'allow_self_signed' => true
                )
            );
            
            // Define remetente padrão
            $from_email = get_option('greens_gmail_from_email', 'medicos@behemp.org');
            $from_name = get_option('greens_gmail_from_name', 'Sistema de Agendamentos');
            
            if (!$phpmailer->From) {
                $phpmailer->setFrom($from_email, $from_name);
            }
            
            error_log('Greens Plugin: PHPMailer configurado para Gmail API');
        } else {
            // Configurações padrão para outros métodos
            $phpmailer->isMail(); // Usa a função mail() do PHP
        }
        
        // Configurações universais
        $phpmailer->CharSet = 'UTF-8';
        $phpmailer->Encoding = 'base64';
        $phpmailer->isHTML(true);
        
        // Headers adicionais para melhor entrega
        $phpmailer->addCustomHeader('X-Mailer', 'Greens Agendamento Pro');
        $phpmailer->addCustomHeader('X-Priority', '3');
        
        error_log('Greens Plugin: PHPMailer configurado - Gmail API: ' . ($gmail_api_enabled ? 'Sim' : 'Não'));
    }
    
    public function admin_menu() {
        add_menu_page(
            'Greens Agendamentos',
            'Agendamentos',
            'manage_options',
            'greens-agendamentos',
            array($this, 'admin_page_agendamentos'),
            'dashicons-calendar-alt',
            30
        );
        
        add_submenu_page(
            'greens-agendamentos',
            'Configurações',
            'Configurações',
            'manage_options',
            'greens-configuracoes',
            array($this, 'admin_page_configuracoes')
        );
        
        add_submenu_page(
            'greens-agendamentos',
            'Debug & Limpeza',
            'Debug & Limpeza',
            'manage_options',
            'greens-debug',
            array($this, 'admin_page_debug')
        );
        
        add_submenu_page(
            'greens-agendamentos',
            'Debug de Emails',
            'Debug de Emails',
            'manage_options',
            'greens-debug-emails',
            array($this, 'admin_page_debug_emails')
        );
    }
    
    public function admin_page_debug() {
        // Processar ações de limpeza
        if (isset($_POST['limpar_agendamentos']) && wp_verify_nonce($_POST['_wpnonce'], 'greens_debug_action')) {
            global $wpdb;
            $table_name = $wpdb->prefix . 'greens_agendamentos';
            $deleted = $wpdb->query("DELETE FROM $table_name WHERE status != 'agendado' OR data_reuniao < CURDATE()");
            echo '<div class="notice notice-success"><p>Limpeza concluída! ' . $deleted . ' registros removidos.</p></div>';
        }
        
        if (isset($_POST['resetar_horarios']) && wp_verify_nonce($_POST['_wpnonce'], 'greens_debug_action')) {
            global $wpdb;
            $table_name = $wpdb->prefix . 'greens_agendamentos';
            $wpdb->query("DELETE FROM $table_name");
            echo '<div class="notice notice-success"><p>Todos os agendamentos foram removidos!</p></div>';
        }
        
        // Estatísticas
        global $wpdb;
        $table_name = $wpdb->prefix . 'greens_agendamentos';
        $total_agendamentos = $wpdb->get_var("SELECT COUNT(*) FROM $table_name");
        $agendamentos_hoje = $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $table_name WHERE data_reuniao = %s", date('Y-m-d')));
        $agendamentos_futuros = $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $table_name WHERE data_reuniao > %s", date('Y-m-d')));
        
        ?>
        <div class="wrap">
            <h1>🔧 Debug & Limpeza - Greens Agendamentos</h1>
            
            <div class="card" style="max-width: 800px;">
                <h2>📊 Estatísticas</h2>
                <table class="widefat">
                    <tr><td><strong>Total de agendamentos:</strong></td><td><?php echo $total_agendamentos; ?></td></tr>
                    <tr><td><strong>Agendamentos hoje:</strong></td><td><?php echo $agendamentos_hoje; ?></td></tr>
                    <tr><td><strong>Agendamentos futuros:</strong></td><td><?php echo $agendamentos_futuros; ?></td></tr>
                    <tr><td><strong>Google Calendar habilitado:</strong></td><td><?php echo get_option('greens_google_calendar_enabled') ? '✅ Sim' : '❌ Não'; ?></td></tr>
                    <tr><td><strong>Refresh Token configurado:</strong></td><td><?php echo get_option('greens_google_refresh_token') ? '✅ Sim' : '❌ Não'; ?></td></tr>
                </table>
            </div>
            
            <div class="card" style="max-width: 800px; margin-top: 20px;">
                <h2>🧹 Ferramentas de Limpeza</h2>
                <p><strong>⚠️ ATENÇÃO:</strong> Essas ações são irreversíveis!</p>
                
                <form method="post" style="margin: 20px 0;">
                    <?php wp_nonce_field('greens_debug_action'); ?>
                    <button type="submit" name="limpar_agendamentos" class="button button-secondary" 
                            onclick="return confirm('Remover agendamentos antigos e cancelados?')">
                        🗑️ Limpar Agendamentos Antigos
                    </button>
                    <p class="description">Remove agendamentos cancelados e com data passada.</p>
                </form>
                
                <form method="post" style="margin: 20px 0;">
                    <?php wp_nonce_field('greens_debug_action'); ?>
                    <button type="submit" name="resetar_horarios" class="button button-primary" 
                            onclick="return confirm('⚠️ CUIDADO! Isso vai remover TODOS os agendamentos. Confirma?')">
                        🔄 RESETAR TUDO
                    </button>
                    <p class="description"><strong>CUIDADO:</strong> Remove todos os agendamentos do banco de dados.</p>
                </form>
            </div>
            
            <div class="card" style="max-width: 800px; margin-top: 20px;">
                <h2>🐛 Logs de Debug</h2>
                <p>Para ver os logs de debug, verifique o arquivo <code>wp-content/debug.log</code> do WordPress.</p>
                <p>Os logs incluem informações sobre:</p>
                <ul>
                    <li>Consultas ao banco de dados</li>
                    <li>Integração com Google Calendar</li>
                    <li>Horários ocupados encontrados</li>
                    <li>Erros de API</li>
                </ul>
            </div>
        </div>
        <?php
    }
    
    public function admin_page_agendamentos() {
        global $wpdb;
        $table_name = $wpdb->prefix . 'greens_agendamentos';
        
        // Filtros
        $filtro_data = isset($_GET['filtro_data']) ? sanitize_text_field($_GET['filtro_data']) : '';
        $filtro_status = isset($_GET['filtro_status']) ? sanitize_text_field($_GET['filtro_status']) : '';
        
        $where_clauses = array();
        $where_values = array();
        
        if (!empty($filtro_data)) {
            $where_clauses[] = "data_reuniao = %s";
            $where_values[] = $filtro_data;
        }
        
        if (!empty($filtro_status)) {
            $where_clauses[] = "status = %s";
            $where_values[] = $filtro_status;
        }
        
        $where_sql = '';
        if (!empty($where_clauses)) {
            $where_sql = 'WHERE ' . implode(' AND ', $where_clauses);
        }
        
        $query = "SELECT * FROM $table_name $where_sql ORDER BY created_at DESC";
        
        if (!empty($where_values)) {
            $agendamentos = $wpdb->get_results($wpdb->prepare($query, $where_values));
        } else {
            $agendamentos = $wpdb->get_results($query);
        }
        
        // Estatísticas
        $total_agendamentos = $wpdb->get_var("SELECT COUNT(*) FROM $table_name");
        $agendamentos_hoje = $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $table_name WHERE data_reuniao = %s", date('Y-m-d')));
        $prescritores = $wpdb->get_var("SELECT COUNT(*) FROM $table_name WHERE tipo_prescritor = 'sim'");
        
        include GREENS_PRO_PLUGIN_PATH . 'templates/admin-agendamentos.php';
    }
    
    public function admin_page_configuracoes() {
        if (isset($_POST['submit'])) {
            // Salva configurações
            update_option('greens_admin_email', sanitize_email($_POST['greens_admin_email']));
            update_option('greens_ebook_url', esc_url_raw($_POST['greens_ebook_url']));
            update_option('greens_catalogo_url', esc_url_raw($_POST['greens_catalogo_url']));
            update_option('greens_horario_inicio', sanitize_text_field($_POST['greens_horario_inicio']));
            update_option('greens_horario_fim', sanitize_text_field($_POST['greens_horario_fim']));
            update_option('greens_duracao_reuniao', intval($_POST['greens_duracao_reuniao']));
            
            echo '<div class="notice notice-success"><p>Configurações salvas com sucesso!</p></div>';
        }
        
        include GREENS_PRO_PLUGIN_PATH . 'templates/admin-configuracoes.php';
    }
    
    public function admin_page_templates() {
        if (isset($_POST['submit'])) {
            // Salva templates
            update_option('greens_email_template_confirmacao', wp_kses_post($_POST['greens_email_template_confirmacao']));
            update_option('greens_email_template_admin', wp_kses_post($_POST['greens_email_template_admin']));
            
            echo '<div class="notice notice-success"><p>Templates salvos com sucesso!</p></div>';
        }
        
        include GREENS_PRO_PLUGIN_PATH . 'templates/admin-templates.php';
    }
    
    public function ajax_autorizar_google() {
        // Verifica nonce
        if (!wp_verify_nonce($_POST['nonce'], 'greens_admin_nonce')) {
            wp_send_json_error('Erro de segurança');
        }
        
        $client_id = get_option('greens_google_client_id');
        $client_secret = get_option('greens_google_client_secret');
        
        if (empty($client_id)) {
            wp_send_json_error('Por favor, salve as configurações primeiro. Preencha o Client ID e Client Secret e clique em "Salvar Configurações".');
        }
        
        if (empty($client_secret)) {
            wp_send_json_error('Por favor, salve as configurações primeiro. Preencha o Client ID e Client Secret e clique em "Salvar Configurações".');
        }
        
        $redirect_uri = admin_url('admin.php?page=greens-configuracoes');
        
        $auth_url = 'https://accounts.google.com/o/oauth2/auth?' . http_build_query(array(
            'client_id' => $client_id,
            'redirect_uri' => $redirect_uri,
            'scope' => 'https://www.googleapis.com/auth/calendar',
            'response_type' => 'code',
            'access_type' => 'offline',
            'prompt' => 'consent'
        ));
        
        wp_send_json_success(array('auth_url' => $auth_url));
    }
    
    public function ajax_obter_refresh_token() {
        // Verifica nonce
        if (!wp_verify_nonce($_POST['nonce'], 'greens_admin_nonce')) {
            wp_send_json_error('Erro de segurança');
        }
        
        $code = sanitize_text_field($_POST['code']);
        $client_id = get_option('greens_google_client_id');
        $client_secret = get_option('greens_google_client_secret');
        
        if (empty($code) || empty($client_id) || empty($client_secret)) {
            wp_send_json_error('Dados incompletos');
        }
        
        $redirect_uri = admin_url('admin.php?page=greens-configuracoes');
        
        $response = wp_remote_post('https://oauth2.googleapis.com/token', array(
            'body' => array(
                'client_id' => $client_id,
                'client_secret' => $client_secret,
                'code' => $code,
                'grant_type' => 'authorization_code',
                'redirect_uri' => $redirect_uri
            )
        ));
        
        if (is_wp_error($response)) {
            wp_send_json_error('Erro na requisição');
        }
        
        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);
        
        if (isset($data['refresh_token'])) {
            update_option('greens_google_refresh_token', $data['refresh_token']);
            wp_send_json_success('Autorização concluída com sucesso!');
        } else {
            wp_send_json_error('Erro ao obter refresh token: ' . ($data['error_description'] ?? 'Erro desconhecido'));
        }
    }
    
    public function ajax_testar_google_calendar() {
        // Verifica nonce
        if (!wp_verify_nonce($_POST['nonce'], 'greens_admin_nonce')) {
            wp_send_json_error('Erro de segurança');
        }
        
        $client_id = get_option('greens_google_client_id');
        $client_secret = get_option('greens_google_client_secret');
        $refresh_token = get_option('greens_google_refresh_token');
        
        if (empty($client_id) || empty($client_secret) || empty($refresh_token)) {
            wp_send_json_error('Configure todas as credenciais primeiro');
        }
        
        // Testar obtenção de access token
        $access_token = $this->obter_access_token($client_id, $client_secret, $refresh_token);
        
        if (!$access_token) {
            wp_send_json_error('Erro ao obter access token. Verifique as credenciais.');
        }
        
        // Testar listagem de calendários
        $response = $this->fazer_requisicao_google_calendar(
            'GET',
            'https://www.googleapis.com/calendar/v3/users/me/calendarList',
            null,
            $access_token
        );
        
        if ($response && isset($response['items'])) {
            wp_send_json_success('Conexão com Google Calendar estabelecida com sucesso! Encontrados ' . count($response['items']) . ' calendários.');
        } else {
            wp_send_json_error('Erro ao acessar calendários. Verifique as permissões.');
        }
    }
    
    public function admin_page_debug_emails() {
        ?>
        <div class="wrap">
            <h1>🔧 Debug de Emails - Sistema de Agendamentos</h1>
            
            <div style="background: white; padding: 20px; margin: 20px 0; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2>📧 Teste de Envio de Email</h2>
                <p>Use esta ferramenta para diagnosticar problemas de envio de email.</p>
                
                <form id="form-teste-email" style="margin: 20px 0;">
                    <table class="form-table">
                        <tr>
                            <th scope="row">Email de Teste</th>
                            <td>
                                <input type="email" id="email_teste" name="email_teste" class="regular-text" 
                                       placeholder="seu@email.com" required />
                                <p class="description">Digite um email válido para receber o teste</p>
                            </td>
                        </tr>
                    </table>
                    
                    <p class="submit">
                        <button type="button" id="btn-testar-email" class="button button-primary">
                            🧪 Executar Teste de Email
                        </button>
                    </p>
                </form>
                
                <div id="resultado-teste" style="margin-top: 20px; display: none;">
                    <h3>📊 Resultados do Teste</h3>
                    <div id="conteudo-resultado"></div>
                </div>
            </div>
            
            <div style="background: white; padding: 20px; margin: 20px 0; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2>📧 Configurações Gmail API</h2>
                
                <form method="post" action="">
                    <?php wp_nonce_field('greens_gmail_config', '_wpnonce_gmail'); ?>
                    
                    <table class="form-table">
                        <tr>
                            <th scope="row">Habilitar Gmail API</th>
                            <td>
                                <label>
                                    <input type="checkbox" name="greens_gmail_api_enabled" value="1" 
                                           <?php checked(get_option('greens_gmail_api_enabled', false)); ?> />
                                    Usar Gmail API para envio de emails
                                </label>
                                <p class="description">Marque esta opção após configurar a Gmail API no Google Console</p>
                            </td>
                        </tr>
                        <tr>
                            <th scope="row">Email Remetente</th>
                            <td>
                                <input type="email" name="greens_gmail_from_email" class="regular-text" 
                                       value="<?php echo esc_attr(get_option('greens_gmail_from_email', 'medicos@behemp.org')); ?>" 
                                       placeholder="medicos@behemp.org" />
                                <p class="description">Email que aparecerá como remetente</p>
                            </td>
                        </tr>
                        <tr>
                            <th scope="row">Nome Remetente</th>
                            <td>
                                <input type="text" name="greens_gmail_from_name" class="regular-text" 
                                       value="<?php echo esc_attr(get_option('greens_gmail_from_name', 'Sistema de Agendamentos')); ?>" 
                                       placeholder="Sistema de Agendamentos" />
                                <p class="description">Nome que aparecerá como remetente</p>
                            </td>
                        </tr>
                    </table>
                    
                    <p class="submit">
                        <input type="submit" name="salvar_gmail_config" class="button button-primary" value="💾 Salvar Configurações Gmail" />
                    </p>
                </form>
                
                <?php
                if (isset($_POST['salvar_gmail_config']) && wp_verify_nonce($_POST['_wpnonce_gmail'], 'greens_gmail_config')) {
                    update_option('greens_gmail_api_enabled', isset($_POST['greens_gmail_api_enabled']));
                    update_option('greens_gmail_from_email', sanitize_email($_POST['greens_gmail_from_email']));
                    update_option('greens_gmail_from_name', sanitize_text_field($_POST['greens_gmail_from_name']));
                    echo '<div class="notice notice-success"><p>✅ Configurações Gmail salvas com sucesso!</p></div>';
                }
                ?>
                
                <div style="background: #e7f3ff; padding: 15px; border-radius: 5px; margin-top: 20px;">
                    <h4>📋 Status da Gmail API</h4>
                    <p><strong>Projeto Google:</strong> 1029754075170</p>
                    <p><strong>Link de Ativação:</strong> <a href="https://console.developers.google.com/apis/api/gmail.googleapis.com/overview?project=1029754075170" target="_blank">Clique aqui para ativar</a></p>
                    <p><strong>Status Atual:</strong> 
                        <?php 
                        $gmail_enabled = get_option('greens_gmail_api_enabled', false);
                        echo $gmail_enabled ? '<span style="color: green;">✅ Habilitada</span>' : '<span style="color: orange;">⚠️ Desabilitada</span>';
                        ?>
                    </p>
                </div>
            </div>
            
            <div style="background: white; padding: 20px; margin: 20px 0; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2>⚙️ Configurações Avançadas de Email</h2>
                
                <form method="post" action="">
                    <?php wp_nonce_field('greens_email_config', '_wpnonce'); ?>
                    
                    <table class="form-table">
                        <tr>
                            <th scope="row">Webhook de Email</th>
                            <td>
                                <input type="url" name="greens_webhook_email" class="regular-text" 
                                       value="<?php echo esc_attr(get_option('greens_webhook_email', '')); ?>" 
                                       placeholder="https://seu-webhook.com/email" />
                                <p class="description">URL do webhook para envio alternativo de emails</p>
                            </td>
                        </tr>
                        <tr>
                            <th scope="row">Bot Token Telegram</th>
                            <td>
                                <input type="text" name="greens_telegram_bot_token" class="regular-text" 
                                       value="<?php echo esc_attr(get_option('greens_telegram_bot_token', '')); ?>" 
                                       placeholder="123456789:ABCdefGHIjklMNOpqrSTUvwxyz" />
                                <p class="description">Token do bot do Telegram para notificações</p>
                            </td>
                        </tr>
                        <tr>
                            <th scope="row">Chat ID Telegram</th>
                            <td>
                                <input type="text" name="greens_telegram_chat_id" class="regular-text" 
                                       value="<?php echo esc_attr(get_option('greens_telegram_chat_id', '')); ?>" 
                                       placeholder="-1001234567890" />
                                <p class="description">ID do chat/grupo do Telegram para receber notificações</p>
                            </td>
                        </tr>
                    </table>
                    
                    <p class="submit">
                        <input type="submit" name="salvar_config_email" class="button button-primary" value="💾 Salvar Configurações" />
                    </p>
                </form>
                
                <?php
                if (isset($_POST['salvar_config_email']) && wp_verify_nonce($_POST['_wpnonce'], 'greens_email_config')) {
                    update_option('greens_webhook_email', esc_url_raw($_POST['greens_webhook_email']));
                    update_option('greens_telegram_bot_token', sanitize_text_field($_POST['greens_telegram_bot_token']));
                    update_option('greens_telegram_chat_id', sanitize_text_field($_POST['greens_telegram_chat_id']));
                    echo '<div class="notice notice-success"><p>✅ Configurações salvas com sucesso!</p></div>';
                }
                ?>
            </div>
            
            <div style="background: white; padding: 20px; margin: 20px 0; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2>📋 Emails Pendentes</h2>
                <?php
                global $wpdb;
                $table_name = $wpdb->prefix . 'greens_emails_pendentes';
                $emails_pendentes = $wpdb->get_results("SELECT * FROM $table_name WHERE enviado = 0 ORDER BY data_criacao DESC LIMIT 10");
                
                if ($emails_pendentes) {
                    echo '<table class="wp-list-table widefat fixed striped">';
                    echo '<thead><tr><th>Destinatário</th><th>Assunto</th><th>Data</th><th>Ações</th></tr></thead>';
                    echo '<tbody>';
                    foreach ($emails_pendentes as $email) {
                        echo '<tr>';
                        echo '<td>' . esc_html($email->destinatario) . '</td>';
                        echo '<td>' . esc_html($email->assunto) . '</td>';
                        echo '<td>' . esc_html($email->data_criacao) . '</td>';
                        echo '<td><button class="button button-small" onclick="reenviarEmail(' . $email->id . ')">🔄 Reenviar</button></td>';
                        echo '</tr>';
                    }
                    echo '</tbody></table>';
                } else {
                    echo '<p>✅ Nenhum email pendente encontrado.</p>';
                }
                ?>
            </div>
        </div>
        
        <script>
        jQuery(document).ready(function($) {
            $('#btn-testar-email').click(function() {
                var email = $('#email_teste').val();
                if (!email) {
                    alert('Por favor, digite um email válido');
                    return;
                }
                
                $(this).prop('disabled', true).text('🔄 Testando...');
                
                $.post(ajaxurl, {
                    action: 'greens_testar_email',
                    email_teste: email
                }, function(response) {
                    $('#btn-testar-email').prop('disabled', false).text('🧪 Executar Teste de Email');
                    
                    if (response.success) {
                        var html = '<div style="background: #f0f8f0; padding: 15px; border-radius: 5px; border-left: 4px solid #4CAF50;">';
                        html += '<h4>✅ Teste Executado com Sucesso</h4>';
                        html += '<pre>' + JSON.stringify(response.data, null, 2) + '</pre>';
                        html += '</div>';
                        $('#conteudo-resultado').html(html);
                    } else {
                        var html = '<div style="background: #fff5f5; padding: 15px; border-radius: 5px; border-left: 4px solid #f44336;">';
                        html += '<h4>❌ Erro no Teste</h4>';
                        html += '<p>' + response.data + '</p>';
                        html += '</div>';
                        $('#conteudo-resultado').html(html);
                    }
                    
                    $('#resultado-teste').show();
                });
            });
        });
        
        function reenviarEmail(id) {
            if (confirm('Deseja reenviar este email?')) {
                // Implementar reenvio
                alert('Funcionalidade de reenvio será implementada');
            }
        }
        </script>
        <?php
    }
}

// Inicializa o plugin
new GreensAgendamentoPro();

