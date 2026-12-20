"use client"; // REQUIRED: Allows client-side routing in Next.js
import { useEffect, useRef, useState, useCallback } from "react";
import { Sparkles, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { founders } from "../../src/constants/founders"; // Verify this path matches your directory setup
import ScrollToTop from "./ui/ScrollToTop";
import Image from "next/image";

/* ------------------------------------------------------------------ */
/* TEAM SECTION (scoped: everything below up to AboutUs is team-only)  */
/* ------------------------------------------------------------------ */

const ACCENT = "#e11d48";

// false = use the original photo (founder.image)
// true  = use the transparent cutout if the founder has one (founder.cutout)
const USE_CUTOUT = false;

// Layout adapts to how many members there are (3 -> bigger, 4 -> standard)
const COUNT = founders.length;
const IS_THREE = COUNT === 3;
const GRID_COLS = IS_THREE ? "lg:grid-cols-3" : "lg:grid-cols-4";
const IMG_MAX = IS_THREE ? "max-w-[340px]" : "max-w-[260px]";
const TEXT_MAX = IS_THREE ? "max-w-[320px]" : "max-w-[230px]";

function TeamMember({ founder, index, active, visible, onSelect }) {
  const photo = USE_CUTOUT && founder.cutout ? founder.cutout : founder.image;

  return (
    <article
      onClick={onSelect}
      aria-roledescription="slide"
      aria-label={`${index + 1}: ${founder.name}`}
      style={{ transitionDelay: visible ? `${index * 90}ms` : "0ms" }}
      className={`
        team-slide snap-center shrink-0 w-[78%] sm:w-[48%] lg:w-auto
        flex flex-col items-center text-center
        transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
        motion-reduce:transition-none
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}
        ${active ? "scale-100" : "scale-[0.9] opacity-60"}
        lg:scale-100 lg:!opacity-100
      `}
    >
      {/* PHOTO ONLY: original image, uncropped, no frame, no filter */}
      <Image
        src={photo}
        alt={founder.name}
        width={800}
        height={1000}
        sizes="(max-width: 640px) 78vw, (max-width: 1024px) 48vw, 340px"
        className={`block w-full ${IMG_MAX} h-auto`}
      />

      {/* TEXT */}
      <p
        className="mt-6 text-sm tracking-wide"
        style={{ color: "#d9606c" }}
      >
        {founder.role}
      </p>
      <h4 className="mt-1 text-xl md:text-[22px] leading-tight font-extrabold text-gray-900 [text-wrap:balance]">
        {founder.name}
      </h4>

      {founder.email && (
        <a
          href={`mailto:${founder.email}`}
          className="mt-1 text-sm font-bold break-all hover:underline"
          style={{ color: "#dc2626" }}
        >
          {founder.email}
        </a>
      )}

      <div className={`mt-3 space-y-1 text-sm text-gray-500 ${TEXT_MAX}`}>
        {founder.education && <p>{founder.education}</p>}
        {founder.experience && <p>{founder.experience}</p>}
      </div>
    </article>
  );
}

function TeamCarousel() {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const rafRef = useRef(0);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);

  const reduceMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Entrance reveal
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Detect the slide closest to the center while scrolling / swiping
  const updateActive = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const c = child.offsetLeft + child.offsetWidth / 2;
      const d = Math.abs(c - center);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setActive(best);
  }, []);

  const onScroll = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(updateActive);
  };

  useEffect(() => {
    updateActive();
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("resize", updateActive);
      cancelAnimationFrame(rafRef.current);
    };
  }, [updateActive]);

  const goTo = (i) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.max(0, Math.min(founders.length - 1, i));
    const child = track.children[next];
    if (!child) return;
    track.scrollTo({
      left: child.offsetLeft - (track.clientWidth - child.offsetWidth) / 2,
      behavior: reduceMotion() ? "auto" : "smooth",
    });
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(active - 1);
    }
  };

  return (
    <div
      ref={wrapRef}
      className="relative bg-white rounded-3xl py-14 px-4 md:px-8"
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Bulldroid team members"
        className={`
          relative flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth
          px-[11%] sm:px-[26%] pb-2 pt-4
          [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded-xl
          lg:grid ${GRID_COLS} lg:gap-x-10 lg:gap-y-16 lg:overflow-visible lg:px-0
          lg:justify-items-center
        `}
      >
        {founders.map((founder, index) => (
          <TeamMember
            key={founder.name || index}
            founder={founder}
            index={index}
            active={index === active}
            visible={visible}
            onSelect={() => goTo(index)}
          />
        ))}
      </div>

      {/* Controls (hidden on desktop grid) */}
      <div className="mt-8 flex items-center justify-center gap-5 lg:hidden">
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label="Previous team member"
          className="p-2 rounded-full border border-gray-200 text-gray-700 hover:border-red-400 hover:text-red-600 disabled:opacity-30 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {founders.map((f, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${f.name}`}
              aria-current={i === active}
              className={`h-2 rounded-full transition-all duration-500 ${
                i === active ? "w-6" : "w-2 bg-gray-300"
              }`}
              style={i === active ? { backgroundColor: ACCENT } : undefined}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => goTo(active + 1)}
          disabled={active === founders.length - 1}
          aria-label="Next team member"
          className="p-2 rounded-full border border-gray-200 text-gray-700 hover:border-red-400 hover:text-red-600 disabled:opacity-30 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE SECTION                                                        */
