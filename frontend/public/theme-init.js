// Applies the saved/system theme before first paint (external file so CSP can stay script-src 'self').
try {
  var t = localStorage.getItem("theme");
  if (t === "dark" || ((!t || t === "system") && window.matchMedia("(prefers-color-scheme: dark)").matches))
    document.documentElement.classList.add("dark");
} catch (e) {}
