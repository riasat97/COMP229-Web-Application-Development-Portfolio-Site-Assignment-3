import { Link } from 'react-router-dom'

function AboutPage() {
  return (
    <main className="content-page about-page">
      <section className="page-heading">
        <p className="terminal-label">$ ABOUT</p>
        <h1>About <span>Me</span></h1>
      </section>

      <section className="about-identity">
        <div className="profile-panel" aria-label="Riasat Raihan Noor profile">
          <div className="profile-frame">
            <img src="/profile.png" alt="Riasat Raihan Noor" />
          </div>
          <div className="profile-status"><span className="status-dot" /> Open for frontend opportunities</div>
        </div>
        <div className="about-copy">
          <p className="terminal-label">ABOUT</p>
          <h2>Agile web developer building practical, polished digital experiences.</h2>
          <p>
            I&apos;m Riasat Raihan Noor, a Toronto-based Centennial College student
            and Agile Web Developer with experience in government and private
            commercial environments. I specialize in frontend development, API
            design, and UI/UX implementation.
          </p>
          <p>
            My toolkit combines JavaScript, React.js, modern CSS frameworks,
            RESTful APIs, ORM, and Azure cloud services. I enjoy collaborating
            across disciplines, conducting usability testing, and delivering
            scalable software solutions on tight deadlines.
          </p>
          <div className="about-facts">
            <div><span>ROLE</span><strong>Agile Web Developer</strong></div>
            <div><span>LOCATION</span><strong>Toronto, Canada</strong></div>
            <div><span>FOCUS</span><strong>Frontend &amp; API Design</strong></div>
          </div>
          <div className="about-actions">
            <a className="outline-button" href="mailto:riasatraihan97@gmail.com">✉&nbsp; Gmail Me</a>
            <a className="outline-button email-button" href="mailto:riasatraihan97@gmail.com">✉&nbsp; riasatraihan97@gmail.com</a>
            <a className="outline-button" href="https://drive.google.com/file/d/1N963P3ho796E_-91-FS3-J94CKEutfMo/view?usp=sharing" target="_blank" rel="noreferrer">▧&nbsp; Resume</a>
          </div>
          <div className="about-links">
            <a href="https://github.com/riasat97" rel="noreferrer" target="_blank">⌘ GitHub</a>
            <a href="https://www.linkedin.com/in/riasat-raihan/" rel="noreferrer" target="_blank">in LinkedIn</a>
            <a href="https://riasatraihan-4f261.web.app/" rel="noreferrer" target="_blank">↗ Portfolio</a>
            <span>⌖ Toronto, Canada</span>
          </div>
          <div className="about-callout">
            <p className="terminal-label">CALL TO ACTION</p>
            <p>Have an idea or frontend challenge? Let&apos;s discuss and build it together.</p>
            <div>
              <Link className="filled-button" to="/contact">✉ &nbsp; Contact Me</Link>
              <Link className="outline-button" to="/contact">▣ &nbsp; Book a Call <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="about-details">
        <div className="about-details-heading">
          <p className="terminal-label">WORK &amp; EDUCATION</p>
          <h2>A quick snapshot of my professional journey, academic background, and the tools I use to build polished digital experiences.</h2>
        </div>
        <div className="about-details-content">
          <div className="experience-column">
            <p className="panel-label">▣ &nbsp; EXPERIENCE</p>
            <div className="experience-list">
              <article>
                <div className="experience-heading">
                  <span className="timeline-label">JUNE 2019 — MAY 2024</span>
                  <span className="experience-type">Government</span>
                </div>
                <h3>Assistant Programmer · DoICT, ICT Division</h3>
                <p>Contributed to government digital services, responsive interfaces, RESTful API integration, validation, role-based access control, and Laravel/MySQL applications.</p>
              </article>
              <article>
                <div className="experience-heading">
                  <span className="timeline-label">MAY 2024 — AUGUST 2024</span>
                  <span className="experience-type">Canada</span>
                </div>
                <h3>.NET Core Developer Trainee · ComIT</h3>
                <p>Designed REST APIs, used Entity Framework for data modeling, and worked with Azure DevOps CI/CD and unit testing in Agile workflows.</p>
              </article>
              <article>
                <div className="experience-heading">
                  <span className="timeline-label">MARCH 2015 — JULY 2017</span>
                  <span className="experience-type">Commercial</span>
                </div>
                <h3>Software Engineer · Chorki Ltd</h3>
                <p>Developed responsive components for a multi-vendor eCommerce platform and integrated payment gateways and messaging services through RESTful APIs.</p>
              </article>
            </div>
          </div>
          <div className="details-sidebar">
            <article>
              <p className="panel-label">⌂ &nbsp; EDUCATION</p>
              <h3>Advanced Diploma · Centennial College</h3>
              <p>Software Engineering Technology — AI, Fast-Track.<br />Toronto, ON · Fall 2026–Present.</p>
              <h3>B.Sc. · Ahsanullah University</h3>
              <p>Computer Science &amp; Engineering · WES Canadian equivalency available.</p>
            </article>
            <article>
              <p className="panel-label">▱ &nbsp; CERTIFICATIONS</p>
              <h3>Azure Fundamentals &amp; Microsoft credentials</h3>
              <p>Azure Fundamentals, .NET Core, database integration, C#, security, serverless applications, and full-stack foundations.</p>
            </article>
            <article>
              <p className="panel-label">▱ &nbsp; CORE TOOLKIT</p>
              <div className="skill-list">
                {['React', 'JavaScript', 'Node.js', 'Express', 'MongoDB', 'Laravel', 'HTML5', 'CSS3', 'Python', '.NET Core'].map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  )
}

export default AboutPage
