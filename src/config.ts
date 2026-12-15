/** Turns a path inside public/ into a URL that also works in a subfolder. */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')

/** Values to fill in before launch. */
export const config = {
  /** The contact form opens an email to this address. */
  contactEmail: 'hello@example.com',
  /** Leave empty to hide the link. */
  linkedinUrl: '',
  /** For example '/media/tracking.mp4'. While null, an illustration is shown instead. */
  trackingVideo: null as string | null,
}
