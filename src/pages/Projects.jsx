import { Link } from "react-router-dom";
import "./Projects.css";

const projects = [
  {
    number: "01",
    slug: "onet",
    type: "Software Development · Automotive",
    title: "ONET",
    description:
      "An automated evaluation tool for analyzing automotive OTA scenarios at the network level using Automotive Ethernet and CAN/FD.",
    stack: [
      "C#",
      "WPF",
      "CAN/FD",
      "Automotive Ethernet",
    ],
    status: "In Progress",
  },
  {
    number: "02",
    slug: "project-02",
    type: "Software Development",
    title: "Project Archive",
    description:
      "A collection of software development projects, engineering work, and technical experiences.",
    stack: [
      "Software",
      "Development",
      "Git",
    ],
    status: "Planning",
  },
  {
    number: "03",
    slug: "project-03",
    type: "Software Development",
    title: "Project 03",
    description:
      "A collection of technical projects and engineering experiences.",
    stack: [
      "Software",
      "Development",
    ],
    status: "Planning",
  },
];

function Projects() {
  return (
    <div className="projects-page">

      {/* ========================= */}
      {/* Page Header */}
      {/* ========================= */}

      <section className="projects-hero">
        <div className="projects-container">

          <div className="projects-hero__label">
            MISSION CONTROL
          </div>

          <h1 className="projects-hero__title">
            Selected Projects
          </h1>

          <p className="projects-hero__description">
            A collection of things I build,
            <br />
            explore, and learn from.
          </p>

          <div className="projects-hero__meta">

            <span>
              <i></i>
              SYSTEM ONLINE
            </span>

            <span>
              Rui Space Lab
            </span>

          </div>

        </div>
      </section>



{/* ========================= */}
{/* Profile */}
{/* ========================= */}

<section className="featured-project">

  <div className="projects-container">

    <div className="section-heading">
      <span>01 / PROFILE</span>
      <h2>About Me</h2>
    </div>

    <article className="featured-project__card">

      {/* Profile Illustration */}

      <div className="featured-project__visual profile-visual">

        <span className="featured-project__number">
          01
        </span>

        <img
          src="/astronaut-profile.png"
          alt="Cute astronaut illustration"
          className="profile-astronaut"
        />

        <span className="profile-decoration profile-star">
          ✦
        </span>

        <span className="profile-decoration profile-planet">
          ✧
        </span>

      </div>


      {/* Profile Information */}

      <div className="featured-project__content">

        <div className="profile-top">

          <span className="project-type">
            SOFTWARE DEVELOPER · AUTOMOTIVE
          </span>

          <span className="profile-status">
            <i></i>
            OPEN TO OPPORTUNITIES
          </span>

        </div>


        <h3>Rui</h3>

        <p className="profile-description">
          A software developer interested in automotive
          technologies, engineering tools, and building
          solutions that make development more efficient
          and enjoyable.
        </p>


        {/* Basic Information */}

        <div className="profile-info">

          <div className="profile-info__item">
            <span>⌘</span>
            <div>
              <small>Role</small>
              <strong>Software Developer</strong>
            </div>
          </div>

          <div className="profile-info__item">
            <span>⌑</span>
            <div>
              <small>Domain</small>
              <strong>Automotive Software</strong>
            </div>
          </div>

        </div>


        {/* Technical Skills */}

        <div className="profile-skills">

          <strong>Core Skills</strong>

          <div className="tech-stack">
            <span>C#</span>
            <span>.NET</span>
            <span>WPF</span>
            <span>MVVM</span>
            <span>CAN/FD</span>
            <span>DoIP</span>
            <span>UDS</span>
            <span>Automotive Ethernet</span>
          </div>

        </div>


        {/* Profile Navigation */}

        <div className="profile-links">

          <a href="#experience">
            <span className="profile-link-icon">▣</span>
            <strong>Experience</strong>
            <small>Work History</small>
            <b>→</b>
          </a>

          <a href="#education">
            <span className="profile-link-icon">◇</span>
            <strong>Education</strong>
            <small>Degree & Certification</small>
            <b>→</b>
          </a>

          <a href="#goals">
            <span className="profile-link-icon">◎</span>
            <strong>Goals</strong>
            <small>Career & Interests</small>
            <b>→</b>
          </a>

          <a href="#contact">
            <span className="profile-link-icon">✉</span>
            <strong>Contact</strong>
            <small>Get in Touch</small>
            <b>→</b>
          </a>

        </div>

      </div>

    </article>

  </div>

</section>



      {/* ========================= */}
      {/* All Projects */}
      {/* ========================= */}

      <section className="all-projects">

        <div className="projects-container">

          <div className="section-heading">
            <span>02 / PROJECTS</span>
            <h2>All Projects</h2>
          </div>


          <div className="projects-grid">

            {projects.map((project) => (

              <Link
                to={`/projects/${project.slug}`}
                className="project-card"
                key={project.number}
              >

                <div className="project-card__top">

                  <span className="project-card__number">
                    {project.number}
                  </span>

                  <span className="project-card__status">
                    {project.status}
                  </span>

                </div>


                <div className="project-card__content">

                  <span className="project-type">
                    {project.type}
                  </span>

                  <h3>
                    {project.title}
                  </h3>

                  <p>
                    {project.description}
                  </p>

                </div>


                <div className="project-card__footer">

                  <div className="tech-stack">

                    {project.stack.map((tech) => (
                      <span key={tech}>
                        {tech}
                      </span>
                    ))}

                  </div>

                  <span className="project-card__arrow">
                    →
                  </span>

                </div>

              </Link>

            ))}

          </div>

        </div>

      </section>


      {/* ========================= */}
      {/* Skills */}
      {/* ========================= */}

      <section className="skills-section">

        <div className="projects-container">

          <div className="section-heading">
            <span>03 / TOOLKIT</span>
            <h2>
              Technologies I Work With
            </h2>
          </div>


          <div className="skills-grid">

            <div className="skill-group">

              <span>
                SOFTWARE DEVELOPMENT
              </span>

              <p>
                C# · WPF · .NET Framework · MVVM
              </p>

            </div>


            <div className="skill-group">

              <span>
                AUTOMOTIVE
              </span>

              <p>
                CAN/FD · Automotive Ethernet · DoIP · UDS
              </p>

            </div>


            <div className="skill-group">

              <span>
                TOOLS
              </span>

              <p>
                Visual Studio · DevExpress WPF · DevOps · Git
              </p>

            </div>

          </div>

        </div>

      </section>

    </div>
  );
}

export default Projects;