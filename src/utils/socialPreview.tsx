export const socialPreviewUrl = 'https://chaseroohms.com/social-preview.jpg';
const alt = 'Black-and-white portrait of Chase Roohms in front of an orange circle on a dark background.';

// Helmet reads the meta elements directly from its children.
export const socialPreviewTags = [
  <meta key="og:image" property="og:image" content={socialPreviewUrl} />,
  <meta key="og:image:type" property="og:image:type" content="image/jpeg" />,
  <meta key="og:image:width" property="og:image:width" content="1200" />,
  <meta key="og:image:height" property="og:image:height" content="630" />,
  <meta key="og:image:alt" property="og:image:alt" content={alt} />,
  <meta key="twitter:image" name="twitter:image" content={socialPreviewUrl} />,
  <meta key="twitter:image:alt" name="twitter:image:alt" content={alt} />,
];
