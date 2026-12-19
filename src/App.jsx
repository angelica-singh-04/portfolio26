import Header from "./components/Header.jsx";
import Work from "./components/Work.jsx";
import Writing, { WritingArchive } from "./components/Writing.jsx";
import Experiments from "./components/Experiments.jsx";
import Testimonials from "./components/Testimonials.jsx";
import Footer from "./components/Footer.jsx";
import WorkGallery from "./components/WorkGallery.jsx";
import ProjectDetail from "./components/ProjectDetail.jsx";
import AboutPage from "./components/AboutPage.jsx";
import { playClick } from "./sound.js";
import { projects } from "./data.js";

const projectRouteAliases = {
  "/work/avelia": "/work/airly",
  "/work/zomato": "/work/zomato-meal-planner",
};

// Experiments is hidden for now. Change to true to bring it back.
const SHOW_EXPERIMENTS = false;

// The whole page: sections stacked top to bottom.
export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";

  if (path === "/about") {
    return <AboutPage />;
  }

  if (path === "/writing") {
    return (
      <main className="writing-archive-page" onClick={playClick}>
        <WritingArchive />
      </main>
    );
  }

  if (path === "/work") {
    return (
      <main className="work-page work-gallery-page" onClick={playClick}>
        <WorkGallery />
      </main>
    );
  }

  const projectPath = projectRouteAliases[path] || path;
  const selectedProject = projects.find((project) => project.url === projectPath);
  if (selectedProject) {
    return (
      <main className="work-page project-detail-page" onClick={playClick}>
        <ProjectDetail project={selectedProject} />
      </main>
    );
  }

  return (
    <main className="page" onClick={playClick}>
      <Header />
      <div className="page-content homepage-section-stack flex flex-col">
        <Work />
        <Writing />
        {SHOW_EXPERIMENTS && <Experiments />}
        <Testimonials />
        <Footer />
      </div>
    </main>
  );
}
