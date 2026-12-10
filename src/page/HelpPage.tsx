import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { HelpHero } from '../components/help/HelpHero';
import { SafetyBanner } from '../components/help/SafetyBanner';
import { CategoryGrid } from '../components/help/CategoryGrid';
import { FaqAccordion, type FaqGroup } from '../components/help/FaqAccordion';
import { SupportForm } from '../components/help/SupportForm';
import { BackToTop } from '../components/help/BackToTop';
import { faqCategories, faqItems } from '../data/faq';
import { searchFaq } from '../lib/faqSearch';
import { scrollToSection } from '../lib/helpScroll';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

/**
 * Help & Support. The selected topic lives in the URL (?category=fees), so
 * it can be linked to, shared, and survives the back button.
 */
export default function HelpPage() {
  const [params, setParams] = useSearchParams();
  const categoryParam = params.get('category');
  const category = faqCategories.find((c) => c.id === categoryParam) ?? null;

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 250);
  const activeQuery = debouncedQuery.trim();

  const groups = useMemo<FaqGroup[]>(() => {
    const matches = searchFaq(faqItems, faqCategories, activeQuery);
    return faqCategories
      .filter((c) => !category || c.id === category.id)
      .map((c) => ({ category: c, items: matches.filter((item) => item.categoryId === c.id) }))
      .filter((g) => g.items.length > 0);
  }, [activeQuery, category]);
  const resultCount = groups.reduce((n, g) => n + g.items.length, 0);

  const selectCategory = (id: string | null): void => {
    setQuery('');
    setParams(id ? { category: id } : {}, { replace: true, preventScrollReset: true });
    window.setTimeout(() => scrollToSection('faq'), 40);
  };

  const changeQuery = (value: string): void => {
    setQuery(value);
    // Search across every topic, so nothing is hidden by an old filter.
    if (category && value.trim()) setParams({}, { replace: true, preventScrollReset: true });
  };

  const askDirectly = (): void => scrollToSection('ask');

  // Arriving from a link like /help?category=security-scams: go to the answers.
  const arrivedWithCategory = useRef(categoryParam !== null);
  useEffect(() => {
    if (!arrivedWithCategory.current) return;
    arrivedWithCategory.current = false;
    const id = window.setTimeout(() => scrollToSection('faq'), 400);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="bg-white outline-none flex flex-col gap-6">
        <HelpHero
          value={query}
          onChange={changeQuery}
          onSubmit={() => scrollToSection('faq')}
          activeQuery={activeQuery}
          resultCount={resultCount}
          onAskDirectly={askDirectly}
        />
        <SafetyBanner onShowScams={() => selectCategory('security-scams')} />
        <CategoryGrid categories={faqCategories} active={category?.id ?? null} onSelect={selectCategory} />
        <FaqAccordion
          groups={groups}
          activeTitle={category?.title ?? null}
          query={activeQuery}
          onShowAll={() => selectCategory(null)}
          onClearSearch={() => changeQuery('')}
          onAskDirectly={askDirectly}
        />
        
        <SupportForm />
      </main>
      <Footer />
      <BackToTop targetId="main-content" />
    </>
  );
}
