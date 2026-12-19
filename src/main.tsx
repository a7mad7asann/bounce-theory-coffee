import './styles/tokens.css'
import './index.css'

// Let the browser paint the static page before evaluating React.
function start() {
  void import('./fonts.css').catch(() => { /* System font fallback stays visible. */ })
  void import('./client')
}
if (document.getElementById('root')?.hasChildNodes() && !document.hidden) {
  requestAnimationFrame(() => requestAnimationFrame(start))
} else {
  start()
}
