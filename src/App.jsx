import Header from "./components/Header.jsx";
import Experience from "./components/Experience.jsx";
import Work from "./components/Work.jsx";
import Experiments from "./components/Experiments.jsx";
import Footer from "./components/Footer.jsx";
import { playClick } from "./sound.js";

// The whole page: sections stacked top to bottom.
export default function App() {
  return (
    <main className="page" onClick={playClick}>
      <Header />
      <div className="mt-16 flex flex-col gap-6">
        <Experience />
        <Work />
        <Experiments />
        <Footer />
      </div>
    </main>
  );
}
