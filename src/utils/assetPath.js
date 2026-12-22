// story.json usa path assoluti dalla radice (es. "/images/foo.png") perché l'app
// vive storicamente alla radice del dominio (Vercel/Netlify). Su un deploy
// in un sottopercorso (es. GitHub Pages: username.github.io/repo/) questi path
// andrebbero invece preceduti dal base configurato in vite.config.js.
// import.meta.env.BASE_URL riflette quel base ("/" di default) ed è sempre
// terminato da uno slash, quindi basta concatenare rimuovendo lo slash iniziale.
export const withBase = (path) => {
  if (!path) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
};
