import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getImpactItem, getImpactItems } from "@/lib/content";
import { ImpactDetailClient } from "@/components/ImpactDetailClient";
import { SITE, formatINR } from "@/lib/site";
import {
  formatSeoDescription,
  formatSeoTitle,
  OFFER_PRICE_VALID_UNTIL,
  OFFER_VALID_FROM,
} from "@/lib/seo-schema";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getImpactItem(slug);
  if (!item) return { title: "Impact Area Not Found | Janaseva Ashrama" };

  const priceSuffix = ` (${formatINR(item.unitPrice)})`;
  const fullCandidate = `${item.name}${priceSuffix} | Janaseva Ashrama`;
  const seoTitle =
    fullCandidate.length <= 62
      ? fullCandidate
      : formatSeoTitle(`${item.name}${priceSuffix} | Janaseva`, 62);
  const seoDesc = formatSeoDescription(
    `${item.description} Sponsor via Janaseva Ashrama Bangalore with instant 80G tax receipt.`
  );

  return {
    title: seoTitle,
    description: seoDesc,
    alternates: {
      canonical: `${SITE.url}/impact/${item.slug}`,
    },
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      url: `${SITE.url}/impact/${item.slug}`,
      images: item.imageUrl
        ? [{ url: item.imageUrl.startsWith("http") ? item.imageUrl : `${SITE.url}${item.imageUrl}` }]
        : undefined,
    },
  };
}

export default async function ImpactDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getImpactItem(slug);
  if (!item) notFound();

  const allItems = await getImpactItems();
  const relatedItems = allItems.filter((i) => i.slug !== item.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${SITE.url}/impact/${item.slug}#product`,
        name: item.name,
        description: item.description,
        sku: item.slug,
        mpn: item.slug,
        url: `${SITE.url}/impact/${item.slug}`,
        category: item.category,
        brand: {
          "@type": "Brand",
          name: "Janaseva Ashrama",
        },
        image: item.imageUrl
          ? item.imageUrl.startsWith("http")
            ? item.imageUrl
            : `${SITE.url}${item.imageUrl}`
          : `${SITE.url}/media/hero-star-hearts.jpg`,
        offers: {
          "@type": "Offer",
          url: `${SITE.url}/impact/${item.slug}`,
          price: item.unitPrice,
          priceCurrency: "INR",
          validFrom: OFFER_VALID_FROM,
          priceValidUntil: OFFER_PRICE_VALID_UNTIL,
          availability: "https://schema.org/InStock",
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "IN",
            returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
          },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: "0",
              currency: "INR",
            },
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "IN",
            },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: {
                "@type": "QuantitativeValue",
                minValue: 0,
                maxValue: 0,
                unitCode: "DAY",
              },
              transitTime: {
                "@type": "QuantitativeValue",
                minValue: 0,
                maxValue: 0,
                unitCode: "DAY",
              },
            },
          },
          seller: {
            "@type": "NGO",
            "@id": `${SITE.url}/#organization`,
            name: "Janaseva Ashrama",
            url: SITE.url,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Direct Impact", item: `${SITE.url}/impact` },
          { "@type": "ListItem", position: 3, name: item.name, item: `${SITE.url}/impact/${item.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ImpactDetailClient item={item} relatedItems={relatedItems} />
    </>
  );
}
