import './ui/styles.css'
import { mountSmogShieldApp } from './ui/app'

const root = document.querySelector<HTMLElement>('#app')
if (root) {
  mountSmogShieldApp(root)
}
