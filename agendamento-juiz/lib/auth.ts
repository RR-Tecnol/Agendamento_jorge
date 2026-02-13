'use client';

/**
 * Simple authentication utilities for admin access
 * For production, replace with proper authentication system
 */

export interface AdminCredentials {
    email: string;
    password: string;
}

// Default admin credentials (should be in environment variables in production)
const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@agendamento.com';
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123';

export function validateCredentials(credentials: AdminCredentials): boolean {
    return credentials.email === ADMIN_EMAIL && credentials.password === ADMIN_PASSWORD;
}

export function setAdminSession(): void {
    if (typeof window !== 'undefined') {
        sessionStorage.setItem('admin_authenticated', 'true');
        sessionStorage.setItem('admin_login_time', new Date().toISOString());
    }
}

export function clearAdminSession(): void {
    if (typeof window !== 'undefined') {
        sessionStorage.removeItem('admin_authenticated');
        sessionStorage.removeItem('admin_login_time');
    }
}

export function isAdminAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('admin_authenticated') === 'true';
}

export function requireAuth(callback: () => void): void {
    if (!isAdminAuthenticated()) {
        if (typeof window !== 'undefined') {
            window.location.href = '/admin';
        }
    } else {
        callback();
    }
}
