/* Ilustrações prontas para Inserir > Imagens (desenhadas para o curso, sem direitos de terceiros). */
(function () {
  'use strict';
  const W = window.W;
  const svg = (c) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="640" height="400">' + c + '</svg>');
  W.IMAGENS = {
    Computador: { src: svg('<rect width="320" height="200" fill="#dbeafe"/><rect y="160" width="320" height="40" fill="#93b4dd"/><rect x="85" y="35" width="150" height="98" rx="8" fill="#1f2937"/><rect x="93" y="43" width="134" height="82" fill="#60a5fa"/><path d="M105 60h60M105 74h90M105 88h76M105 102h50" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M145 133h30l6 24h-42z" fill="#4b5563"/><rect x="120" y="155" width="80" height="8" rx="4" fill="#374151"/><rect x="250" y="142" width="24" height="26" rx="4" fill="#f59e0b"/><path d="M274 148c12 0 12 14 0 14" fill="none" stroke="#f59e0b" stroke-width="4"/>') },
    Livros: { src: svg('<rect width="320" height="200" fill="#fef3c7"/><rect y="160" width="320" height="40" fill="#d6a86a"/><rect x="70" y="60" width="28" height="100" fill="#dc2626"/><rect x="100" y="45" width="34" height="115" fill="#2563eb"/><rect x="136" y="70" width="24" height="90" fill="#16a34a"/><rect x="162" y="52" width="30" height="108" fill="#7c3aed"/><path d="m200 66 26-8 30 100-26 6z" fill="#ea580c"/><path d="M70 78h28M100 62h34M136 86h24M162 70h30" stroke="#fff" stroke-width="4"/>') },
    Montanha: { src: svg('<rect width="320" height="200" fill="#bae6fd"/><circle cx="255" cy="50" r="24" fill="#fde047"/><path d="M0 170 90 60l60 74 44-54 126 90z" fill="#64748b"/><path d="m90 60 24 30-14-4-12 10-14-12-8 5zM194 80l18 18-12-3-8 8-12-7z" fill="#fff"/><rect y="160" width="320" height="40" fill="#22c55e"/><path d="M40 165l12-34 12 34zM268 168l14-40 14 40z" fill="#166534"/>') },
    Equipe: { src: svg('<rect width="320" height="200" fill="#ede9fe"/><g><circle cx="90" cy="78" r="22" fill="#c68642"/><path d="M50 170c0-44 80-44 80 0z" fill="#2563eb"/></g><g><circle cx="230" cy="78" r="22" fill="#8d5524"/><path d="M190 170c0-44 80-44 80 0z" fill="#16a34a"/></g><g><circle cx="160" cy="66" r="26" fill="#f1c27d"/><path d="M112 176c0-54 96-54 96 0z" fill="#dc2626"/></g><rect y="170" width="320" height="30" fill="#a78bfa"/>') },
  };
})();
