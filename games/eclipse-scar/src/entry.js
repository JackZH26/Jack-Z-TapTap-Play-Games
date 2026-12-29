// The single-file editions run the same geometry builder in a blob worker.
import { launchWorker } from './world/sculpt.js'
if (typeof document === 'undefined') import('./chapter.js')
else {
  launchWorker(document.currentScript)
  import('./main.js')
}
