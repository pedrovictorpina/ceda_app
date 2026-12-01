/** Local display preferences shared by every layout, including portaled overlays. */
export function useGlassAppearance() {
  const opacity = useState('glass:opacity', () => 33)
  const allowTransparency = useState('glass:allow-transparency', () => false)
  return { opacity, allowTransparency }
}
