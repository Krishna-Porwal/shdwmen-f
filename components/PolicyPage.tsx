import Link from 'next/link';

export type Section = { heading: string; points: string[] };

export default function PolicyPage({ title, intro, sections }: { title: string; intro: string; sections: Section[] }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-28">
      <h1 className="font-display mb-4 text-4xl uppercase">{title}</h1>
      <p className="mb-8 text-gray-600">{intro}</p>
      {sections.map((section) => (
        <section key={section.heading} className="mb-8">
          <h2 className="mb-3 text-lg font-bold">{section.heading}</h2>
          <ul className="list-disc space-y-2 pl-5 text-gray-700">
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ))}
      <p className="border-t border-gray-200 pt-6 text-sm text-gray-500">
        Questions? <Link href="/messages" className="underline">Message us</Link> or email porwalkrishna997@gmail.com. Last updated 25 December 2026.
      </p>
    </div>
  );
}
