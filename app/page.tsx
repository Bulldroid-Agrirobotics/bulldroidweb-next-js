import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import { Products } from "./components/Products";
import About from "./components/About_us";
import { CTA } from "./components/CTA";
import Footer from "./components/Footer";
import News from "./components/News";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home",
  description:
    "Bulldroid provides AI, robotics, automation, IoT, and software solutions.",
};

export default function Home() {
  return (
    <>
      <Navigation />
      <div id="home" data-nav-section className="scroll-mt-16">
        <Hero />
      </div>
      <div id="products" data-nav-section className="scroll-mt-16">
        <Products />
      </div>
      <div id="about" data-nav-section className="scroll-mt-16">
        <About />
      </div>
      <div id="news" data-nav-section className="scroll-mt-16">
        <News />
        </div>
      <div id="contact" data-nav-section className="scroll-mt-16">
        <CTA />
      </div>
      <Footer />
    </>
  );
}