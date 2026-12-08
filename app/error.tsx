"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="loading">
      <h1>Não foi possível abrir esta tela.</h1>
      <p>Tente carregar os dados novamente.</p>
      <button onClick={reset}>Tentar novamente</button>
    </main>
  );
}
