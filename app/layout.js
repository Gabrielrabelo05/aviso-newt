import './globals.css';

export const metadata = {
  title: 'Contagem para Newt',
  description: 'Contagem regressiva ao vivo até a meia-noite de 1º de janeiro de 2027.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
