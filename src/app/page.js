import FutureVault from "@/components/FutureVault";
import { getPortfolioContent } from "@/lib/portfolio";
import Navbar from "./components/shared/NavBar/Navbar";
import Footer from "./components/shared/Footer/Footer";
import Hero from "./components/HeroSection/HeroSection";
import ScrollingTicker from "./components/ScrollingTicker/ScrollingTicker";
import Skills from "./components/Skills/Skills";
import Journey from "./components/Journey/Journey";
import Portfolio from "./components/Portfolio/Portfolio";
import Contact from "./components/Contact/Contact";

export default async function Home() {
  const { journey, projects, profile } = await getPortfolioContent();

  return (
    <>
      <Navbar resumeUrl={profile.resumeUrl} />
      <main className="scroll-smooth">
        <div id="Home">
          <Hero profile={profile} />
        </div>
        <ScrollingTicker />
        <div id="Skills">
          <Skills />
        </div>
        <div id="Education">
          <Journey entries={journey} />
        </div>
        <div id="Projects">
          <Portfolio projects={projects} />
        </div>
        <FutureVault />
        <div id="Blogs"></div>
        <div id="Contact">
          <Contact />
        </div>
      </main>
      <Footer />
    </>
  );
}
