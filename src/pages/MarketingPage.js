import React, { useEffect, useState } from "react";
import { getMarketingPageContent } from "./marketingPageContent";

function MarketingPage({ pageKey, onNavigate }) {
  const content = getMarketingPageContent(pageKey);
  const [selectedStoryId, setSelectedStoryId] = useState(null);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);

  useEffect(() => {
    setSelectedStoryId(null);
    setIsStoryModalOpen(false);
  }, [content]);

  if (!content) {
    return null;
  }

  const selectedStory =
    content.stories?.find((story) => story.id === selectedStoryId) ||
    null;
  const isBlogPage = pageKey === "blog" && Array.isArray(content.stories);

  const openStoryModal = (storyId) => {
    setSelectedStoryId(storyId);
    setIsStoryModalOpen(true);
  };

  const closeStoryModal = () => {
    setIsStoryModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <nav className="backdrop-blur-md bg-white/85 border-b border-emerald-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex justify-between items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent"
          >
            PennyWise
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("landing")}
              className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-emerald-700 transition-colors"
            >
              Back Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate("auth")}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-blue-50" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50" />

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-20 md:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center px-4 py-2 rounded-full border border-emerald-200 bg-emerald-100 text-sm font-semibold text-emerald-700">
                {content.eyebrow}
              </div>
              <div className="space-y-5 max-w-3xl">
                <h1 className="text-4xl md:text-5xl lg:text-6xl leading-tight text-gray-900">
                  <span className="font-light italic">Explore</span>{" "}
                  <span className="font-black bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                    {content.title}
                  </span>
                </h1>
                <p className="text-lg md:text-xl leading-relaxed text-gray-600 max-w-2xl">
                  {content.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {content.highlights.map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/70 bg-white/80 backdrop-blur-sm p-5 shadow-lg shadow-emerald-100/40"
                  >
                    <p className="text-sm font-semibold text-gray-700 leading-6">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              {isBlogPage ? (
                <div className="rounded-[2rem] bg-white border border-emerald-100 shadow-2xl shadow-emerald-100/50 p-8 md:p-10">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">
                        Blog Lounge
                      </p>
                      <p className="text-2xl font-bold text-gray-900 mt-2">
                        Honest stories, useful ideas, and money lessons
                      </p>
                    </div>
                  </div>
                  <p className="text-base leading-7 text-gray-600 mb-6">
                    Explore different experiences from users and readers. Some
                    stories celebrate progress, some share setbacks, and others
                    offer suggestions or insights that can shape better money
                    habits.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {content.highlights.map((item) => (
                      <div
                        key={item}
                        className="rounded-2xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-5"
                      >
                        <p className="text-sm font-semibold text-gray-700 leading-6">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-[2rem] bg-white border border-emerald-100 shadow-2xl shadow-emerald-100/50 p-8 md:p-10">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">
                        PennyWise
                      </p>
                      <p className="text-2xl font-bold text-gray-900 mt-2">
                        {content.eyebrow} Page
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {content.sections.map((section, index) => (
                      <div
                        key={section.title}
                        className="rounded-2xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-5"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <h2 className="text-lg font-bold text-gray-900">
                            {section.title}
                          </h2>
                        </div>
                        <p className="text-sm leading-6 text-gray-600">
                          {section.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {isBlogPage ? (
            <div className="space-y-10">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600 mb-3">
                    Story Feed
                  </p>
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                    Browse different voices and open the full story
                  </h2>
                </div>
                <p className="text-gray-600 max-w-xl leading-7">
                  Each card captures a different kind of experience, from wins
                  and setbacks to practical suggestions and thoughtful
                  contributions.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {content.stories.map((story) => {
                  return (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => openStoryModal(story.id)}
                      className="text-left rounded-3xl border border-gray-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <h3 className="text-2xl font-bold text-gray-900 mb-3 leading-tight">
                        {story.title}
                      </h3>
                      <p className="text-sm font-medium text-gray-500 mb-4">
                        {story.author}
                      </p>
                      <p className="text-gray-600 leading-7 mb-6">
                        {story.excerpt}
                      </p>
                      <span className="inline-flex items-center text-sm font-semibold text-emerald-700">
                        Read full story
                        <span className="ml-2 text-base" aria-hidden="true">
                          →
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {content.sections.map((section) => (
                <article
                  key={section.title}
                  className="group rounded-3xl border border-gray-200 bg-white p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {section.title}
                  </h3>
                  <p className="text-gray-600 leading-7">{section.body}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
        <div className="max-w-5xl mx-auto px-4 md:px-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-100 mb-4">
            Keep Moving
          </p>
          <h2 className="text-3xl md:text-5xl font-bold leading-tight mb-6">
            Ready to turn these ideas into better money habits?
          </h2>
          <p className="text-lg text-emerald-100 max-w-2xl mx-auto leading-8 mb-10">
            Create your account, explore the dashboard, and start tracking your
            income and spending with the same clean PennyWise experience.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              type="button"
              onClick={() => onNavigate("auth")}
              className="px-8 py-4 rounded-xl bg-white text-emerald-700 font-semibold shadow-lg hover:bg-emerald-50 transition-colors"
            >
              Start Free Now
            </button>
            <button
              type="button"
              onClick={() => onNavigate("landing")}
              className="px-8 py-4 rounded-xl border border-emerald-200 text-white font-semibold hover:bg-white/10 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </section>

      {isBlogPage && isStoryModalOpen && selectedStory && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-8">
          <button
            type="button"
            aria-label="Close story modal"
            onClick={closeStoryModal}
            className="absolute inset-0 bg-gray-950/55 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2rem] bg-white border border-emerald-100 shadow-2xl shadow-emerald-950/20">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-100 bg-white/95 px-6 py-5 backdrop-blur-md md:px-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                  {selectedStory.title}
                </h2>
                <p className="text-sm text-gray-500 mt-2">
                  {selectedStory.author}
                </p>
              </div>
              <button
                type="button"
                onClick={closeStoryModal}
                className="shrink-0 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
              >
                Close
              </button>
            </div>

            <div className="px-6 py-6 md:px-8 md:py-8">
              <p className="text-lg leading-8 text-gray-700">
                {selectedStory.story}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MarketingPage;
