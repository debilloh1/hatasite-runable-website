import { useEffect } from 'react';
import { siteConfig } from '../config';

/**
 * SEO utilities for managing page metadata in SPA
 * These helpers automatically update document title and meta tags
 * using the centralized site configuration.
 */

export function usePageMetadata(title?: string, description?: string) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | ${siteConfig.site.name}`;
    } else {
      document.title = `${siteConfig.site.name} - ${siteConfig.site.tagline}`;
    }

    const metaDescription = document.querySelector('meta[name="description"]');
    const desc = description || siteConfig.site.description;
    
    if (metaDescription) {
      metaDescription.setAttribute('content', desc);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = desc;
      document.head.appendChild(meta);
    }

    updateMetaTag('property', 'og:title', title || `${siteConfig.site.name} - ${siteConfig.site.tagline}`);
    updateMetaTag('property', 'og:description', description || siteConfig.site.description);
    updateMetaTag('property', 'og:image', siteConfig.site.ogImage);
    updateMetaTag('property', 'og:url', import.meta.env.VITE_SITE_URL || "");
    
    updateMetaTag('name', 'twitter:card', 'summary_large_image');
    if (siteConfig.site.twitterHandle) {
      updateMetaTag('name', 'twitter:site', `@${siteConfig.site.twitterHandle}`);
    }
    updateMetaTag('name', 'twitter:title', title || `${siteConfig.site.name} - ${siteConfig.site.tagline}`);
    updateMetaTag('name', 'twitter:description', description || siteConfig.site.description);
    updateMetaTag('name', 'twitter:image', siteConfig.site.ogImage);
  }, [title, description]);
}

function updateMetaTag(attribute: string, name: string, content: string) {
  let meta = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
  
  if (meta) {
    meta.setAttribute('content', content);
  } else {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, name);
    meta.setAttribute('content', content);
    document.head.appendChild(meta);
  }
}

/**
 * Get structured data for SEO
 */
export function getOrganizationStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.site.contact.company,
    url: import.meta.env.VITE_SITE_URL,
    description: siteConfig.site.description,
    contactPoint: {
      '@type': 'ContactPoint',
      email: siteConfig.site.contact.email,
      contactType: 'customer service',
    },
  };
}

/**
 * Get website structured data
 */
export function getWebsiteStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.site.name,
    description: siteConfig.site.description,
    url: import.meta.env.VITE_SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${import.meta.env.VITE_SITE_URL}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}
