import App from './App.jsx'
import About from './About.jsx'
import Contact from './Contact.jsx'

export const routes = [
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/about',
    element: <About />,
  },
  {
    path: '/contact',
    element: <Contact />,
  },
]

