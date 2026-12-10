export const BoldFont = "TheBoldFont";

let loading: Promise<void> | null = null;

let fontUrl = "/theboldfont.ttf";
// The command-line renderer serves files from another place
export const setBoldFontUrl = (url: string) => {
  fontUrl = url;
};

export const loadBoldFont = () => {
  if (!loading) {
    const font = new FontFace(BoldFont, `url('${fontUrl}') format('truetype')`);
    loading = font.load().then((f) => {
      document.fonts.add(f);
    });
  }
  return loading;
};

// Heavy sans that ships with every OS and covers Arabic too
export const CleanFont = `system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Arabic", Tahoma, sans-serif`;
