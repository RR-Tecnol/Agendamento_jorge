import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Agendamento - José Jorge Figueiredo dos Anjos Júnior",
    description: "Sistema de agendamento de reuniões para o Juiz Magistrado José Jorge Figueiredo dos Anjos Júnior",
    keywords: ["agendamento", "magistrado", "justiça", "reunião", "advocacia"],
    viewport: "width=device-width, initial-scale=1, maximum-scale=5",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
            </head>
            <body className="antialiased min-h-screen">
                {children}
            </body>
        </html>
    );
}
