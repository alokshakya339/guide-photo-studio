/**
 * Reel cover images. Admin normally saves one when a reel is added; when it didn't, YouTube's own
 * covers stand in: the vertical one (oar2, not always there) and then hqdefault, whose centre is the
 * vertical frame, so object-fit: cover crops off its black side bars.
 */
const yt = (id, name) => `https://i.ytimg.com/vi/${id}/${name}.jpg`;

export const reelSources = (r) => {
  const own = r.thumbnail ? [r.thumbnail] : [];
  if (r.platform === 'instagram') return own.length ? own : [`/images/reels/${r.id}.jpg`];
  return [...own, yt(r.id, 'oar2'), yt(r.id, 'hqdefault')];
};

export const reelThumb = (r) => reelSources(r)[0];

const advance = (img, r) => {
  const list = reelSources(r);
  const i = list.findIndex((u) => img.src === u || img.src.endsWith(u));
  if (i > -1 && i < list.length - 1) img.src = list[i + 1];
};

/**
 * Spread on the <img>: moves on to the next cover when one fails, or when YouTube answers a missing
 * cover with its 120×90 grey placeholder (sent with a 404 that browsers still display).
 */
export const reelImgProps = (r) => ({
  src: reelThumb(r),
  onError: (e) => advance(e.currentTarget, r),
  onLoad: (e) => {
    const img = e.currentTarget;
    if (img.naturalWidth === 120 && img.naturalHeight === 90) advance(img, r);
  },
});

/** For CSS backgrounds (no load errors to catch): a cover that always exists. */
export const reelBackdrop = (r) => r.thumbnail || (r.platform === 'instagram' ? `/images/reels/${r.id}.jpg` : yt(r.id, 'hqdefault'));
