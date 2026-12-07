import Header from "./components/Header.jsx";
import Experience from "./components/Experience.jsx";
import Work from "./components/Work.jsx";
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
      <div className="page-content mt-16 flex flex-col gap-6">
        <Experience />
        <Work />
        <Experiments />
        <Footer />
      </div>
    </main>
  );
}
