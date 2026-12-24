import { SITE } from "@/lib/site";
import { SITE_LAST_UPDATED_DATE } from "@/lib/seo-schema";

export function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/**
 * Generates unified WebPage + BreadcrumbList JSON-LD for subpages.
 */
export function SubpageJsonLd({
  path,
  title,
  description,
  breadcrumbLabel,
  parentPath,
  parentLabel,
}: {
  path: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
  parentPath?: string;
  parentLabel?: string;
}) {
  const url = `${SITE.url}${path}`;
  const items: Array<Record<string, unknown>> = [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
  ];
  if (parentPath && parentLabel) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: parentLabel,
      item: `${SITE.url}${parentPath}`,
    });
  }
  items.push({
    "@type": "ListItem",
    position: items.length + 1,
    name: breadcrumbLabel,
    item: url,
  });

  return (
    <JsonLdScript
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: title,
            description,
            isPartOf: { "@id": `${SITE.url}/#website` },
            about: { "@id": `${SITE.url}/#organization` },
            inLanguage: "en-IN",
            dateModified: SITE_LAST_UPDATED_DATE,
            speakable: {
              "@type": "SpeakableSpecification",
              cssSelector: ["h1", ".speakable-summary"],
            },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: items,
          },
        ],
      }}
    />
  );
}
