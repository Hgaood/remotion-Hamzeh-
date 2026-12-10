export const BoldFont = "TheBoldFont";

let loading: Promise<void> | null = null;

export const loadBoldFont = () => {
  if (!loading) {
    const font = new FontFace(BoldFont, `url('/theboldfont.ttf') format('truetype')`);
    loading = font.load().then((f) => {
      document.fonts.add(f);
    });
  }
  return loading;
};

// Heavy sans that ships with every OS and covers Arabic too
export const CleanFont = `system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Arabic", Tahoma, sans-serif`;
