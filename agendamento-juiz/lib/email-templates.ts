/**
 * HTML email templates for appointment notifications
 */

import { EmailTemplateData } from './types';

const baseStyles = `
    body {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
    }
    .container {
        background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #3b82f6 100%);
        border-radius: 16px;
        padding: 40px;
        color: white;
    }
    .header {
        text-align: center;
        margin-bottom: 30px;
    }
    .logo {
        font-size: 32px;
        font-weight: bold;
        margin-bottom: 10px;
    }
    .card {
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        padding: 24px;
        margin: 20px 0;
    }
    .detail-row {
        display: flex;
        justify-content: space-between;
        padding: 12px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .detail-row:last-child {
        border-bottom: none;
    }
    .label {
        color: rgba(255, 255, 255, 0.7);
        font-size: 14px;
    }
    .value {
        color: white;
        font-weight: 600;
        font-size: 16px;
    }
    .button {
        display: inline-block;
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: white;
        text-decoration: none;
        padding: 14px 32px;
        border-radius: 8px;
        font-weight: 600;
        margin: 20px 0;
        text-align: center;
    }
    .footer {
        text-align: center;
        margin-top: 30px;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
    }
    .highlight {
        background: rgba(251, 191, 36, 0.2);
        padding: 16px;
        border-radius: 8px;
        border-left: 4px solid #f59e0b;
        margin: 20px 0;
    }
`;

export function generateVideoMeetingEmail(data: EmailTemplateData): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmação de Agendamento - Videoconferência</title>
    <style>${baseStyles}</style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">⚖️ José Jorge Figueiredo dos Anjos Júnior</div>
            <p style="font-size: 18px; margin: 0;">Juiz de Direito</p>
        </div>

        <h2 style="text-align: center; margin-bottom: 10px;">✅ Agendamento Confirmado</h2>
        <p style="text-align: center; font-size: 16px; margin-bottom: 30px;">
            Videoconferência via Google Meet
        </p>

        <div class="card">
            <div class="detail-row">
                <span class="label">Nome</span>
                <span class="value">${data.name}</span>
            </div>
            <div class="detail-row">
                <span class="label">Data</span>
                <span class="value">${new Date(data.date).toLocaleDateString('pt-BR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })}</span>
            </div>
            <div class="detail-row">
                <span class="label">Horário</span>
                <span class="value">${data.time}</span>
            </div>
            <div class="detail-row">
                <span class="label">Modalidade</span>
                <span class="value">🎥 Videoconferência</span>
            </div>
        </div>

        <div class="highlight">
            <p style="margin: 0 0 10px 0; font-weight: 600;">📹 Link da Videoconferência:</p>
            <a href="${data.meetLink}" class="button" style="display: block;">
                Entrar na Reunião
            </a>
            <p style="margin: 10px 0 0 0; font-size: 12px; color: rgba(255, 255, 255, 0.7);">
                Ou copie e cole este link no seu navegador:<br>
                <span style="word-break: break-all;">${data.meetLink}</span>
            </p>
        </div>

        <div style="background: rgba(59, 130, 246, 0.2); padding: 16px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px;">
                <strong>💡 Dica:</strong> Recomendamos entrar na reunião com 5 minutos de antecedência para testar áudio e vídeo.
            </p>
        </div>

        <div class="footer">
            <p>ID do Agendamento: ${data.appointmentId}</p>
            <p>Este é um e-mail automático. Por favor, não responda.</p>
            <p>© 2026 José Jorge Figueiredo dos Anjos Júnior - Todos os direitos reservados.</p>
        </div>
    </div>
</body>
</html>
    `;
}

export function generatePresencialMeetingEmail(data: EmailTemplateData): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmação de Agendamento - Presencial</title>
    <style>${baseStyles}</style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">⚖️ José Jorge Figueiredo dos Anjos Júnior</div>
            <p style="font-size: 18px; margin: 0;">Juiz de Direito</p>
        </div>

        <h2 style="text-align: center; margin-bottom: 10px;">✅ Agendamento Confirmado</h2>
        <p style="text-align: center; font-size: 16px; margin-bottom: 30px;">
            Reunião Presencial
        </p>

        <div class="card">
            <div class="detail-row">
                <span class="label">Nome</span>
                <span class="value">${data.name}</span>
            </div>
            <div class="detail-row">
                <span class="label">Data</span>
                <span class="value">${new Date(data.date).toLocaleDateString('pt-BR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })}</span>
            </div>
            <div class="detail-row">
                <span class="label">Horário</span>
                <span class="value">${data.time}</span>
            </div>
            <div class="detail-row">
                <span class="label">Modalidade</span>
                <span class="value">🏢 Presencial</span>
            </div>
        </div>

        <div class="highlight">
            <p style="margin: 0 0 10px 0; font-weight: 600;">📍 Local da Reunião:</p>
            <p style="font-size: 18px; margin: 10px 0; line-height: 1.6;">
                ${data.address}
            </p>
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address || '')}" 
               class="button" 
               style="display: inline-block;">
                📍 Ver no Google Maps
            </a>
        </div>

        <div style="background: rgba(59, 130, 246, 0.2); padding: 16px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; font-weight: 600;">📋 Informações Importantes:</p>
            <ul style="margin: 0; padding-left: 20px; font-size: 14px;">
                <li>Chegue com 10 minutos de antecedência</li>
                <li>Traga um documento de identificação com foto</li>
                <li>Em caso de atraso ou imprevisto, entre em contato</li>
            </ul>
        </div>

        <div class="footer">
            <p>ID do Agendamento: ${data.appointmentId}</p>
            <p>Este é um e-mail automático. Por favor, não responda.</p>
            <p>© 2026 José Jorge Figueiredo dos Anjos Júnior - Todos os direitos reservados.</p>
        </div>
    </div>
</body>
</html>
    `;
}

export function generateCancellationEmail(data: EmailTemplateData): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Agendamento Cancelado</title>
    <style>${baseStyles}</style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">⚖️ José Jorge Figueiredo dos Anjos Júnior</div>
            <p style="font-size: 18px; margin: 0;">Juiz de Direito</p>
        </div>

        <h2 style="text-align: center; margin-bottom: 10px;">❌ Agendamento Cancelado</h2>
        
        <div class="card">
            <div class="detail-row">
                <span class="label">Nome</span>
                <span class="value">${data.name}</span>
            </div>
            <div class="detail-row">
                <span class="label">Data</span>
                <span class="value">${new Date(data.date).toLocaleDateString('pt-BR')}</span>
            </div>
            <div class="detail-row">
                <span class="label">Horário</span>
                <span class="value">${data.time}</span>
            </div>
        </div>

        <div style="background: rgba(239, 68, 68, 0.2); padding: 16px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
            <p style="margin: 0; font-size: 14px;">
                Seu agendamento foi cancelado. Se você não solicitou este cancelamento ou deseja reagendar, entre em contato conosco.
            </p>
        </div>

        <div class="footer">
            <p>ID do Agendamento: ${data.appointmentId}</p>
            <p>Este é um e-mail automático. Por favor, não responda.</p>
            <p>© 2026 José Jorge Figueiredo dos Anjos Júnior - Todos os direitos reservados.</p>
        </div>
    </div>
</body>
</html>
    `;
}
