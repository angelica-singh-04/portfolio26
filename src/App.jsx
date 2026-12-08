import Header from "./components/Header.jsx";
import Work from "./components/Work.jsx";
import Writing, { WritingArchive } from "./components/Writing.jsx";
import Experiments from "./components/Experiments.jsx";
import Footer from "./components/Footer.jsx";
import WorkGallery from "./components/WorkGallery.jsx";
import WorkDetail from "./components/WorkDetail.jsx";
import AboutPage from "./components/AboutPage.jsx";
import { playClick } from "./sound.js";
import { projects } from "./data.js";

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
      <main className="work-page" onClick={playClick}>
        <WorkGallery />
      </main>
    );
  }

  const selectedProject = projects.find((project) => project.url === path);
  if (selectedProject) {
    return (
      <main className="work-page" onClick={playClick}>
        <WorkDetail project={selectedProject} />
      </main>
    );
  }

  return (
    <main className="page" onClick={playClick}>
      <Header />
      <div className="page-content homepage-section-stack flex flex-col">
        <Work />
        <Writing />
        <Experiments />
        <Footer />
      </div>
    </main>
  );
}
