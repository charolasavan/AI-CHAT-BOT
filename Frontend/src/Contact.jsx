import Navbar from './components/Navbar/Navbar.jsx'
import './App.css'

function Contact() {
  return (
    <div className="app">
      <Navbar />

      <header className="app-header">
        <h1>Contact Us</h1>
        <span className="app-subtitle">We&apos;d love to hear from you</span>
      </header>

      <main className="chat-container contact-container">
        <section className="info-card">
          <h2>Get in touch</h2>
          <p>
            Have questions or feedback about this AI chat bot? Reach out and let us
            know how we can improve it for you.
          </p>
          <div className="contact-details">
            <div>
              <span className="contact-label">Email</span>
              <span className="contact-value">support@example.com</span>
            </div>
            <div>
              <span className="contact-label">Phone</span>
              <span className="contact-value">+1 (000) 000-0000</span>
            </div>
          </div>
        </section>

        <section className="info-card">
          <h2>Send a message</h2>
          <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
            <div className="form-row">
              <input type="text" placeholder="Your name" required />
            </div>
            <div className="form-row">
              <input type="email" placeholder="Your email" required />
            </div>
            <div className="form-row">
              <textarea rows="4" placeholder="Your message" required />
            </div>
            <button type="submit" className="send-button">
              Send Message
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}

export default Contact

