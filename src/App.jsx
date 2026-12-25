import { Analytics } from "@vercel/analytics/react";
import ChristmasScene from "./components/ChristmasScene.jsx";
import Header from "./components/Header.jsx";
import Work from "./components/Work.jsx";
import Writing, { WritingArchive } from "./components/Writing.jsx";
import Experiments from "./components/Experiments.jsx";
import DoodleBoard from "./components/DoodleBoard.jsx";
import Footer from "./components/Footer.jsx";
import WorkGallery from "./components/WorkGallery.jsx";
import ProjectDetail from "./components/ProjectDetail.jsx";
import CaseStudy from "./components/CaseStudy.jsx";
import { findCaseStudy } from "./caseStudies.js";
import AboutPage from "./components/AboutPage.jsx";
import { findProject, usePath } from "./router.js";

// Experiments is hidden for now. Change to true to bring it back.
const SHOW_EXPERIMENTS = false;

// The whole page: sections stacked top to bottom.
export default function App() {
  const path = usePath();

  if (path === "/about") {
    return (
      <>
        <AboutPage />
        <Analytics />
      </>
    );
  }

  if (path === "/writing") {
    return (
      <>
        <main className="writing-archive-page">
          <WritingArchive />
        </main>
        <Analytics />
      </>
    );
  }

  if (path === "/work") {
    return (
      <>
        <main className="work-page work-gallery-page">
          <WorkGallery />
          <Footer />
        </main>
        <Analytics />
      </>
    );
  }

  const selectedProject = findProject(path);
  if (selectedProject) {
    return (
      <>
        <main className="work-page project-detail-page">
          {findCaseStudy(selectedProject.url)
            ? <CaseStudy study={findCaseStudy(selectedProject.url)} url={selectedProject.url} />
            : <ProjectDetail project={selectedProject} />}
        </main>
        <Analytics />
      </>
    );
  }

  return (
    <>
      <main className="page">
        <ChristmasScene />
        <Header />
        <div className="page-content homepage-section-stack flex flex-col">
          <Work />
          <Writing />
          {SHOW_EXPERIMENTS && <Experiments />}
          <section className="homepage-doodle" aria-labelledby="homepage-doodle-heading">
            <div className="homepage-writing-header">
              <h2 id="homepage-doodle-heading">leave me a doodle</h2>
            </div>
            <DoodleBoard />
          </section>
          <Footer />
        </div>
      </main>
      <Analytics />
    </>
  );
}
