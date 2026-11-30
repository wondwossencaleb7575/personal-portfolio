import Image from "next/image";
import { PlaceholderChip } from "@/components/content/Editable";
import type { Project, ProjectImage } from "@/data/projects";
import { isPlaceholder, SHOW_PLACEHOLDERS } from "@/data/site";

/**
 * The detailed project view (rendered inside ProjectDetails' dialog):
 * context, verified features and stack, every published image, and links
 * when Caleb confirms them.
 */
export function ProjectDetailsContent({ project }: { project: Project }) {
  const realCount = project.images.filter((image): image is ProjectImage => !isPlaceholder(image)).length;
  // Publicly, a pending slot only shows when the project has no real image at all.
  const images = SHOW_PLACEHOLDERS || realCount === 0 ? project.images : project.images.filter((image) => !isPlaceholder(image));

  return (
    <div className="grid gap-12">
      <div className="grid gap-4">
        <p className="label text-accent-soft">
          {project.category} · {project.status}
        </p>
        <p className="text-lead text-text">{project.summary}</p>
        {project.context && <p className="text-muted">{project.context}</p>}
        {project.engagement && (
          <dl className="grid gap-x-8 gap-y-3 border-t border-line pt-4 sm:grid-cols-3">
            <div>
              <dt className="label">Type</dt>
              <dd className="mt-1 text-text">{project.engagement.kind}</dd>
            </div>
            <div>
              <dt className="label">Caleb&rsquo;s role</dt>
              <dd className="mt-1 text-text">{project.engagement.role}</dd>
            </div>
            <div>
              <dt className="label">Status</dt>
              <dd className="mt-1 text-text">{project.status}</dd>
            </div>
            <div className="grid gap-2 sm:col-span-3">
              <dt className="sr-only">How it is built</dt>
              {project.engagement.notes.map((note) => (
                <dd key={note} className="flex gap-3 text-text">
                  <span aria-hidden className="text-accent">
                    —
                  </span>
                  {note}
                </dd>
              ))}
            </div>
          </dl>
        )}
      </div>

      {project.features.length > 0 && (
        <section aria-labelledby={`${project.slug}-features`} className="grid gap-4">
          <h3 id={`${project.slug}-features`} className="label">
            What it does
          </h3>
          <ul className="grid gap-3 border-t border-line pt-4">
            {project.features.map((feature) => (
              <li key={feature} className="flex gap-3 text-text">
                <span aria-hidden className="text-accent">
                  —
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </section>
      )}

      {project.stack.length > 0 && (
        <section aria-labelledby={`${project.slug}-stack`} className="grid gap-4">
          <h3 id={`${project.slug}-stack`} className="label">
            Built with
          </h3>
          <ul className="flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li key={tech} className="label rounded-full border border-line-strong px-3 py-1.5 text-text">
                {tech}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby={`${project.slug}-gallery`} className="grid gap-4">
        <h3 id={`${project.slug}-gallery`} className="label">
          Images
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {images.map((image, i) =>
            isPlaceholder(image) ? (
              <div key={i} className="flex aspect-video items-center justify-center border border-dashed border-line-strong p-4 sm:col-span-2">
                {SHOW_PLACEHOLDERS ? <PlaceholderChip hint={image.hint} /> : <span className="label text-text">Screenshots coming soon</span>}
              </div>
            ) : (
              <Image
                key={image.src}
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(min-width: 768px) 360px, 90vw"
                className={`w-full rounded-md ring-1 ring-line ${images.length === 1 ? "sm:col-span-2" : ""}`}
              />
            ),
          )}
        </div>
      </section>

      {(project.links.length > 0 || SHOW_PLACEHOLDERS) && (
        <section aria-labelledby={`${project.slug}-links`} className="grid gap-4">
          <h3 id={`${project.slug}-links`} className="label">
            Links
          </h3>
          {project.links.length > 0 ? (
            <ul className="flex flex-wrap gap-3">
              {project.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noreferrer" className="label text-accent-soft hover:text-text">
                    {link.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <PlaceholderChip hint="A live link or repository, once it can be public" className="self-start" />
          )}
        </section>
      )}
    </div>
  );
}
