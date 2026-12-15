"use client";
import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FiGithub, FiArrowUpRight } from "react-icons/fi";

const projectImages = new Map([
  ["01-formcraft", "/formcraft.png"],
  ["02-nextgear", "/nextGear.png"],
  ["03-taskflow", "/taskflow.png"],
]);

const Portfolio = ({ projects }) => {
  return (
    <section id="portfolio" className="bg-[#1B1B1B] py-20 px-6 text-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-2">
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Projects
          </h2>
        </div>

        {projects.length === 0 && <p className="text-center text-sm text-gray-400">No projects yet.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: Math.min(index, 3) * 0.1 }}
              viewport={{ once: true }}
              className="bg-[#1B1B1B] border border-white/5 rounded-xl overflow-hidden group hover:border-white/20 transition-all duration-300 w-full max-w-95"
            >
              {projectImages.has(project.id) && (
                <div className="relative aspect-video w-full overflow-hidden">
                  <Image
                    src={projectImages.get(project.id)}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 380px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300" />
                </div>
              )}

              <div className="p-5 space-y-3">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <p className="text-xs text-neutral-400">{project.category}{project.featured && " · Featured"}</p>
                    <h3 className="text-lg font-bold text-white group-hover:text-gray-300 transition-colors">{project.title}</h3>
                  </div>

                  <div className="flex gap-3">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        aria-label={`${project.title} on GitHub`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        <FiGithub aria-hidden="true" size={18} />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        aria-label={`Visit ${project.title}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        <FiArrowUpRight aria-hidden="true" size={20} />
                      </a>
                    )}
                  </div>
                </div>

                <p className="text-gray-400 text-sm leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {project.techStack.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] bg-white/5 px-2 py-1 rounded text-gray-400 border border-white/5"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