/* ------------------------------------------------------------------ */

export default function AboutUs() {
  const router = useRouter();

  return (
    <section className="py-24 bg-gray-50">
      <ScrollToTop />

      <div className="max-w-7xl mx-auto px-4">
        {/* HEADER with glow */}
        <div className="text-center mb-20 animate-fadeIn">
          <h2 className="relative inline-block text-4xl md:text-5xl mb-4 font-semibold text-gray-800">
            <span className="relative z-10">About Bulldroid</span>
            <span className="absolute inset-0 bg-red-500/40 blur-xl rounded-lg animate-pulse"></span>
          </h2>

          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            We come from agricultural family backgrounds. We are solving this
            for ourselves—and for every farmer.
          </p>
        </div>

        {/* TEAM */}
        <TeamCarousel />

        {/* INCUBATION */}
        <div
          className="mt-12 bg-white rounded-2xl p-6 sm:p-8 lg:p-10 shadow-md border border-gray-200
          hover:shadow-xl transition-all duration-500"
        >
          <h3 className="text-2xl sm:text-3xl font-semibold text-center mb-8 flex items-center justify-center gap-2">
            <Sparkles className="text-red-600" /> Incubation Details
          </h3>

          {/* LOGOS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 items-center gap-4 sm:gap-6 max-w-5xl mx-auto mb-8">
            {/* MANAGE */}
            <div className="relative w-full h-24 sm:h-28 lg:h-32">
              <Image
                src="/images/manage.png"
                alt="MANAGE logo"
                fill
                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 20vw, 220px"
                className="object-contain hover:scale-110 transition duration-300"
              />
            </div>

            {/* ALAGAPPA */}
            <div className="relative w-full h-24 sm:h-28 lg:h-32">
              <Image
                src="/images/alagappa.png"
                alt="Alagappa logo"
                fill
                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 20vw, 220px"
                className="object-contain hover:scale-110 transition duration-300"
              />
            </div>

            {/* MKV */}
            <div className="relative w-full h-24 sm:h-28 lg:h-32">
              <Image
                src="/images/mkv.png"
                alt="MKV logo"
                fill
                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 20vw, 220px"
                className="object-contain hover:scale-110 transition duration-300"
              />
            </div>

            {/* GOV */}
            <div className="relative w-full h-24 sm:h-28 lg:h-32">
              <Image
                src="/images/gov.png"
                alt="Gov logo"
                fill
                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 20vw, 220px"
                className="object-contain hover:scale-110 transition duration-300"
              />
            </div>
          </div>

          {/* DESCRIPTION */}
          <p className="text-gray-600 text-left max-w-4xl mx-auto leading-relaxed mb-8">
            Our startup is proudly incubated under{" "}
            <a
              href="https://www.manage.gov.in/managecia/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-red-700 inline-block relative
                  after:block after:h-[2px] after:bg-red-600 after:scale-x-0 
                  after:transition-transform after:duration-300 
                  hover:after:scale-x-100 after:origin-left"
            >
              MANAGE-CIA, Hyderabad
            </a>{" "}
            and{" "}
            <a
              href="https://www.google.com/maps/search/?api=1&query=Alagappa+Incubation+Forum+Karaikudi"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-red-700 inline-block relative
                  after:block after:h-[2px] after:bg-red-600 after:scale-x-0 
                  after:transition-transform after:duration-300 
                  hover:after:scale-x-100 after:origin-left"
            >
              Alagappa Incubation Forum
            </a>
            , supported by Government of India innovation ecosystems. We have
            also been awarded funding under the prestigious{" "}
            <a
              href="https://www.manage.gov.in/managecia/RKVYProg.aspx"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-red-700 inline-block relative
                  after:block after:h-[2px] after:bg-red-600 after:scale-x-0 
                  after:transition-transform after:duration-300 
                  hover:after:scale-x-100 after:origin-left"
            >
              RKVY-RAFTAAR
            </a>{" "}
            program, recognizing our work as innovative, scalable, and
            impactful. We are also recognized as a{" "}
            <span className="font-semibold text-red-700">
              DPIIT-certified startup
            </span>{" "}
            under the Startup India initiative.
          </p>

          {/* INFO CARDS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            <div
              className="group p-4 sm:p-6 rounded-xl border border-gray-200
              hover:border-red-500 hover:-translate-y-2 hover:shadow-lg transition duration-300 
              flex items-center justify-center text-center min-h-[104px] sm:min-h-[120px]"
            >
              <h4 className="font-semibold mb-2 text-red-600">
                <a
                  href="https://www.manage.gov.in/managecia/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative inline-block
                  after:block after:h-[2px] after:bg-red-600 after:scale-x-0 
                  after:transition-transform after:duration-300 
                  hover:after:scale-x-100 after:origin-left"
                >
                  MANAGE-CIA, Hyderabad
                </a>
              </h4>
            </div>

            <div
              className="group p-4 sm:p-6 rounded-xl border border-gray-200
              hover:border-red-500 hover:-translate-y-2 hover:shadow-lg transition duration-300 
              flex items-center justify-center text-center min-h-[104px] sm:min-h-[120px]"
            >
              <h4 className="font-semibold mb-2 text-red-600">
                <a
                  href="https://accet.ac.in/incubation"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative inline-block
                  after:block after:h-[2px] after:bg-red-600 after:scale-x-0 
                  after:transition-transform after:duration-300 
                  hover:after:scale-x-100 after:origin-left"
                >
                  Alagappa Incubation Forum
                </a>
              </h4>
            </div>

            <div
              className="group p-4 sm:p-6 rounded-xl border border-gray-200
              hover:border-red-500 hover:-translate-y-2 hover:shadow-lg transition duration-300 
              flex items-center justify-center text-center min-h-[104px] sm:min-h-[120px]"
            >
              <h4 className="font-semibold mb-2 text-red-600">
                <a
                  href="/documents/Bulldroid_DPIT.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative inline-block
                  after:block after:h-[2px] after:bg-red-600 after:scale-x-0 
                  after:transition-transform after:duration-300 
                  hover:after:scale-x-100 after:origin-left"
                >
                  DPIIT Certificate
                </a>
              </h4>
            </div>

            <div
              className="group p-4 sm:p-6 rounded-xl border border-gray-200
              hover:border-red-500 hover:-translate-y-2 hover:shadow-lg transition duration-300 
              flex items-center justify-center text-center min-h-[104px] sm:min-h-[120px]"
            >
              <div>
                <h4 className="font-semibold mb-2 text-red-600">
                  Govt Program
                </h4>

                <p className="text-gray-600 text-sm group-hover:text-black">
                  <a
                    href="https://www.manage.gov.in/managecia/RKVYProg.aspx"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative inline-block
                    after:block after:h-[2px] after:bg-black after:scale-x-0 
                    after:transition-transform after:duration-300 
                    hover:after:scale-x-100 after:origin-left"
                  >
                    RKVY-RAFTAAR
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA SECTION */}
        <div className="text-center mt-20 animate-fadeIn">
          <button
            onClick={() => router.push("#application")}
            className="
              inline-flex items-center gap-2
              px-8 py-4
              bg-red-600 text-white text-lg
              rounded-xl
              shadow-md
              hover:bg-red-700
              hover:shadow-xl
              hover:-translate-y-1
              transition-all duration-300
            "
          >
            Be Part Of What’s Coming
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}