
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import {
  CalendarDays,
  MapPin,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
  Trophy,
  Users,
  Building2,
  Wrench,
} from "lucide-react";

// Category icons
const categoryIcons = {
  "Awards & Recognition": Trophy,
  "Events Organised": Building2,
  "Event Participation": Users,
  "Workshops": Wrench,
  "Workshop": Wrench,
  "Industry Meets": Building2,
  "Collaborations": Users,
  "Startup Exhibitions": Images,
  "Company Activities": Users,
};

export default function News() {
  const [events, setEvents] = useState([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [activeImage, setActiveImage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch published events
  useEffect(() => {
    const controller = new AbortController();

    async function fetchEvents() {
      try {
        const response = await fetch("/api/events", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load events"
          );
        }

        setEvents(data.events || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Events fetch error:", err);
          setError(
            "Unable to load events. Please try again later."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchEvents();

    return () => controller.abort();
  }, []);

  // Published events, newest first
  const publishedEvents = events
    .filter((event) => event.status === "published")
    .sort(
      (a, b) =>
        new Date(b.publishedAt || b.createdAt).getTime() -
        new Date(a.publishedAt || a.createdAt).getTime()
    );

  const displayedEvents = publishedEvents.slice(0, visibleCount);

  // Gallery images
  const galleryImages = selectedEvent
    ? [
        selectedEvent.image,
        ...(selectedEvent.additionalImages || []),
      ].filter(Boolean)
    : [];

  // Open gallery
  const openGallery = (event) => {
    setSelectedEvent(event);
    setActiveImage(0);
  };

  // Close gallery
  const closeGallery = () => {
    setSelectedEvent(null);
    setActiveImage(0);
  };

  // Previous image
  const previousImage = () => {
    setActiveImage((prev) =>
      prev === 0 ? galleryImages.length - 1 : prev - 1
    );
  };

  // Next image
  const nextImage = () => {
    setActiveImage((prev) =>
      prev === galleryImages.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <section
      id="news"
      className="w-full bg-[#f8f9fb] py-16 sm:py-20 md:py-24"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">

        {/* SECTION HEADING */}
        <div className="text-center mb-12 sm:mb-14">

          <span className="text-red-600 font-bold text-sm uppercase tracking-[3px]">
            Our Journey
          </span>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 mt-3">
            Events & Activities
          </h2>

          <p className="text-gray-500 mt-4 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Moments, milestones and experiences from Bulldroid's
            journey through innovation, collaboration and industry
            participation.
          </p>

          <div className="w-20 h-1 bg-red-600 mx-auto mt-6 rounded-full" />

        </div>

        {/* EVENTS SECTION */}

        {loading ? (

          <div className="text-center py-16">
            <p className="text-gray-500">
              Loading events...
            </p>
          </div>

        ) : error ? (

          <div className="text-center py-16">
            <p className="text-red-600">{error}</p>
          </div>

        ) : publishedEvents.length === 0 ? (

          <div className="text-center py-16">

            <Images
              size={48}
              className="mx-auto text-gray-400 mb-4"
            />

            <h3 className="text-xl font-semibold text-gray-800">
              No events available yet
            </h3>

            <p className="text-gray-500 mt-2">
              Stay tuned for updates from our journey.
            </p>

          </div>

        ) : (

          <>

            {/* EVENT CARDS CONTAINER */}
            <div
              className="
                flex gap-5 overflow-x-auto
                snap-x snap-mandatory
                pb-6 scrollbar-hide

                md:grid md:grid-cols-2
                md:overflow-visible md:snap-none

                lg:grid-cols-3
              "
            >

              {displayedEvents.map((event, index) => {

                const CategoryIcon =
                  categoryIcons[event.category] || CalendarDays;

                const photoCount =
                  1 + (event.additionalImages?.length || 0);

                return (

                  <article
                    key={event.id}
                    className="
                      group bg-white rounded-2xl overflow-hidden
                      border border-gray-100 shadow-md
                      hover:shadow-xl hover:-translate-y-1
                      transition-all duration-300

                      flex flex-col shrink-0
                      w-[85%] sm:w-[65%]
                      snap-center

                      md:w-auto md:shrink
                    "
                  >

                    {/* EVENT IMAGE */}
                    <div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100">

                      {event.image && (
                        <Image
                          src={event.image}
                          alt={event.title}
                          fill
                          priority={index === 0}
                          sizes="
                            (max-width: 640px) 85vw,
                            (max-width: 768px) 65vw,
                            (max-width: 1024px) 50vw,
                            33vw
                          "
                          className="
                            object-cover
                            group-hover:scale-105
                            transition-transform duration-500
                          "
                        />
                      )}

                      {/* CATEGORY BADGE */}
                      <div className="absolute top-4 left-4 z-10">

                        <span className="
                          bg-white/95 backdrop-blur-sm
                          text-gray-800 text-[10px] sm:text-xs
                          font-bold uppercase tracking-wider
                          px-3 py-2 rounded-md shadow-sm
                          inline-flex items-center gap-2
                        ">

                          <CategoryIcon
                            size={14}
                            className="text-red-600"
                          />

                          {event.category}

                        </span>

                      </div>

                      {/* PHOTO COUNT */}
                      {photoCount > 1 && (

                        <div className="
                          absolute bottom-4 right-4
                          bg-black/70 text-white text-xs
                          px-3 py-2 rounded-lg
                          flex items-center gap-2
                        ">

                          <Images size={14} />

                          {photoCount} Photos

                        </div>

                      )}

                    </div>

                    {/* EVENT DETAILS */}
                    <div className="p-5 sm:p-6 flex flex-col flex-1">

                      {/* DATE AND LOCATION */}
                      <div className="
                        flex flex-wrap items-center
                        gap-x-4 gap-y-2
                        text-gray-400 text-xs mb-4
                      ">

                        {(event.eventDate || event.publishedAt) && (

                          <span className="flex items-center gap-1.5">

                            <CalendarDays size={14} />

                            {new Date(
                              event.eventDate || event.publishedAt
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}

                          </span>

                        )}

                        {event.location && (

                          <span className="flex items-center gap-1.5">

                            <MapPin size={14} />

                            {event.location}

                          </span>

                        )}

                      </div>

                      {/* EVENT TITLE */}
                      <h3 className="
                        text-lg sm:text-xl font-bold
                        text-gray-900 leading-snug
                        line-clamp-2
                        group-hover:text-red-600
                        transition-colors
                      ">

                        {event.title}

                      </h3>

                      {/* EVENT DESCRIPTION */}
                      <p className="
                        text-gray-600 text-sm
                        leading-relaxed mt-3
                        line-clamp-3
                      ">

                        {event.excerpt || event.content}

                      </p>

                      {/* VIEW EVENT BUTTON */}
                      <button
                        onClick={() => openGallery(event)}
                        className="
                          mt-auto pt-6
                          flex items-center gap-2
                          text-red-600 font-semibold text-sm
                          hover:text-red-800
                          transition-colors w-fit
                        "
                      >

                        View Event

                        <ArrowRight
                          size={17}
                          className="
                            group-hover:translate-x-1
                            transition-transform
                          "
                        />

                      </button>

                    </div>

                  </article>

                );

              })}

            </div>

            {/* MOBILE SWIPE INDICATOR */}
            {publishedEvents.length > 1 && (

              <div className="
                flex justify-center items-center
                gap-2 mt-2 md:hidden
              ">

                <span className="text-xs text-gray-400">
                  Swipe to explore events
                </span>

                <ArrowRight
                  size={14}
                  className="text-red-600"
                />

              </div>

            )}

            {/* VIEW MORE */}
            {visibleCount < publishedEvents.length && (

              <div className="text-center mt-10 sm:mt-12">

                <button
                  onClick={() =>
                    setVisibleCount((prev) => prev + 6)
                  }
                  className="
                    inline-flex items-center gap-2
                    bg-red-600 hover:bg-red-700
                    text-white font-semibold
                    px-9 py-3 rounded-lg
                    shadow-md hover:shadow-lg
                    transition-all duration-300
                  "
                >

                  View More

                  <ArrowRight size={18} />

                </button>

              </div>

            )}

            {/* SHOW LESS */}
            {visibleCount >= publishedEvents.length &&
              publishedEvents.length > 6 && (

                <div className="text-center mt-8">

                  <button
                    onClick={() => {
                      setVisibleCount(6);

                      document.getElementById("news")?.scrollIntoView({
                        behavior: "smooth",
                      });
                    }}
                    className="
                      text-red-600 font-semibold
                      hover:underline
                    "
                  >
                    Show Less
                  </button>

                </div>

              )}

          </>

        )}

      </div>

      {/* ===================================
          BULLDROID LIGHT EVENT GALLERY MODAL
      =================================== */}

      {selectedEvent && (

        <div
          className="
            fixed inset-0 z-[100]
            flex items-center justify-center
            bg-gray-900/60 backdrop-blur-sm
            p-2 sm:p-4 md:p-6
          "
          onClick={closeGallery}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedEvent.title}
            className="
              relative w-full max-w-6xl
              max-h-[94dvh]
              bg-white
              rounded-2xl sm:rounded-3xl
              border border-gray-200
              shadow-2xl overflow-hidden
              flex flex-col
            "
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div
              className="
                flex items-center justify-between
                px-4 sm:px-6 py-3 sm:py-4
                bg-white border-b border-gray-200
                shrink-0
              "
            >

              <div className="flex items-center gap-2">

                <div className="w-2 h-2 rounded-full bg-red-600" />

                <span
                  className="
                    text-gray-800 text-xs sm:text-sm
                    font-bold tracking-widest uppercase
                  "
                >
                  Bulldroid Events
                </span>

              </div>

              <div className="flex items-center gap-3">

                <span className="text-gray-500 text-xs font-medium">
                  {String(activeImage + 1).padStart(2, "0")} /{" "}
                  {String(galleryImages.length).padStart(2, "0")}
                </span>

                <button
                  onClick={closeGallery}
                  aria-label="Close gallery"
                  className="
                    w-9 h-9 flex items-center justify-center
                    rounded-full bg-gray-100
                    border border-gray-200
                    text-gray-700
                    hover:bg-red-600 hover:text-white
                    hover:border-red-600
                    transition-all duration-200
                  "
                >
                  <X size={19} />
                </button>

              </div>

            </div>

            {/* MAIN IMAGE VIEWER */}
            <div
              className="
                relative bg-gray-100
                flex items-center justify-center
                w-full h-[30dvh] sm:h-[38dvh]
                md:h-[42dvh]
                min-h-[180px] max-h-[420px]
                shrink-0 select-none
              "
            >

              {galleryImages.length > 0 && (

                <Image
                  key={galleryImages[activeImage]}
                  src={galleryImages[activeImage]}
                  alt={`${selectedEvent.title} - Photo ${activeImage + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 1100px"
                  className="object-contain p-2 sm:p-3"
                />

              )}

              {/* PREVIOUS IMAGE */}
              {galleryImages.length > 1 && (

                <button
                  onClick={previousImage}
                  aria-label="Previous photograph"
                  className="
                    absolute left-2 sm:left-5 top-1/2
                    -translate-y-1/2 z-10
                    w-10 h-10 sm:w-12 sm:h-12
                    rounded-full bg-white/95
                    border border-gray-200
                    text-gray-700 shadow-md
                    flex items-center justify-center
                    hover:bg-red-600 hover:text-white
                    hover:border-red-600
                    transition-all duration-200
                  "
                >
                  <ChevronLeft size={23} />
                </button>

              )}

              {/* NEXT IMAGE */}
              {galleryImages.length > 1 && (

                <button
                  onClick={nextImage}
                  aria-label="Next photograph"
                  className="
                    absolute right-2 sm:right-5 top-1/2
                    -translate-y-1/2 z-10
                    w-10 h-10 sm:w-12 sm:h-12
                    rounded-full bg-white/95
                    border border-gray-200
                    text-gray-700 shadow-md
                    flex items-center justify-center
                    hover:bg-red-600 hover:text-white
                    hover:border-red-600
                    transition-all duration-200
                  "
                >
                  <ChevronRight size={23} />
                </button>

              )}

            </div>

            {/* THUMBNAIL NAVIGATION */}
            {galleryImages.length > 1 && (

              <div
                className="
                  flex items-center gap-2 sm:gap-3
                  px-4 sm:px-6 py-3
                  bg-gray-50
                  border-b border-gray-200
                  overflow-x-auto shrink-0
                  scrollbar-hide
                "
              >

                {galleryImages.map((image, index) => (

                  <button
                    key={image + index}
                    onClick={() => setActiveImage(index)}
                    aria-label={`View photo ${index + 1}`}
                    aria-current={
                      activeImage === index ? "true" : undefined
                    }
                    className={`
                      relative w-14 h-12 sm:w-20 sm:h-14
                      shrink-0 rounded-lg overflow-hidden
                      border-2 transition-all duration-200
                      ${
                        activeImage === index
                          ? "border-red-600 opacity-100"
                          : "border-gray-200 opacity-70 hover:opacity-100"
                      }
                    `}
                  >

                    <Image
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />

                  </button>

                ))}

              </div>

            )}

            {/* EVENT INFORMATION */}
            <div
              className="
                px-5 sm:px-8 py-5 sm:py-7
                bg-white
                overflow-y-auto flex-1 min-h-0
              "
            >

              {/* CATEGORY */}
              <div className="flex flex-wrap items-center gap-2 mb-3">

                <span
                  className="
                    inline-flex items-center
                    bg-red-50 text-red-600
                    border border-red-100
                    px-3 py-1.5 rounded-full
                    text-[10px] sm:text-xs
                    font-bold tracking-wider uppercase
                  "
                >
                  {selectedEvent.category}
                </span>

              </div>

              {/* EVENT TITLE */}
              <h2
                className="
                  text-gray-900 text-xl sm:text-2xl
                  md:text-3xl font-extrabold leading-tight
                "
              >
                {selectedEvent.title}
              </h2>

              {/* DESCRIPTION */}
              <p
                className="
                  text-gray-600 text-sm sm:text-base
                  leading-relaxed mt-3 max-w-4xl
                "
              >
                {selectedEvent.content || selectedEvent.excerpt}
              </p>

              {/* EVENT DETAILS */}
              <div
                className="
                  flex flex-wrap items-center
                  gap-x-6 gap-y-3 mt-5 pt-4
                  border-t border-gray-200
                "
              >

                {(selectedEvent.eventDate || selectedEvent.publishedAt) && (

                  <div className="flex items-center gap-2 text-gray-600">

                    <CalendarDays
                      size={16}
                      className="text-red-600"
                    />

                    <span className="text-xs sm:text-sm">
                      {new Date(
                        selectedEvent.eventDate || selectedEvent.publishedAt
                      ).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>

                  </div>

                )}

                {selectedEvent.location && (

                  <div className="flex items-center gap-2 text-gray-600">

                    <MapPin
                      size={16}
                      className="text-red-600"
                    />

                    <span className="text-xs sm:text-sm">
                      {selectedEvent.location}
                    </span>

                  </div>

                )}

              </div>

              {/* PHOTO COUNTER */}
              {galleryImages.length > 1 && (

                <div className="text-gray-400 text-xs mt-4">
                  Photo {activeImage + 1} of {galleryImages.length}
                </div>

              )}

            </div>

            {/* BULLDROID RED ACCENT */}
            <div className="h-1 bg-red-600 shrink-0" />

          </div>

        </div>

      )}

    </section>
  );
}
