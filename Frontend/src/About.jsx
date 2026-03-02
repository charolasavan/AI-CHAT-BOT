import Navbar from './components/Navbar/Navbar.jsx'
import './App.css'

function About() {
  return (
    <div className="app">
      <Navbar />

      <header className="app-header">
        <h1>About</h1>
        <span className="app-subtitle">Learn more about this AI chat bot</span>
      </header>

      <main className="chat-container about-container">
        <section className="info-card">
          <h2>What is this?</h2>
          <p>
            This is a simple AI chat interface built with React, using a dark, modern
            design. You can type messages, upload files, and connect it to your backend
            to power conversational experiences.
          </p>
        </section>

        <section className="info-card">
          <h2>Tech stack</h2>
          <ul>
            <li>React + Vite for a fast frontend</li>
            <li>React Router for navigation</li>
            <li>Custom CSS for the black theme and layout</li>
          </ul>
        </section>
      </main>
    </div>
  )
}

export default About

