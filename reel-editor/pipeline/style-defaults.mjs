// Mirrors src/types.ts defaults so the Node renderer doesn't need TypeScript.
export const defaultStyle = {
  headlineText: "",
  nameText: "Hamzeh",
  nameTitle: "Energy & macro analyst",
  nameSeconds: 4,
  hookText: "",
  hookSeconds: 2.5,
  ctaText: "Follow for more",
  ctaSeconds: 2.5,
  ctaAfter: true,
  showCaptions: true,
  captionChunkMs: 1400,
  captionFontSize: 70,
  captionYPercent: 72,
  captionColor: "#FFFFFF",
  captionHighlightColor: "#FFD400",
  captionStrokeColor: "#000000",
  captionUppercase: false,
  captionFont: "clean",
  captionWordHighlight: true,
  accentColor: "#FFD400",
  showProgressBar: true,
  backgroundColor: "#000000",
};

export const presets = {
  interview: {
    captionUppercase: false,
    captionFont: "clean",
    captionWordHighlight: false,
    // Each translated line is one caption, so don't merge lines
    captionChunkMs: 100,
    captionFontSize: 62,
    captionYPercent: 72,
    showProgressBar: false,
  },
};
