import App from './App.jsx'
import About from './About.jsx'
import Layout from './Layout.jsx'
import Blog from './Blog.jsx'
import BlogPost from './BlogPost.jsx'
import Disclaimer from './Disclaimer.jsx'

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <App /> },
      { path: 'about', element: <About /> },
      { path: 'blog', element: <Blog /> },
      { path: 'blog/:id', element: <BlogPost /> },
      { path: 'disclaimer', element: <Disclaimer /> },
    ]
  }
]
