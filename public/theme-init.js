(() => {
  try {
    const theme = localStorage.getItem('theme-hint') || 'auto';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = theme === 'dark' || (theme === 'auto' && prefersDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.backgroundColor = '#121212';
    } else {
      document.documentElement.style.backgroundColor = '#f9fafb';
    }
  } catch (e) {
    document.documentElement.style.backgroundColor = '#f9fafb';
  }
})();
