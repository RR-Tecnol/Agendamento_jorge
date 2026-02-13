/**
 * Email service for sending appointment notifications
 * Mock implementation for development - replace with real email service in production
 */

import { EmailTemplateData, EmailStatus } from './types';
import { generateVideoMeetingEmail, generatePresencialMeetingEmail, generateCancellationEmail } from './email-templates';

export interface SendEmailResult {
    success: boolean;
    messageId?: string;
    error?: string;
}

/**
 * Mock email service - logs to console
 * In production, replace with SendGrid, AWS SES, or SMTP
 */
class EmailService {
    private isDevelopment = process.env.NODE_ENV !== 'production';

    async sendVideoMeetingConfirmation(data: EmailTemplateData): Promise<SendEmailResult> {
        const html = generateVideoMeetingEmail(data);

        if (this.isDevelopment) {
            console.log('📧 [MOCK EMAIL] Video Meeting Confirmation');
            console.log('To:', data.name, `<${data.name.toLowerCase().replace(' ', '.')}@email.com>`);
            console.log('Subject: Confirmação de Agendamento - Videoconferência');
            console.log('Meet Link:', data.meetLink);
            console.log('---');

            return {
                success: true,
                messageId: `mock-${Date.now()}`,
            };
        }

        // TODO: Implement real email sending
        // Example with SendGrid:
        // const msg = {
        //     to: data.email,
        //     from: 'noreply@agendamento.com',
        //     subject: 'Confirmação de Agendamento - Videoconferência',
        //     html: html,
        // };
        // await sgMail.send(msg);

        return {
            success: false,
            error: 'Email service not configured for production',
        };
    }

    async sendPresencialMeetingConfirmation(data: EmailTemplateData): Promise<SendEmailResult> {
        const html = generatePresencialMeetingEmail(data);

        if (this.isDevelopment) {
            console.log('📧 [MOCK EMAIL] Presencial Meeting Confirmation');
            console.log('To:', data.name, `<${data.name.toLowerCase().replace(' ', '.')}@email.com>`);
            console.log('Subject: Confirmação de Agendamento - Reunião Presencial');
            console.log('Address:', data.address);
            console.log('---');

            return {
                success: true,
                messageId: `mock-${Date.now()}`,
            };
        }

        // TODO: Implement real email sending
        return {
            success: false,
            error: 'Email service not configured for production',
        };
    }

    async sendCancellationNotification(data: EmailTemplateData): Promise<SendEmailResult> {
        const html = generateCancellationEmail(data);

        if (this.isDevelopment) {
            console.log('📧 [MOCK EMAIL] Cancellation Notification');
            console.log('To:', data.name, `<${data.name.toLowerCase().replace(' ', '.')}@email.com>`);
            console.log('Subject: Agendamento Cancelado');
            console.log('---');

            return {
                success: true,
                messageId: `mock-${Date.now()}`,
            };
        }

        // TODO: Implement real email sending
        return {
            success: false,
            error: 'Email service not configured for production',
        };
    }

    async sendAppointmentEmail(data: EmailTemplateData): Promise<SendEmailResult> {
        if (data.modality === 'video') {
            return this.sendVideoMeetingConfirmation(data);
        } else {
            return this.sendPresencialMeetingConfirmation(data);
        }
    }
}

export const emailService = new EmailService();

/**
 * Helper function to determine email status from send result
 */
export function getEmailStatusFromResult(result: SendEmailResult): EmailStatus {
    return result.success ? 'sent' : 'failed';
}
